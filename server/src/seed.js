// Starter content for a brand-new database: services, gallery, FAQs and homepage/doctor text.
// It runs automatically the first time the server starts on an empty database
// (set AUTO_SEED=false to turn that off). Everything can be edited later in the admin panel.
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import { Service, GalleryImage, Faq, SiteSettings, TimeSlot } from './models.js';
import { DEFAULT_SETTINGS } from './defaults.js';

// Demo pictures from the original site. They are hosted by Fillout (the service Zite used), so they show up
// immediately. Later, re-upload your own clinic photos in the admin panel (they are then stored on Cloudinary).
const base = 'https://images.fillout.com/940051/1wjp9je7xv/generated-images/';
const P = {
  exam: base + '7PpaHTvqSEeVsE75fibNx9/img_mg5c5ZuXT0zNVRu4.jpg',
  vaccine: base + 'rNsWN2oXbm5aPsepkHDtN9/img_oZgNsBGbHrc6RIGJ.jpg',
  spa: base + '4QNYwmo4VmPPv6y4g4Yv7S/img_-WbnGrpwqYiYpCww.jpg',
  dental: base + 'qj6razn91Wv9SiXWrxtdgx/img_jx0qoKBuL0D6Tjax.jpg',
  surgery: base + '4jbmfk1rjGqDDoNygmcktF/img_XC4thkyfmX9gMFm0.jpg',
  doctor: base + 'uJsn4qV6p2zsMGQQA5mAWa/img_9sdhBWKyUI6EU30Z.jpg',
  hero: base + '6ZKz9J9VmzJ2fTBYRAfvye/img_-dA7rkyUgWjLkRGW.jpg',
  cat: base + 'uXzL7yD8k2nHpbV97XazuP/img_5vfC54g1MQgizJZx.jpg',
  happy: base + 'b3Bpb7YfcuqQEscSzm9GRy/img_qf2Fv9FpugPOBCq_.jpg',
};

const services = [
  ['Consultation + Initial Medicines', 'Consultation', 'Examination with the first course of medicines included.', 400, '₹400 – ₹500', true, P.exam],
  ['General Check-up', 'Consultation', 'Complete nose-to-tail exam: weight, skin, ears, eyes and heart for dogs, cats and small pets.', 500, '', false, P.exam],
  ['Home Visit Consultation', 'Consultation', 'The vet comes to you, ideal for anxious or elderly pets.', 1000, '', false, P.doctor],
  ['Vaccination', 'Preventive', 'Puppy and kitten schedules, anti-rabies and yearly boosters.', 800, '', false, P.vaccine],
  ['Deworming', 'Preventive', 'Safe, weight-based deworming for dogs and cats.', 250, '', false, P.vaccine],
  ['Grooming & Spa', 'Grooming', 'Bath, haircut, nail trim, ear cleaning and tick treatment.', 1200, '', false, P.spa],
  ['Dental Care', 'Dental', 'Scaling, polishing and extractions to keep breath fresh and gums healthy.', 2500, '', false, P.dental],
  ['Spay / Neuter (Cat)', 'Surgery', 'Planned sterilisation with pre-surgery checks and aftercare.', 4500, '', false, P.surgery],
  ['Surgery & Sterilisation', 'Surgery', 'Spay and neuter, wound repair and soft-tissue surgery with post-op care.', 6000, '', false, P.surgery],
];
const gallery = [
  ['Exam room', 'Clinic', P.exam], ['Vaccination day', 'Procedures', P.vaccine], ['Fresh from the spa', 'Pets', P.spa],
  ['Dental care', 'Procedures', P.dental], ['Operating theatre', 'Clinic', P.surgery], ['Our lead vet', 'Team', P.doctor],
  ['Gentle hands', 'Team', P.hero], ['Calm visitor', 'Pets', P.cat], ['Happy patient', 'Pets', P.happy],
];
const faqs = [
  ['Do you treat cats, birds and rabbits too?', 'Yes. We see dogs, cats, birds, rabbits and other small pets.'],
  ['Do you offer home visits in Indore?', 'Yes, within Indore city limits. Book by phone or WhatsApp.'],
  ['When should my puppy get vaccinated?', 'The first vaccine is usually at 6 to 8 weeks, followed by boosters every 3 to 4 weeks until 16 weeks, then yearly.'],
  ['Do you handle emergencies?', 'We take emergencies during clinic hours. Please call ahead so we can be ready for you.'],
  ['Are the prices final?', 'Listed prices are starting prices. The final cost may vary based on your pet\u2019s size and condition.'],
];

/** Adds the starter content once. If the homepage settings document already exists, the database is considered set up. */
export async function seedIfEmpty() {
  if (await SiteSettings.exists({ label: 'Main' })) return false;
  const sorted = (rows) => rows.map((r, i) => ({ ...r, published: true, sortOrder: i }));
  await Service.insertMany(sorted(services.map(([title, category, description, price, priceLabel, featured, imageUrl]) => ({
    title, category, description, price, priceLabel: priceLabel || undefined, featured, imageUrl,
  }))));
  await GalleryImage.insertMany(sorted(gallery.map(([title, category, imageUrl]) => ({ title, category, imageUrl }))));
  await Faq.insertMany(sorted(faqs.map(([question, answer]) => ({ question, answer }))));
  await SiteSettings.create({
    ...DEFAULT_SETTINGS, label: 'Main', heroImage: P.hero, doctorPhoto: P.doctor,
    doctorName: 'Dr. Arjun Mehta', doctorQualifications: 'B.V.Sc & A.H. · M.V.Sc (Veterinary Medicine)', doctorExperience: '12+ years',
    doctorSpecialisation: 'Preventive care, vaccinations, dental care, soft-tissue surgery', doctorAvailability: 'Mon–Sat 10am–8pm · Sun 10am–1pm',
    doctorBio: 'Every visit begins with listening. Each diagnosis is explained in plain words, and every treatment plan is made for your pet, not a template.',
    openingHours: 'Mon to Sat, 10am to 8pm · Sun 10am to 1pm',
  });
  console.log('Added starter services, gallery, FAQs and homepage settings');
  return true;
}

/** Adds hourly slots 10 AM - 8 PM once, so the booking form works straight away. Change them in Settings > Time slots. */
export async function seedSlotsOnce() {
  const settings = await SiteSettings.findOne({ label: 'Main' });
  if (!settings || settings.get('slotsSeeded')) return;
  if (!(await TimeSlot.countDocuments())) {
    const f = (x) => `${((x + 11) % 12) + 1}:00 ${x < 12 ? 'AM' : 'PM'}`;
    await TimeSlot.insertMany(Array.from({ length: 10 }, (_, i) => {
      const h = 10 + i;
      return { startTime: `${String(h).padStart(2, '0')}:00`, label: `${f(h)} – ${f(h + 1)}`, sortOrder: h * 60, active: true };
    }));
    console.log('Added default booking time slots');
  }
  await SiteSettings.updateOne({ label: 'Main' }, { $set: { slotsSeeded: true } });
}

// `npm run seed` still works for running it by hand.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log((await seedIfEmpty()) ? 'Seed finished.' : 'Database already set up, nothing added.');
  await seedSlotsOnce();
  await mongoose.disconnect();
}
