import { SiteSettings } from './models.js';
import { DEFAULT_SETTINGS } from './defaults.js';

// Email through Resend (https://resend.com). Does nothing if RESEND_API_KEY is not set,
// and never makes a booking fail: any error is only logged.

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function whenText(date, slot) {
  const d = new Date(date);
  const opts = { timeZone: 'Asia/Kolkata' };
  const day = d.toLocaleDateString('en-IN', { ...opts, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  if (slot) return `${day}, ${slot}`;
  const time = d.toLocaleTimeString('en-IN', { ...opts, hour: 'numeric', minute: '2-digit', hour12: true });
  return time === '12:00 am' ? day : `${day}, ${time}`; // the date-only picker stores midnight
}

async function clinic() {
  const doc = await SiteSettings.findOne({ label: 'Main' }).lean();
  const s = { ...DEFAULT_SETTINGS, ...(doc || {}) };
  return { name: s.doctorName || 'Our clinic', phone: s.phone || '', address: s.address || '', email: s.email || '' };
}

async function send({ to, subject, html, replyTo }) {
  const { RESEND_API_KEY, MAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !to) return;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: MAIL_FROM || 'PawCare <onboarding@resend.dev>',
        to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    });
    if (!res.ok) console.error('Resend error', res.status, await res.text());
  } catch (e) {
    console.error('Resend request failed:', e.message);
  }
}

const row = (k, v) => `<tr><td style="padding:4px 12px 4px 0;color:#667">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`;
const wrap = (title, body) =>
  `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#222"><h2 style="color:#174D3B">${esc(title)}</h2>${body}</div>`;

/** New website booking: alert the doctor, and confirm receipt to the customer if they gave an email. */
export async function emailNewRequest(a) {
  if (!process.env.RESEND_API_KEY) return;
  const c = await clinic();
  const details = `<table>${row('Owner', a.ownerName)}${row('Phone', a.phone)}${row('Pet', `${a.petName} (${a.petType}${a.petBreed ? `, ${a.petBreed}` : ''})`)}${row('Service', a.service)}${row('Preferred', whenText(a.preferredDate, a.timeSlot))}${a.message ? row('Message', a.message) : ''}</table>`;

  await send({
    to: process.env.ALERT_EMAIL || process.env.ADMIN_EMAIL,
    subject: `New booking request: ${a.petName} (${a.service})`,
    html: wrap('New booking request', `${details}<p>Open the admin panel to approve or reschedule.</p>`),
    replyTo: a.email || undefined,
  });
  if (a.email) {
    await send({
      to: a.email,
      subject: `We received your request for ${a.petName}`,
      html: wrap('Request received', `<p>Hi ${esc(a.ownerName)}, thank you. We have your request and will confirm it shortly.</p>${details}${c.phone ? `<p>Need to change something? Call ${esc(c.phone)}.</p>` : ''}`),
      replyTo: c.email || undefined,
    });
  }
}

/** Doctor approved, rejected, cancelled or rescheduled a booking: tell the customer (only if they gave an email). */
export async function emailStatusChange(a, kind) {
  if (!process.env.RESEND_API_KEY || !a.email) return;
  const c = await clinic();
  const copy = {
    Approved: ['Appointment confirmed', `Your appointment is confirmed for <b>${esc(whenText(a.preferredDate, a.timeSlot))}</b>.`],
    Rescheduled: ['Appointment time changed', `Your appointment has been moved to <b>${esc(whenText(a.preferredDate, a.timeSlot))}</b>.`],
    Rejected: ['Request update', 'Sorry, we could not take this booking. Please call us to find another time.'],
    Cancelled: ['Appointment cancelled', 'Your appointment has been cancelled. Please call us to rebook.'],
  }[kind];
  if (!copy) return;
  const where = [c.address && `<p>${esc(c.address)}</p>`, c.phone && `<p>Phone: ${esc(c.phone)}</p>`].filter(Boolean).join('');
  await send({
    to: a.email,
    subject: `${copy[0]}: ${a.petName}`,
    html: wrap(copy[0], `<p>Hi ${esc(a.ownerName)},</p><p>${copy[1]}</p><p>Pet: ${esc(a.petName)} &middot; ${esc(a.service)}</p>${where}`),
    replyTo: c.email || undefined,
  });
}
