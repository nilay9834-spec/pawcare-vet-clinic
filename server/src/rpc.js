import mongoose from 'mongoose';
import { z } from 'zod';
import { v2 as cloudinary } from 'cloudinary';
import {
  Customer, Pet, Appointment, Notification, MessageLog, Service, GalleryImage, Faq, Testimonial, Holiday, Staff, SiteSettings, TimeSlot, Article,
} from './models.js';
import { HttpError, requireStaff, checkCredentials, startSession, endSession, currentAdmin } from './auth.js';
import { DEFAULT_SETTINGS, SETTING_KEYS, LEGACY_DEFAULTS } from './defaults.js';
import { emailNewRequest, emailStatusChange } from './mail.js';
import { sendBookingReceived, runAutomations, mode as waMode, templateNames as waTemplates } from './whatsapp.js';

/* ---------- helpers ---------- */

const STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'];
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // India has no daylight saving
const DAY_MS = 24 * 60 * 60 * 1000;

const sid = (v) => (v == null ? '' : String(v));
const iso = (d) => (d ? new Date(d).toISOString() : '');
const validId = (v) => mongoose.isValidObjectId(v);
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const istDayStart = (d = new Date()) => new Date(Math.floor((d.getTime() + IST_OFFSET_MS) / DAY_MS) * DAY_MS - IST_OFFSET_MS);
const normPhone = (p) => p.replace(/\s|-/g, '');

function must(id, what = 'Record') {
  if (!validId(id)) throw new HttpError(404, `${what} not found`, 'NOT_FOUND');
  return id;
}

async function notify(message, type, appointment) {
  await Notification.create({ message, type, read: false, appointment });
}

/** Finds (or creates) the customer by phone and their pet by name. Used for website bookings and staff-created ones. */
async function linkCustomerAndPet({ ownerName, phone, email, petName, petType, petBreed }) {
  const customer = await Customer.findOneAndUpdate(
    { phone },
    { $setOnInsert: clean({ name: ownerName, phone, email: email || undefined }) },
    { upsert: true, new: true },
  );
  let pet = await Pet.findOne({ owner: customer._id, name: petName });
  if (!pet) pet = await Pet.create(clean({ name: petName, species: petType || 'Dog', breed: petBreed || undefined, owner: customer._id }));
  return { customer, pet };
}

/* ---------- mappers (same shapes the website already expects) ---------- */

const toAppt = (r) => ({
  id: sid(r._id), ownerName: r.ownerName ?? '', phone: r.phone ?? '', email: r.email ?? '', petName: r.petName ?? '', petType: r.petType ?? '', petBreed: r.petBreed ?? '', timeSlot: r.timeSlot ?? '',
  service: r.service ?? '', preferredDate: iso(r.preferredDate), message: r.message ?? '', status: r.status ?? 'Pending',
  submittedAt: iso(r.submittedAt), adminNotes: r.adminNotes ?? '', customerId: r.customer ? sid(r.customer) : null,
});
const toCustomer = (r, petCount = 0, visitCount = 0) => ({
  id: sid(r._id), name: r.name ?? '', phone: r.phone ?? '', email: r.email ?? '', address: r.address ?? '', notes: r.notes ?? '',
  createdAt: iso(r.createdAt), petCount, visitCount,
});
const toPet = (r) => ({
  id: sid(r._id), name: r.name ?? '', species: r.species ?? 'Dog', breed: r.breed ?? '', age: r.age ?? '', sex: r.sex ?? 'Unknown',
  weightKg: r.weightKg ?? null, medicalNotes: r.medicalNotes ?? '', ownerId: sid(r.owner),
});
const toService = (r) => ({
  id: sid(r._id), title: r.title ?? '', category: r.category ?? 'Consultation', description: r.description ?? '', price: r.price ?? 0,
  priceLabel: r.priceLabel ?? '', imageUrl: r.imageUrl ?? '', featured: Boolean(r.featured),
});
const bySort = { sortOrder: 1, _id: 1 };

