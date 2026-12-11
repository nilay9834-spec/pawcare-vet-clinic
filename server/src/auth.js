import crypto from 'node:crypto';
import { Staff } from './models.js';

export const COOKIE = 'pawcare_admin';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}

const secret = () => {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is not set');
  return process.env.SESSION_SECRET;
};
const sign = (payload) => crypto.createHmac('sha256', secret()).update(payload).digest('hex');

function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export function checkCredentials(email, password) {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return false;
  const okEmail = safeEqual(email.trim().toLowerCase(), ADMIN_EMAIL.trim().toLowerCase());
  const okPass = safeEqual(password, ADMIN_PASSWORD);
  return okEmail && okPass;
}

export function cookieOptions() {
  const prod = process.env.NODE_ENV === 'production';
  return { httpOnly: true, secure: prod, sameSite: process.env.COOKIE_SAMESITE || 'lax', path: '/', maxAge: MAX_AGE_MS };
}

export function startSession(res) {
  const payload = `admin.${Date.now() + MAX_AGE_MS}`;
  res.cookie(COOKIE, `${payload}.${sign(payload)}`, cookieOptions());
}

export function endSession(res) {
  const { maxAge, ...rest } = cookieOptions();
  res.clearCookie(COOKIE, rest);
}

export function currentAdmin(req) {
  const raw = req.cookies?.[COOKIE];
  if (!raw) return null;
  const i = raw.lastIndexOf('.');
  const payload = raw.slice(0, i);
  const exp = Number(payload.split('.')[1]);
  if (!exp || exp < Date.now() || !safeEqual(raw.slice(i + 1), sign(payload))) return null;
  return { id: 'admin', name: 'Clinic Admin', role: 'Admin', email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase() };
}

export function requireStaff(req) {
  const admin = currentAdmin(req);
  if (!admin) throw new HttpError(401, 'Please sign in to the admin panel', 'UNAUTHORIZED');
  return admin;
}

export const findStaff = (email) => Staff.findOne({ email: email.toLowerCase(), active: true });
