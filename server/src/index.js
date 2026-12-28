import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { procedures } from './rpc.js';
import { HttpError, requireStaff } from './auth.js';
import { seedIfEmpty, seedSlotsOnce, seedArticlesOnce } from './seed.js';
import { verifyWebhook, handleWebhook, cronHandler, startScheduler } from './whatsapp.js';

const { MONGODB_URI, PORT = 4000, CLIENT_ORIGIN, NODE_ENV } = process.env;
for (const key of ['MONGODB_URI', 'SESSION_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']) {
  if (!process.env[key]) { console.error(`Missing environment variable: ${key}`); process.exit(1); }
}

const app = express();
// Netlify (proxy) -> Render (proxy) -> this app, so trust two hops for the real client IP.
app.set('trust proxy', 2);
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '200kb', verify: (req, _res, buf) => { req.rawBody = buf; } })); // rawBody lets us check Meta's webhook signature
app.use(cookieParser());
if (CLIENT_ORIGIN) app.use(cors({ origin: CLIENT_ORIGIN.split(',').map((s) => s.trim()), credentials: true }));

// Used by Render's health check and by an optional uptime ping to keep the service awake.
app.get('/healthz', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));

const limit = (windowMs, max, message) => rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { error: message, code: 'RATE_LIMITED' } });
app.use('/api/adminLogin', limit(15 * 60 * 1000, 10, 'Too many sign-in attempts. Please wait a few minutes.'));
app.use('/api/requestAppointment', limit(60 * 60 * 1000, 30, 'Too many requests. Please call the clinic to book.'));

app.post('/api/:name', async (req, res) => {
  const proc = Object.hasOwn(procedures, req.params.name) ? procedures[req.params.name] : null;
  if (!proc) return res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
  try {
    if (proc.access === 'staff') requireStaff(req);
    const data = proc.input ? proc.input.parse(req.body ?? {}) : req.body;
    const out = await proc.run(data, { req, res });
    res.json(out === undefined ? { ok: true } : out);
  } catch (e) {
    if (e instanceof ZodError) return res.status(400).json({ error: e.issues[0]?.message || 'Invalid input', code: 'BAD_REQUEST' });
    if (e instanceof HttpError) return res.status(e.status).json({ error: e.message, code: e.code });
    console.error(`[${req.params.name}]`, e);
    res.status(500).json({ error: 'Something went wrong on our side. Please try again.', code: 'INTERNAL' });
  }
});

// WhatsApp: Meta calls the webhook (delivery status, STOP replies); a timer or n8n can call /cron/whatsapp with the secret.
app.get('/webhooks/whatsapp', verifyWebhook);
app.post('/webhooks/whatsapp', handleWebhook);
app.all('/cron/whatsapp', cronHandler);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
} catch (e) {
  console.error('Could not connect to MongoDB:', e.message);
  process.exit(1);
}
if (process.env.AUTO_SEED !== 'false') {
  await seedIfEmpty().catch((e) => console.error('Starter content not added:', e.message));
  await seedSlotsOnce().catch((e) => console.error('Default time slots not added:', e.message));
  await seedArticlesOnce().catch((e) => console.error('Starter articles not added:', e.message));
}
startScheduler();
app.listen(PORT, () => console.log(`PawCare API listening on :${PORT} (${NODE_ENV || 'development'})`));