/** Counts documents of `Model` per value of `field` -> Map(string, number). */
async function countBy(Model, field) {
  const rows = await Model.aggregate([{ $match: { [field]: { $ne: null } } }, { $group: { _id: `$${field}`, c: { $sum: 1 } } }]);
  return new Map(rows.map((r) => [sid(r._id), r.c]));
}

/** Small generic helpers for the admin "list / save / delete" screens. */
const upsert = async (Model, data) => {
  const { id, ...rest } = data;
  const record = clean(rest);
  if (id) {
    const doc = await Model.findByIdAndUpdate(must(id), record, { new: true });
    if (!doc) throw new HttpError(404, 'Record not found', 'NOT_FOUND');
    return doc;
  }
  return Model.create(record);
};
const remove = async (Model, { id }) => { if (validId(id)) await Model.findByIdAndDelete(id); return { ok: true }; };
const idOnly = z.object({ id: z.string() });

/* ---------- procedures ---------- */
// Each entry: { access: 'public' | 'staff', input?: zod schema, run(data, { req, res }) }

export const procedures = {};
const P = procedures;

/* ----- public website ----- */

P.getSiteContent = {
  access: 'public',
  async run() {
    const today = new Date().toISOString().slice(0, 10);
    const [settings, services, gallery, faqs, reviews, holidays, slots, booked, articles] = await Promise.all([
      SiteSettings.findOne({ label: 'Main' }).lean(),
      Service.find({ published: true }).sort(bySort).limit(200).lean(),
      GalleryImage.find({ published: true }).sort(bySort).limit(200).lean(),
      Faq.find({ published: true }).sort(bySort).limit(100).lean(),
      Testimonial.find({ published: true }).sort({ _id: 1 }).limit(50).lean(),
      Holiday.find({ date: { $gte: today } }).sort({ date: 1 }).limit(50).lean(),
      TimeSlot.find({ active: true }).sort({ sortOrder: 1 }).limit(100).lean(),
      Appointment.find({ status: 'Approved', preferredDate: { $gte: new Date() } }).select('preferredDate').limit(500).lean(),
      Article.find({ published: true }).sort({ sortOrder: 1, _id: -1 }).limit(24).lean(),
    ]);
    const s = { ...DEFAULT_SETTINGS };
    if (settings) for (const k of SETTING_KEYS) { const v = settings[k]; if (v !== undefined && v !== null && v !== '') s[k] = v; }
    for (const [k, old] of Object.entries(LEGACY_DEFAULTS)) if (old.includes(s[k])) s[k] = DEFAULT_SETTINGS[k];
    return {
      settings: s,
      services: services.map(toService),
      gallery: gallery.filter((r) => r.imageUrl).map((r) => ({ id: sid(r._id), title: r.title ?? '', category: r.category ?? 'Clinic', imageUrl: r.imageUrl })),
      faqs: faqs.map((r) => ({ id: sid(r._id), q: r.question ?? '', a: r.answer ?? '' })),
      reviews: reviews.map((r) => ({ id: sid(r._id), name: r.reviewerName ?? '', when: r.reviewDateLabel ?? '', text: r.review ?? '', rating: r.rating ?? 5 })),
      holidays: holidays.map((h) => ({ date: h.date ?? '', reason: h.reason ?? '' })),
      slots: slots.map((r) => ({ id: sid(r._id), label: r.label ?? '', startTime: r.startTime ?? '' })),
      taken: booked.map((b) => iso(b.preferredDate)),
      articles: articles.map((r) => ({ id: sid(r._id), slug: r.slug ?? '', title: r.title ?? '', excerpt: r.excerpt ?? '', content: r.content ?? '', imageUrl: r.imageUrl ?? '' })),
    };
  },
};

