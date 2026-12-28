import { z } from 'zod';
import type { SiteSettings } from './site-types';

/* ---------- transport ---------- */

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) { super(message); }
}

async function call<T>(name: string, data?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}/api/${name}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data ?? {}),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Please check your connection and try again.', 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.error ?? 'Something went wrong', res.status, body.code);
  return body as T;
}

type In<T> = { data: T };
const rpc = <T, D = void>(name: string) => (arg?: In<D>) => call<T>(name, arg?.data);

/* ---------- shared types ---------- */

export type Appt = {
  id: string; ownerName: string; phone: string; email: string; petName: string; petType: string; service: string;
  preferredDate: string; message: string; status: string; submittedAt: string; adminNotes: string; customerId: string | null;
  timeSlot: string; petBreed: string;
};
export type Service = { id: string; title: string; category: string; description: string; price: number; priceLabel: string; imageUrl: string; featured: boolean };
export type AdminService = Service & { published: boolean; sortOrder: number };
export type SiteContent = {
  settings: SiteSettings;
  services: Service[];
  gallery: { id: string; title: string; category: string; imageUrl: string }[];
  faqs: { id: string; q: string; a: string }[];
  reviews: { id: string; name: string; when: string; text: string; rating: number }[];
  holidays: { date: string; reason: string }[];
  slots: { id: string; label: string; startTime: string }[];
  /** Start times (ISO) already approved for another visit, so they can be greyed out. */
  taken: string[];
  articles: Article[];
};
export type Article = { id: string; slug: string; title: string; excerpt: string; content: string; imageUrl: string };
type Customer = { id: string; name: string; phone: string; email: string; address: string; notes: string; createdAt: string; petCount: number; visitCount: number };
type Pet = { id: string; name: string; species: string; breed: string; age: string; sex: string; weightKg: number | null; medicalNotes: string; ownerId: string };

/* ---------- public ---------- */

export const appointmentSchema = z.object({
  ownerName: z.string().trim().min(2, { error: 'Please enter your name' }),
  phone: z.string().trim().regex(/^[+\d\s-]{10,15}$/, { error: 'Enter a valid phone number' }),
  email: z.union([z.literal(''), z.email({ error: 'Enter a valid email' })]),
  petName: z.string().trim().min(1, { error: "Enter your pet's name" }),
  petType: z.string().min(1, { error: 'Select your pet' }).max(40),
  petBreed: z.string().max(100).optional(),
  timeSlot: z.string().min(1, { error: 'Pick a time slot' }).max(60),
  service: z.string().min(1, { error: 'Pick a service' }),
  preferredDate: z.string().min(1, { error: 'Pick a date' }),
  message: z.string().max(1000).optional(),
  waUpdates: z.boolean().optional(),
  waOffers: z.boolean().optional(),
});

export const getSiteContent = () => call<SiteContent>('getSiteContent');
export const requestAppointment = rpc<{ id: string }, z.infer<typeof appointmentSchema>>('requestAppointment');

/* ---------- admin: session ---------- */

export const getMyStaffAccess = rpc<{ name: string; role: string; email: string } | null>('getMyStaffAccess');
export const adminLogin = rpc<{ ok: boolean }, { email: string; password: string }>('adminLogin');
export const adminLogout = rpc<{ ok: boolean }>('adminLogout');

/* ---------- admin: appointments ---------- */

type Dashboard = { counts: Record<string, number>; total: number; today: number; customers: number; upcoming: Appt[]; pending: Appt[]; recent: Appt[] };
type Analytics = {
  trend: { month: string; total: number; completed: number; cancelled: number }[];
  services: { service: string; count: number }[];
  growth: { month: string; customers: number }[];
  status: { status: string; count: number }[];
};
type Status = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled' | 'Completed';

export const getDashboard = rpc<Dashboard>('getDashboard');
export const getAnalytics = rpc<Analytics>('getAnalytics');
export const listAppointments = rpc<Appt[], { q?: string; status?: string; from?: string; to?: string }>('listAppointments');
export const updateAppointment = rpc<{ ok: boolean }, { id: string; status?: Status; preferredDate?: string; adminNotes?: string }>('updateAppointment');
export const deleteAppointment = rpc<unknown, { id: string }>('deleteAppointment');
export const saveAppointment = rpc<{ ok: boolean }, {
  id?: string; ownerName: string; phone: string; email?: string; petName: string; petType: string; service: string; preferredDate: string; message?: string; status: Status;
}>('saveAppointment');
export const listNotifications = rpc<{ id: string; message: string; type: string; read: boolean; createdAt: string }[]>('listNotifications');
export const markNotificationsRead = rpc<unknown>('markNotificationsRead');

/* ---------- admin: customers and pets ---------- */

