// Starter content for a brand-new database: services, gallery, FAQs and homepage/doctor text.
// It runs automatically the first time the server starts on an empty database
// (set AUTO_SEED=false to turn that off). Everything can be edited later in the admin panel.
import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import { Service, GalleryImage, Faq, SiteSettings, TimeSlot, Article } from './models.js';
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


const A = {
  dog: 'https://images.fillout.com/963106/j7w1bytrou/generated-images/dkrCJT3pwEkXFuREP6PgqZ/img_Y3DScYO6Rt6tGrJ4.jpg',
  cat: 'https://images.fillout.com/963106/j7w1bytrou/generated-images/1HcibhBVrz18JwYbd6Yscb/img_NydB2DP6nOw82DpX.jpg',
  heat: 'https://images.fillout.com/963106/j7w1bytrou/generated-images/5HWdAA3WB5bFakngqadwLZ/img_90SOo9Uc78e4FBgk.jpg',
};
const ARTICLES = [
  {
    title: 'Essential Vaccination Schedule for Dogs', imageUrl: A.dog, sortOrder: 0,
    excerpt: 'When puppies need their first shots, which boosters follow, and what to expect as an adult dog.',
    content: `Vaccines are one of the simplest ways to protect your dog from serious, sometimes fatal, infections. The right schedule depends on your dog's age, health and surroundings, so treat this as a general guide and let your veterinarian plan the exact dates.

## Puppies
- The first vaccine is usually given at 6 to 8 weeks of age.
- Boosters follow every 3 to 4 weeks until about 16 weeks, so protection builds up safely.
- Core vaccines protect against diseases such as distemper, parvovirus and infectious hepatitis.
- The anti-rabies vaccine is usually given from around 12 weeks of age.

## Adult dogs
- A yearly booster keeps protection strong. Some vaccines can be given less often, and your veterinarian will tell you which.
- Keep every vaccination record safe. Boarding, grooming and travel often ask to see it.

## Good to know
- Keep a young puppy away from unvaccinated dogs and public spaces until the course is complete.
- Tell us if your dog has been unwell, is on medication, or had a reaction before.
- Mild tiredness for a day is common after a vaccine. Facial swelling, repeated vomiting or difficulty breathing needs a vet straight away.

At your first visit we will check your puppy, answer your questions and set up a schedule you can follow with confidence.`,
  },
  {
    title: 'Top 5 Tips for a Healthy Cat Diet', imageUrl: A.cat, sortOrder: 1,
    excerpt: 'Five simple habits that keep your cat lean, hydrated and healthy for years.',
    content: `Cats are strict carnivores, which means what goes into the bowl matters a great deal. These five habits make the biggest difference.

## 1. Choose a complete, high-protein diet
Pick a food labelled complete and balanced for your cat's life stage (kitten, adult or senior). Cats need animal protein, so a food made mostly of grains or fillers is a poor choice.

## 2. Encourage water
Many cats drink too little. Offer wet food as part of the diet, keep several bowls of fresh water around the house, or try a water fountain.

## 3. Measure portions
Extra weight raises the risk of diabetes and joint problems. Measure meals instead of leaving the bowl always full, and keep treats to a small part of the day's food.

## 4. Know what to avoid
- Onions and garlic
- Chocolate
- Grapes and raisins
- Cow's milk, which upsets many cats' stomachs

## 5. Check in regularly
Weight changes, a poor appetite or a dull coat can be early signs of illness. Regular check-ups help us catch problems early.

When you switch foods, do it gradually over 7 to 10 days by mixing the new food into the old, so your cat's stomach can adjust.`,
  },
  {
    title: 'Summer Care Tips for Your Pet', imageUrl: A.heat, sortOrder: 2,
    excerpt: 'How to keep dogs and cats cool through the hot Indore summer, and the signs of heatstroke to watch for.',
    content: `Indore summers can get very hot, and pets feel it more than we do because they cannot sweat the way people do. A few habits keep them comfortable and safe.

## Everyday habits
- Walk your dog early in the morning or late in the evening, never in the afternoon sun.
- Touch the pavement with the back of your hand for five seconds. If it is too hot for you, it is too hot for their paws.
- Keep fresh, cool water available at all times, indoors and outdoors.
- Provide shade and good airflow. A closed room with no ventilation can become dangerous.

## Never leave a pet in a parked car
The inside of a car heats up within minutes, even with the windows slightly open.

## Take extra care with
- Flat-faced breeds such as pugs and bulldogs
- Puppies, kittens and older pets
- Pets with thick coats or any heart or breathing problem

## Signs of heatstroke
Heavy panting, drooling, a bright red tongue, weakness, vomiting or collapse need immediate attention. Move your pet to shade, offer a little water, and cool them with room-temperature water on the body. Avoid ice-cold water. Then call us or come in straight away.

If you are worried, call the clinic. We are happy to advise.`,
  },
];

/** Adds three starter articles once (also on databases that already exist). Edit or delete them in the admin panel. */
export async function seedArticlesOnce() {
  const settings = await SiteSettings.findOne({ label: 'Main' });
  if (!settings || settings.get('articlesSeeded')) return;
  if (!(await Article.countDocuments())) {
    await Article.insertMany(ARTICLES.map((a) => ({ ...a, slug: a.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''), published: true })));
    console.log('Added starter articles');
  }
  await SiteSettings.updateOne({ label: 'Main' }, { $set: { articlesSeeded: true } });
}

// `npm run seed` still works for running it by hand.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log((await seedIfEmpty()) ? 'Seed finished.' : 'Database already set up, nothing added.');
  await seedSlotsOnce();
  await seedArticlesOnce();
  await mongoose.disconnect();
}