P.requestAppointment = {
  access: 'public',
  input: z.object({
    ownerName: z.string().trim().min(2).max(200),
    phone: z.string().trim().regex(/^[+\d\s-]{10,15}$/),
    email: z.union([z.literal(''), z.email()]),
    petName: z.string().trim().min(1).max(200),
    petType: z.string().trim().min(1).max(40),
    petBreed: z.string().trim().max(100).optional(),
    service: z.string().min(1).max(200),
    timeSlot: z.string().min(1).max(60),
    preferredDate: z.string().min(1),
    message: z.string().max(1000).optional(),
    waUpdates: z.boolean().optional(),
    waOffers: z.boolean().optional(),
  }),
  async run(data) {
    const when = new Date(data.preferredDate);
    if (Number.isNaN(when.getTime())) throw new HttpError(400, 'Pick a valid date and time', 'BAD_REQUEST');
    if (await Appointment.exists({ status: 'Approved', preferredDate: when })) {
      throw new HttpError(409, 'That time slot has just been taken. Please pick another one.', 'SLOT_TAKEN');
    }
    const phone = normPhone(data.phone);
    const { customer, pet } = await linkCustomerAndPet({ ...data, phone });
    const appt = await Appointment.create({
      ...clean({ ...data, phone, email: data.email || undefined, petBreed: data.petBreed || undefined }),
      preferredDate: when, status: 'Pending', customer: customer._id, pet: pet._id,
    });
    await notify(`New request: ${data.petName} (${data.petType}) for ${data.service} at ${data.timeSlot} from ${data.ownerName}`, 'New', appt._id);
    emailNewRequest({ ...data, phone, preferredDate: when }).catch((e) => console.error('mail', e.message)); // not awaited: the visitor never waits for email
    if (data.waUpdates || data.waOffers) {
      await Customer.updateOne({ _id: customer._id }, clean({ waUpdatesOptIn: data.waUpdates ? true : undefined, waOffersOptIn: data.waOffers ? true : undefined, waOptInAt: new Date() }));
    }
    if (data.waUpdates) {
      sendBookingReceived({ appointment: appt._id, customer: customer._id, ownerName: data.ownerName, petName: data.petName, preferredDate: when, timeSlot: data.timeSlot, phone })
        .catch((e) => console.error('whatsapp', e.message));
    }
    return { id: sid(appt._id) };
  },
};

/* ----- admin session ----- */

P.getMyStaffAccess = {
  access: 'public',
  async run(_d, { req }) {
    const a = currentAdmin(req);
    return a ? { name: a.name, role: a.role, email: a.email } : null;
  },
};
P.adminLogin = {
  access: 'public',
  input: z.object({ email: z.string().max(200), password: z.string().max(200) }),
  async run(data, { res }) {
    await new Promise((r) => setTimeout(r, 400)); // slows down password guessing
    if (!checkCredentials(data.email, data.password)) throw new HttpError(401, 'Incorrect email or password', 'UNAUTHORIZED');
    startSession(res);
    return { ok: true };
  },
};
P.adminLogout = { access: 'public', async run(_d, { res }) { endSession(res); return { ok: true }; } };

/* ----- appointments ----- */

P.getDashboard = {
  access: 'staff',
  async run() {
    const now = new Date();
    const start = istDayStart(now);
    const [byStatus, today, customers, upcoming, pending, recent] = await Promise.all([
      Appointment.aggregate([{ $group: { _id: '$status', c: { $sum: 1 } } }]),
      Appointment.countDocuments({ preferredDate: { $gte: start, $lt: new Date(start.getTime() + DAY_MS) }, status: { $in: ['Pending', 'Approved'] } }),
      Customer.countDocuments(),
      Appointment.find({ status: 'Approved', preferredDate: { $gte: now } }).sort({ preferredDate: 1 }).limit(8).lean(),
      Appointment.find({ status: 'Pending' }).sort({ preferredDate: 1 }).limit(8).lean(),
      Appointment.find().sort({ submittedAt: -1 }).limit(8).lean(),
    ]);
    const counts = {};
    for (const r of byStatus) counts[r._id ?? 'Pending'] = r.c;
    return {
      counts, total: Object.values(counts).reduce((a, b) => a + b, 0), today, customers,
      upcoming: upcoming.map(toAppt), pending: pending.map(toAppt), recent: recent.map(toAppt),
    };
  },
};

