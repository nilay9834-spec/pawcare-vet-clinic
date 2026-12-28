import crypto from 'node:crypto';
import { Appointment, Customer, MessageLog, SiteSettings } from './models.js';
import { DEFAULT_SETTINGS } from './defaults.js';
import { whenText } from './mail.js';

// WhatsApp Business Platform (Cloud API). Does nothing until WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are set.
// Set WHATSAPP_DRY_RUN=true to test the whole flow without sending anything.

const env = process.env;
const DAY = 24 * 60 * 60 * 1000;
export const isConfigured = () => Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);
export const isDryRun = () => env.WHATSAPP_DRY_RUN === 'true';
export const isActive = () => isConfigured() || isDryRun();
export const mode = () => (isDryRun() ? 'dry_run' : isConfigured() ? 'live' : 'off');
export const templateNames = () => ({
  booking: env.WHATSAPP_TPL_BOOKING || 'booking_received',
  review: env.WHATSAPP_TPL_REVIEW || 'review_request',
  offer: env.WHATSAPP_TPL_OFFER || 'grooming_offer',
});
const api = () => `https://graph.facebook.com/${env.WHATSAPP_API_VERSION || 'v24.0'}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

/** 10-digit Indian numbers, +91..., 091... all become 91XXXXXXXXXX. */
export function toWaNumber(phone) {
  let d = String(phone ?? '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = `91${d}`;
  return d.length >= 11 && d.length <= 15 ? d : null;
}
// Template values may not contain line breaks or long runs of spaces, and may not be empty.
const val = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 500) || '-';

async function clinic() {
  const doc = await SiteSettings.findOne({ label: 'Main' }).lean();
  return { ...DEFAULT_SETTINGS, ...(doc || {}) };
}

async function post(body) {
  const res = await fetch(api(), {
    method: 'POST', headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', ...body }), signal: AbortSignal.timeout(15_000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out?.error?.message || `HTTP ${res.status}`);
  return out;
}

/** Sends one approved template and records the result. Safe to call twice for the same appointment and template. */
async function deliver({ to, template, params, category, customer, appointment }) {
  if (!isActive()) return { skipped: 'not_configured' };
  if (!isDryRun() && appointment) await MessageLog.deleteOne({ appointment, template, status: 'dry_run' });
  let log;
  try {
    log = await MessageLog.create({ template, category, phone: to, customer, appointment, status: isDryRun() ? 'dry_run' : 'queued' });
  } catch (e) {
    if (e?.code === 11000) return { skipped: 'already_sent' };
    throw e;
  }
  if (isDryRun()) { console.log('[whatsapp dry run]', template, to, params.map(val)); return { dryRun: true }; }
  try {
    const out = await post({
      to, type: 'template',
      template: { name: template, language: { code: env.WHATSAPP_LANG || 'en' }, components: [{ type: 'body', parameters: params.map((t) => ({ type: 'text', text: val(t) })) }] },
    });
    await MessageLog.updateOne({ _id: log._id }, { status: 'sent', waMessageId: out?.messages?.[0]?.id, sentAt: new Date() });
    return { sent: true };
  } catch (e) {
    await MessageLog.updateOne({ _id: log._id }, { status: 'failed', error: String(e.message).slice(0, 300) });
    console.error('[whatsapp]', template, e.message);
    return { failed: e.message };
  }
}

/** First message: a booking request just arrived from the website. */
export async function sendBookingReceived({ appointment, customer, ownerName, petName, preferredDate, timeSlot, phone }) {
  const to = toWaNumber(phone);
  if (!to) return { skipped: 'bad_number' };
  const c = await clinic();
  return deliver({
    to, template: templateNames().booking, category: 'utility', customer, appointment,
    params: [ownerName, c.brandName || 'our clinic', petName, whenText(preferredDate, timeSlot)],
  });
}

let running = false;
/** Finds customers who are due a follow-up message and sends it. Runs every 30 minutes and can be run by hand. */
export async function runAutomations() {
  if (!isActive()) return { skipped: 'not_configured' };
  if (running) return { skipped: 'already_running' };
  running = true;
  const summary = { review: 0, offer: 0, failed: 0 };
  try {
    const c = await clinic();
    const doc = await SiteSettings.findOne({ label: 'Main' }).lean();
    const offerText = String(doc?.waOfferText ?? '').trim();
    const offerTerms = String(doc?.waOfferTerms ?? '').trim();
    const now = Date.now();
    const tpl = templateNames();
    const count = (r) => { if (r.sent || r.dryRun) return true; if (r.failed) summary.failed++; return false; };

    // 1. About a week after a completed visit: ask for a rating (only the 3 days after day 7, so old visits are never messaged).
    if (c.googleReviewsUrl) {
      const due = await Appointment.find({ status: 'Completed', preferredDate: { $gte: new Date(now - 10 * DAY), $lte: new Date(now - 7 * DAY) } }).limit(100).lean();
      for (const a of due) {
        const cust = a.customer ? await Customer.findById(a.customer).lean() : null;
        const to = toWaNumber(cust?.phone ?? a.phone);
        if (!cust || !to || !(cust.waUpdatesOptIn || cust.waOffersOptIn)) continue;
        if (count(await deliver({ to, template: tpl.review, category: 'utility', customer: cust._id, appointment: a._id, params: [cust.name || a.ownerName, a.petName, c.brandName || 'our clinic', c.googleReviewsUrl] }))) summary.review++;
      }
    }

    // 2. About a month after a completed visit: the current offer, only to people who ticked "offers", at most once a month.
    if (offerText) {
      const due = await Appointment.find({ status: 'Completed', preferredDate: { $gte: new Date(now - 37 * DAY), $lte: new Date(now - 30 * DAY) } }).limit(100).lean();
      for (const a of due) {
        const cust = a.customer ? await Customer.findById(a.customer).lean() : null;
        const to = toWaNumber(cust?.phone ?? a.phone);
        if (!cust || !to || !cust.waOffersOptIn) continue;
        const recent = await MessageLog.exists({ customer: cust._id, category: 'marketing', status: { $ne: 'failed' }, createdAt: { $gte: new Date(now - 30 * DAY) } });
        if (recent) continue;
        if (count(await deliver({ to, template: tpl.offer, category: 'marketing', customer: cust._id, appointment: a._id, params: [cust.name || a.ownerName, a.petName, c.brandName || 'our clinic', offerText, offerTerms || 'Please book ahead.'] }))) summary.offer++;
      }
    }
  } catch (e) {
    console.error('[whatsapp] automation run failed:', e.message);
    summary.error = e.message;
  } finally { running = false; }
  return summary;
}

export function startScheduler() {
  if (!isActive() || env.WHATSAPP_INTERNAL_SCHEDULER === 'false') return;
  setTimeout(() => runAutomations(), 2 * 60 * 1000).unref();
  setInterval(() => runAutomations(), 30 * 60 * 1000).unref();
  console.log(`WhatsApp automation scheduled (${mode()})`);
}

/* ---------- Meta webhook: delivery status, and STOP replies ---------- */

export function verifyWebhook(req, res) {
  const ok = req.query['hub.mode'] === 'subscribe' && env.WHATSAPP_VERIFY_TOKEN && req.query['hub.verify_token'] === env.WHATSAPP_VERIFY_TOKEN;
  return ok ? res.status(200).send(String(req.query['hub.challenge'])) : res.sendStatus(403);
}

const RANK = { queued: 0, sent: 1, delivered: 2, read: 3 };
const STOP = /^\s*(stop|unsubscribe|opt[\s-]?out|cancel)\s*[.!]?\s*$/i;

export async function handleWebhook(req, res) {
  if (env.WHATSAPP_APP_SECRET) {
    const sig = req.get('x-hub-signature-256') ?? '';
    const want = `sha256=${crypto.createHmac('sha256', env.WHATSAPP_APP_SECRET).update(req.rawBody ?? '').digest('hex')}`;
    const a = Buffer.from(sig), b = Buffer.from(want);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.sendStatus(401);
  }
  res.sendStatus(200); // answer Meta first, then do the work
  try {
    for (const entry of req.body?.entry ?? []) for (const ch of entry.changes ?? []) {
      const v = ch.value ?? {};
      for (const st of v.statuses ?? []) {
        const log = await MessageLog.findOne({ waMessageId: st.id });
        if (!log) continue;
        if (st.status === 'failed') await MessageLog.updateOne({ _id: log._id }, { status: 'failed', error: String(st.errors?.[0]?.title ?? st.errors?.[0]?.message ?? 'Delivery failed').slice(0, 300) });
        else if ((RANK[st.status] ?? -1) > (RANK[log.status] ?? -1)) await MessageLog.updateOne({ _id: log._id }, { status: st.status });
      }
      for (const m of v.messages ?? []) {
        if (m.type !== 'text' || !STOP.test(m.text?.body ?? '')) continue;
        const last10 = String(m.from).slice(-10);
        await Customer.updateMany({ phone: { $regex: `${last10}$` } }, { waUpdatesOptIn: false, waOffersOptIn: false });
        console.log('[whatsapp] unsubscribed', `***${last10.slice(-4)}`);
        if (isConfigured()) await post({ to: m.from, type: 'text', text: { body: 'You have been unsubscribed and will not receive further messages from us. You are welcome to book again any time.' } }).catch(() => {});
      }
    }
  } catch (e) { console.error('[whatsapp webhook]', e.message); }
}

export function cronHandler(req, res) {
  const given = String(req.get('x-cron-secret') ?? req.query.key ?? '');
  const secret = env.CRON_SECRET ?? '';
  const a = Buffer.from(given), b = Buffer.from(secret);
  if (!secret) return res.status(503).json({ error: 'CRON_SECRET is not set' });
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.sendStatus(401);
  return runAutomations().then((out) => res.json(out));
}
