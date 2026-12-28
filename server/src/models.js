import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = (to) => ({ type: Schema.Types.ObjectId, ref: to });
const opts = { timestamps: true };

export const Customer = model('Customer', new Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true, index: true },
  email: String, address: String, notes: String,
  // WhatsApp consent: ticked by the customer in the booking form, cleared when they reply STOP.
  waUpdatesOptIn: { type: Boolean, default: false }, waOffersOptIn: { type: Boolean, default: false }, waOptInAt: Date,
}, opts));

export const Pet = model('Pet', new Schema({
  name: { type: String, required: true, trim: true },
  species: { type: String, default: 'Dog' },
  breed: String, age: String, sex: String, weightKg: Number, medicalNotes: String,
  owner: { ...ref('Customer'), index: true },
}, opts));

export const Appointment = model('Appointment', new Schema({
  ownerName: String, phone: String, email: String,
  petName: String, petType: String, petBreed: String, service: String, timeSlot: String,
  preferredDate: { type: Date, index: true },
  message: String, adminNotes: String,
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'], default: 'Pending', index: true },
  customer: { ...ref('Customer'), index: true },
  pet: ref('Pet'),
  submittedAt: { type: Date, default: Date.now },
}, opts));

export const TimeSlot = model('TimeSlot', new Schema({
  label: String, startTime: { type: String, required: true }, // 'HH:MM', 24-hour
  sortOrder: { type: Number, default: 0 }, active: { type: Boolean, default: true },
}, opts));

export const Notification = model('Notification', new Schema({
  message: String, type: String, read: { type: Boolean, default: false }, appointment: ref('Appointment'),
}, opts));

const sortable = { published: { type: Boolean, default: true }, sortOrder: { type: Number, default: 0 } };

export const Service = model('Service', new Schema({
  title: { type: String, required: true }, category: { type: String, default: 'Consultation' },
  description: String, price: { type: Number, default: 0 }, priceLabel: String, imageUrl: String,
  featured: { type: Boolean, default: false }, ...sortable,
}, opts));

export const GalleryImage = model('GalleryImage', new Schema({
  title: String, category: { type: String, default: 'Clinic' }, imageUrl: { type: String, required: true }, ...sortable,
}, opts));

export const Faq = model('Faq', new Schema({ question: String, answer: String, ...sortable }, opts));

export const Testimonial = model('Testimonial', new Schema({
  reviewerName: String, review: String, rating: { type: Number, default: 5 }, reviewDateLabel: String,
  published: { type: Boolean, default: true },
}, opts));

export const Holiday = model('Holiday', new Schema({ date: { type: String, index: true }, reason: String }, opts)); // date = YYYY-MM-DD

export const Staff = model('Staff', new Schema({
  email: { type: String, lowercase: true, trim: true }, name: String,
  role: { type: String, enum: ['Admin', 'Staff'], default: 'Staff' }, active: { type: Boolean, default: true },
}, opts));

// One document (label: 'Main') holding the editable homepage, doctor and contact details.
export const SiteSettings = model('SiteSettings', new Schema({ label: { type: String, unique: true } }, { strict: false, ...opts }));

// One row per WhatsApp message we try to send. The unique index on (appointment, template) stops duplicates.
const waLog = new Schema({
  template: String, category: String, phone: String, status: { type: String, default: 'queued' },
  waMessageId: { type: String, index: true }, error: String, sentAt: Date,
  customer: { type: Schema.Types.ObjectId, ref: 'Customer', index: true },
  appointment: { type: Schema.Types.ObjectId, ref: 'Appointment' },
}, opts);
waLog.index({ appointment: 1, template: 1 }, { unique: true, partialFilterExpression: { appointment: { $type: 'objectId' } } });
export const MessageLog = model('MessageLog', waLog);

export const Article = model('Article', new Schema({
  title: { type: String, required: true }, slug: { type: String, unique: true, index: true },
  excerpt: String, content: String, imageUrl: String,
  published: { type: Boolean, default: true }, sortOrder: { type: Number, default: 0 },
}, opts));