P.listAppointments = {
  access: 'staff',
  input: z.object({ q: z.string().optional(), status: z.string().optional(), from: z.string().optional(), to: z.string().optional() }),
  async run(d) {
    const when = {};
    if (d.from) when.$gte = new Date(d.from);
    if (d.to) when.$lte = new Date(d.to);
    const rows = await Appointment.find(clean({
      status: d.status || undefined,
      preferredDate: d.from || d.to ? when : undefined,
    })).sort({ preferredDate: -1 }).limit(2000).lean();
    const q = d.q?.toLowerCase().trim();
    return rows.map(toAppt).filter((a) => !q || [a.ownerName, a.phone, a.petName, a.service, a.email].some((v) => v.toLowerCase().includes(q)));
  },
};

P.updateAppointment = {
  access: 'staff',
  input: z.object({ id: z.string(), status: z.enum(STATUSES).optional(), preferredDate: z.string().optional(), adminNotes: z.string().optional() }),
  async run(d) {
    const a = await Appointment.findById(must(d.id, 'Appointment'));
    if (!a) throw new HttpError(404, 'Appointment not found', 'NOT_FOUND');
    const before = { status: a.status, when: iso(a.preferredDate) };
    if (d.status) a.status = d.status;
    if (d.preferredDate) {
      a.preferredDate = new Date(d.preferredDate);
      if (iso(a.preferredDate) !== before.when) a.timeSlot = ''; // a hand-picked time replaces the booked slot label
    }
    if (a.status === 'Approved' && (await Appointment.exists({ _id: { $ne: a._id }, status: 'Approved', preferredDate: a.preferredDate }))) {
      throw new HttpError(409, 'Another appointment is already approved for this time.', 'SLOT_TAKEN');
    }
    if (d.adminNotes !== undefined) a.adminNotes = d.adminNotes;
    await a.save();
    const who = `${a.petName ?? 'Pet'} (${a.ownerName ?? ''})`;
    if (d.preferredDate && iso(a.preferredDate) !== before.when) await notify(`Rescheduled: ${who}`, 'Rescheduled', a._id);
    if (d.status && d.status !== before.status) await notify(`${d.status}: ${who} for ${a.service ?? ''}`, d.status, a._id);
    const rescheduled = d.preferredDate && iso(a.preferredDate) !== before.when;
    const kind = d.status && d.status !== before.status && ['Approved', 'Rejected', 'Cancelled'].includes(d.status) ? d.status : rescheduled ? 'Rescheduled' : null;
    if (kind) emailStatusChange(a, kind).catch((e) => console.error('mail', e.message));
    return { ok: true };
  },
};

P.deleteAppointment = { access: 'staff', input: idOnly, run: (d) => remove(Appointment, d) };

P.saveAppointment = {
  access: 'staff',
  input: z.object({
    id: z.string().optional(),
    ownerName: z.string().min(1).max(200), phone: z.string().min(5).max(30), email: z.string().max(200).optional(),
    petName: z.string().min(1).max(200), petType: z.string().max(100), service: z.string().max(200),
    preferredDate: z.string(), message: z.string().max(2000).optional(), status: z.enum(STATUSES),
  }),
  async run(d) {
    const when = new Date(d.preferredDate);
    if (Number.isNaN(when.getTime())) throw new HttpError(400, 'Pick a valid date and time', 'BAD_REQUEST');
    const record = { ...d, phone: normPhone(d.phone), email: d.email || undefined, preferredDate: when };
    if (!d.id) {
      const { customer, pet } = await linkCustomerAndPet(record);
      return upsert(Appointment, { ...record, customer: customer._id, pet: pet._id }).then(() => ({ ok: true }));
    }
    await upsert(Appointment, record);
    return { ok: true };
  },
};