export const listCustomers = rpc<Customer[]>('listCustomers');
export const getCustomer = rpc<{
  customer: Customer; pets: Pet[];
  appointments: { id: string; petName: string; service: string; preferredDate: string; status: string; adminNotes: string }[];
} | null, { id: string }>('getCustomer');
export const saveCustomer = rpc<{ id: string }, { id?: string; name: string; phone: string; email?: string; address?: string; notes?: string }>('saveCustomer');
export const deleteCustomer = rpc<unknown, { id: string }>('deleteCustomer');
export const listPets = rpc<(Pet & { ownerName: string })[]>('listPets');
export const savePet = rpc<unknown, {
  id?: string; name: string; species: string; breed?: string; age?: string; sex?: string; weightKg?: number | null; medicalNotes?: string; ownerId: string;
}>('savePet');
export const deletePet = rpc<unknown, { id: string }>('deletePet');

/* ---------- admin: website content ---------- */

type Id = { id: string };
export const adminListServices = rpc<AdminService[]>('adminListServices');
export const saveService = rpc<unknown, Partial<AdminService> & { title: string; category: string; price: number; featured: boolean; published: boolean }>('saveService');
export const deleteService = rpc<unknown, Id>('deleteService');

type Gallery = { id: string; title: string; category: string; imageUrl: string; published: boolean; sortOrder: number };
export const adminListGallery = rpc<Gallery[]>('adminListGallery');
export const saveGalleryImage = rpc<unknown, Partial<Gallery> & { title: string; category: string; imageUrl: string; published: boolean }>('saveGalleryImage');
export const deleteGalleryImage = rpc<unknown, Id>('deleteGalleryImage');

export const adminListFaqs = rpc<{ id: string; question: string; answer: string; published: boolean; sortOrder: number }[]>('adminListFaqs');
export const saveFaq = rpc<unknown, { id?: string; question: string; answer: string; published: boolean; sortOrder?: number }>('saveFaq');
export const deleteFaq = rpc<unknown, Id>('deleteFaq');

export const adminListTestimonials = rpc<{ id: string; reviewerName: string; review: string; rating: number; reviewDateLabel: string; published: boolean }[]>('adminListTestimonials');
export const saveTestimonial = rpc<unknown, { id?: string; reviewerName: string; review: string; rating: number; reviewDateLabel?: string; published: boolean }>('saveTestimonial');
export const deleteTestimonial = rpc<unknown, Id>('deleteTestimonial');

type Slot = { id: string; label: string; startTime: string; sortOrder: number; active: boolean };
export const listSlots = rpc<Slot[]>('listSlots');
export const saveSlot = rpc<unknown, { id?: string; startTime: string; active: boolean }>('saveSlot');
export const deleteSlot = rpc<unknown, Id>('deleteSlot');

export const saveSiteSettings = rpc<unknown, Record<string, string | number>>('saveSiteSettings');

export const listHolidays = rpc<{ id: string; date: string; reason: string }[]>('listHolidays');
export const saveHoliday = rpc<unknown, { id?: string; date: string; reason?: string }>('saveHoliday');
export const deleteHoliday = rpc<unknown, Id>('deleteHoliday');

export const listStaff = rpc<{ id: string; email: string; name: string; role: string; active: boolean }[]>('listStaff');
export const saveStaff = rpc<unknown, { id?: string; email: string; name?: string; role: 'Admin' | 'Staff'; active: boolean }>('saveStaff');
export const deleteStaff = rpc<unknown, Id>('deleteStaff');

/* ---------- admin: WhatsApp ---------- */

export type WhatsAppStatus = {
  mode: 'live' | 'dry_run' | 'off';
  templates: { booking: string; review: string; offer: string };
  offerText: string; offerTerms: string; reviewLink: string;
  optedUpdates: number; optedOffers: number;
  log: { id: string; template: string; category: string; status: string; error: string; phone: string; at: string }[];
};
export const getWhatsAppStatus = rpc<WhatsAppStatus>('getWhatsAppStatus');
export const saveWhatsAppOffer = rpc<unknown, { offerText: string; offerTerms: string }>('saveWhatsAppOffer');
export const runWhatsAppNow = rpc<{ review?: number; offer?: number; failed?: number; skipped?: string; error?: string }>('runWhatsAppNow');

/* ---------- admin: articles ---------- */

export const adminListArticles = rpc<(Article & { published: boolean; sortOrder: number })[]>('adminListArticles');
export const saveArticle = rpc<unknown, { id?: string; title: string; excerpt?: string; content: string; imageUrl?: string; published: boolean; sortOrder?: number }>('saveArticle');
export const deleteArticle = rpc<unknown, { id: string }>('deleteArticle');