P.listNotifications = {
  access: 'staff',
  async run() {
    const rows = await Notification.find().sort({ createdAt: -1 }).limit(30).lean();
    return rows.map((r) => ({ id: sid(r._id), message: r.message ?? '', type: r.type ?? '', read: Boolean(r.read), createdAt: iso(r.createdAt) }));
  },
};
P.markNotificationsRead = { access: 'staff', async run() { await Notification.updateMany({ read: false }, { read: true }); return { ok: true }; } };

P.getAnalytics = {
  access: 'staff',
  async run() {
    const since = new Date(); since.setMonth(since.getMonth() - 12);
    const month = (field) => ({ $dateToString: { format: '%Y-%m', date: field, timezone: 'Asia/Kolkata' } });
    const [trend, services, growth, status] = await Promise.all([
      Appointment.aggregate([
        { $match: { submittedAt: { $gt: since } } },
        { $group: {
          _id: month('$submittedAt'), total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $in: ['$status', ['Cancelled', 'Rejected']] }, 1, 0] } },
        } },
        { $sort: { _id: 1 } },
      ]),
      Appointment.aggregate([
        { $group: { _id: { $cond: [{ $in: ['$service', [null, '']] }, 'Unknown', '$service'] }, c: { $sum: 1 } } },
        { $sort: { c: -1 } }, { $limit: 8 },
      ]),
      Customer.aggregate([{ $match: { createdAt: { $gt: since } } }, { $group: { _id: month('$createdAt'), c: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Appointment.aggregate([{ $group: { _id: '$status', c: { $sum: 1 } } }]),
    ]);
    return {
      trend: trend.map((r) => ({ month: r._id, total: r.total, completed: r.completed, cancelled: r.cancelled })),
      services: services.map((r) => ({ service: String(r._id), count: r.c })),
      growth: growth.map((r) => ({ month: r._id, customers: r.c })),
      status: status.map((r) => ({ status: String(r._id ?? 'Pending'), count: r.c })),
    };
  },
};

/* ----- customers and pets ----- */

P.listCustomers = {
  access: 'staff',
  async run() {
    const [rows, pets, visits] = await Promise.all([
      Customer.find().sort({ createdAt: -1 }).limit(2000).lean(), countBy(Pet, 'owner'), countBy(Appointment, 'customer'),
    ]);
    return rows.map((c) => toCustomer(c, pets.get(sid(c._id)) ?? 0, visits.get(sid(c._id)) ?? 0));
  },
};

P.getCustomer = {
  access: 'staff',
  input: idOnly,
  async run(d) {
    if (!validId(d.id)) return null;
    const [c, pets, appts] = await Promise.all([
      Customer.findById(d.id).lean(),
      Pet.find({ owner: d.id }).limit(100).lean(),
      Appointment.find({ customer: d.id }).sort({ preferredDate: -1 }).limit(200).lean(),
    ]);
    if (!c) return null;
    return {
      customer: toCustomer(c, pets.length, appts.length),
      pets: pets.map(toPet),
      appointments: appts.map((a) => ({
        id: sid(a._id), petName: a.petName ?? '', service: a.service ?? '', preferredDate: iso(a.preferredDate), status: a.status ?? 'Pending', adminNotes: a.adminNotes ?? '',
      })),
    };
  },
};

P.saveCustomer = {
  access: 'staff',
  input: z.object({
    id: z.string().optional(), name: z.string().trim().min(1, 'Name is required'), phone: z.string().trim().min(10, 'Enter a valid phone'),
    email: z.string().optional(), address: z.string().optional(), notes: z.string().optional(),
  }),
  async run(d) {
    try {
      const c = await upsert(Customer, { ...d, phone: normPhone(d.phone), email: d.email || undefined });
      return { id: sid(c._id) };
    } catch (e) {
      if (e?.code === 11000) throw new HttpError(409, 'A customer with this phone number already exists', 'DUPLICATE');
      throw e;
    }
  },
};

P.deleteCustomer = {
  access: 'staff',
  input: idOnly,
  async run(d) {
    if (validId(d.id)) {
      await Pet.deleteMany({ owner: d.id });
      await Appointment.updateMany({ customer: d.id }, { $unset: { customer: 1, pet: 1 } });
      await Customer.findByIdAndDelete(d.id);
    }
    return { ok: true };
  },
};

P.listPets = {
  access: 'staff',
  async run() {
    const [pets, customers] = await Promise.all([Pet.find().limit(2000).lean(), Customer.find().select('name').limit(2000).lean()]);
    const names = new Map(customers.map((c) => [sid(c._id), c.name ?? '']));
    return pets.map((p) => ({ ...toPet(p), ownerName: names.get(sid(p.owner)) ?? '' }));
  },
};

P.savePet = {
  access: 'staff',
  input: z.object({
    id: z.string().optional(), name: z.string().trim().min(1, 'Name is required'), species: z.string(), breed: z.string().optional(),
    age: z.string().optional(), sex: z.string().optional(), weightKg: z.number().nullable().optional(), medicalNotes: z.string().optional(),
    ownerId: z.string().min(1, 'Pick an owner'),
  }),
  async run(d) {
    const { ownerId, ...rest } = d;
    if (!validId(ownerId) || !(await Customer.exists({ _id: ownerId }))) throw new HttpError(400, 'Owner not found', 'BAD_REQUEST');
    await upsert(Pet, { ...rest, weightKg: rest.weightKg ?? undefined, owner: ownerId });
    return { ok: true };
  },
};
P.deletePet = { access: 'staff', input: idOnly, run: (d) => remove(Pet, d) };

/* ----- website content ----- */

const withSort = { sortOrder: z.number().optional() };

P.adminListServices = {
  access: 'staff',
  async run() {
    const rows = await Service.find().sort(bySort).limit(500).lean();
    return rows.map((r) => ({ ...toService(r), published: Boolean(r.published), sortOrder: r.sortOrder ?? 0 }));
  },
};
P.saveService = {
  access: 'staff',
  input: z.object({
    id: z.string().optional(), title: z.string().trim().min(1, 'Title is required'), category: z.string(), description: z.string().optional(),
    price: z.number().min(0), priceLabel: z.string().optional(), imageUrl: z.string().optional(), featured: z.boolean(), published: z.boolean(), ...withSort,
  }),
  async run(d) { await upsert(Service, { ...d, imageUrl: d.imageUrl || undefined }); return { ok: true }; },
};
P.deleteService = { access: 'staff', input: idOnly, run: (d) => remove(Service, d) };

P.adminListGallery = {
  access: 'staff',
  async run() {
    const rows = await GalleryImage.find().sort(bySort).limit(500).lean();
    return rows.map((r) => ({ id: sid(r._id), title: r.title ?? '', category: r.category ?? 'Clinic', imageUrl: r.imageUrl ?? '', published: Boolean(r.published), sortOrder: r.sortOrder ?? 0 }));
  },
};
P.saveGalleryImage = {
  access: 'staff',
  input: z.object({ id: z.string().optional(), title: z.string().trim().min(1, 'Title is required'), category: z.string(), imageUrl: z.url('Upload an image'), published: z.boolean(), ...withSort }),
  async run(d) { await upsert(GalleryImage, d); return { ok: true }; },
};
P.deleteGalleryImage = { access: 'staff', input: idOnly, run: (d) => remove(GalleryImage, d) };

P.adminListFaqs = {
  access: 'staff',
  async run() {
    const rows = await Faq.find().sort(bySort).limit(200).lean();
    return rows.map((r) => ({ id: sid(r._id), question: r.question ?? '', answer: r.answer ?? '', published: Boolean(r.published), sortOrder: r.sortOrder ?? 0 }));
  },
};
P.saveFaq = {
  access: 'staff',
  input: z.object({ id: z.string().optional(), question: z.string().trim().min(1, 'Question is required'), answer: z.string().trim().min(1, 'Answer is required'), published: z.boolean(), ...withSort }),
  async run(d) { await upsert(Faq, d); return { ok: true }; },
};
P.deleteFaq = { access: 'staff', input: idOnly, run: (d) => remove(Faq, d) };

P.adminListTestimonials = {
  access: 'staff',
  async run() {
    const rows = await Testimonial.find().sort({ _id: 1 }).limit(200).lean();
    return rows.map((r) => ({ id: sid(r._id), reviewerName: r.reviewerName ?? '', review: r.review ?? '', rating: r.rating ?? 5, reviewDateLabel: r.reviewDateLabel ?? '', published: Boolean(r.published) }));
  },
};
P.saveTestimonial = {
  access: 'staff',
  input: z.object({
    id: z.string().optional(), reviewerName: z.string().trim().min(1, 'Name is required'), review: z.string().trim().min(1, 'Review is required'),
    rating: z.number().min(1).max(5), reviewDateLabel: z.string().optional(), published: z.boolean(),
  }),
  async run(d) { await upsert(Testimonial, d); return { ok: true }; },
};
P.deleteTestimonial = { access: 'staff', input: idOnly, run: (d) => remove(Testimonial, d) };

P.saveSiteSettings = {
  access: 'staff',
  input: z.record(z.string(), z.union([z.string(), z.number()])),
  async run(d) {
    const allowed = Object.fromEntries(SETTING_KEYS.filter((k) => k in d).map((k) => [k, d[k]]));
    for (const k of ['googleRating', 'googleReviewCount']) if (k in allowed) allowed[k] = Number(allowed[k]) || 0;
    await SiteSettings.findOneAndUpdate({ label: 'Main' }, { $set: allowed, $setOnInsert: { label: 'Main' } }, { upsert: true });
    return { ok: true };
  },
};

P.listHolidays = {
  access: 'staff',
  async run() {
    const rows = await Holiday.find().sort({ date: 1 }).limit(500).lean();
    return rows.map((r) => ({ id: sid(r._id), date: r.date ?? '', reason: r.reason ?? '' }));
  },
};
P.saveHoliday = {
  access: 'staff',
  input: z.object({ id: z.string().optional(), date: z.string().min(1, 'Pick a date'), reason: z.string().optional() }),
  async run(d) { await upsert(Holiday, d); return { ok: true }; },
};
P.deleteHoliday = { access: 'staff', input: idOnly, run: (d) => remove(Holiday, d) };

P.listStaff = {
  access: 'staff',
  async run() {
    const rows = await Staff.find().limit(200).lean();
    return rows.map((r) => ({ id: sid(r._id), email: r.email ?? '', name: r.name ?? '', role: r.role ?? 'Staff', active: Boolean(r.active) }));
  },
};
P.saveStaff = {
  access: 'staff',
  input: z.object({ id: z.string().optional(), email: z.email('Enter a valid email'), name: z.string().optional(), role: z.enum(['Admin', 'Staff']), active: z.boolean() }),
  async run(d) { await upsert(Staff, { ...d, email: d.email.toLowerCase() }); return { ok: true }; },
};
P.deleteStaff = {
  access: 'staff',
  input: idOnly,
  async run(d, { req }) {
    if (requireStaff(req).id === d.id) throw new HttpError(400, 'You cannot remove yourself');
    return remove(Staff, d);
  },
};

/* ----- WhatsApp automation (admin) ----- */

P.getWhatsAppStatus = {
  access: 'staff',
  async run() {
    const [doc, updates, offers, rows] = await Promise.all([
      SiteSettings.findOne({ label: 'Main' }).lean(),
      Customer.countDocuments({ waUpdatesOptIn: true }),
      Customer.countDocuments({ waOffersOptIn: true }),
      MessageLog.find().sort({ createdAt: -1 }).limit(60).lean(),
    ]);
    return {
      mode: waMode(), templates: waTemplates(),
      offerText: doc?.waOfferText ?? '', offerTerms: doc?.waOfferTerms ?? '', reviewLink: doc?.googleReviewsUrl ?? '',
      optedUpdates: updates, optedOffers: offers,
      log: rows.map((r) => ({ id: sid(r._id), template: r.template ?? '', category: r.category ?? '', status: r.status ?? '', error: r.error ?? '', phone: `••••${String(r.phone ?? '').slice(-4)}`, at: iso(r.createdAt) })),
    };
  },
};
P.saveWhatsAppOffer = {
  access: 'staff',
  input: z.object({ offerText: z.string().trim().max(120), offerTerms: z.string().trim().max(120) }),
  async run(d) {
    const oneLine = (t) => t.replace(/\s+/g, ' ');
    await SiteSettings.findOneAndUpdate({ label: 'Main' }, { $set: { waOfferText: oneLine(d.offerText), waOfferTerms: oneLine(d.offerTerms) }, $setOnInsert: { label: 'Main' } }, { upsert: true });
    return { ok: true };
  },
};
P.runWhatsAppNow = { access: 'staff', async run() { return runAutomations(); } };

/* ----- articles (pet care tips) ----- */

const slugOf = (t) => t.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'article';
async function uniqueSlug(title) {
  const base = slugOf(title);
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await Article.exists({ slug }))) return slug;
  }
  return `${base}-${Date.now()}`;
}
P.adminListArticles = {
  access: 'staff',
  async run() {
    const rows = await Article.find().sort({ sortOrder: 1, _id: -1 }).limit(200).lean();
    return rows.map((r) => ({ id: sid(r._id), slug: r.slug ?? '', title: r.title ?? '', excerpt: r.excerpt ?? '', content: r.content ?? '', imageUrl: r.imageUrl ?? '', published: Boolean(r.published), sortOrder: r.sortOrder ?? 0 }));
  },
};
P.saveArticle = {
  access: 'staff',
  input: z.object({
    id: z.string().optional(), title: z.string().trim().min(1, 'Title is required').max(140),
    excerpt: z.string().trim().max(220).optional(), content: z.string().trim().min(1, 'Write the article text').max(20000),
    imageUrl: z.string().optional(), published: z.boolean(), sortOrder: z.number().optional(),
  }),
  async run(d) {
    const { id, ...rest } = d;
    if (id) { await upsert(Article, { id, ...rest, imageUrl: d.imageUrl ?? '' }); return { ok: true }; } // the web address (slug) never changes after publishing
    await Article.create(clean({ ...rest, slug: await uniqueSlug(d.title), imageUrl: d.imageUrl || undefined }));
    return { ok: true };
  },
};
P.deleteArticle = { access: 'staff', input: idOnly, run: (d) => remove(Article, d) };

/* ----- booking time slots (one hour each) ----- */

const slotLabel = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const f = (x) => `${((x + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${x % 24 < 12 ? 'AM' : 'PM'}`;
  return `${f(h)} – ${f(h + 1)}`;
};
P.listSlots = {
  access: 'staff',
  async run() {
    const rows = await TimeSlot.find().sort({ sortOrder: 1 }).limit(200).lean();
    return rows.map((r) => ({ id: sid(r._id), label: r.label ?? '', startTime: r.startTime ?? '', sortOrder: r.sortOrder ?? 0, active: Boolean(r.active) }));
  },
};
P.saveSlot = {
  access: 'staff',
  input: z.object({ id: z.string().optional(), startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Pick a start time'), active: z.boolean() }),
  async run(d) {
    const [h, m] = d.startTime.split(':').map(Number);
    await upsert(TimeSlot, { id: d.id, startTime: d.startTime, label: slotLabel(d.startTime), sortOrder: h * 60 + m, active: d.active });
    return { ok: true };
  },
};
P.deleteSlot = { access: 'staff', input: idOnly, run: (d) => remove(TimeSlot, d) };

/* ----- image uploads (signed, so only a signed-in admin can upload to your Cloudinary) ----- */

P.uploadSignature = {
  access: 'staff',
  async run() {
    const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret } = process.env;
    if (!cloudName || !apiKey || !apiSecret) throw new HttpError(500, 'Cloudinary is not configured on the server', 'NOT_CONFIGURED');
    const folder = process.env.CLOUDINARY_FOLDER || 'pawcare';
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request({ folder, timestamp }, apiSecret);
    return { cloudName, apiKey, timestamp, folder, signature };
  },
};
