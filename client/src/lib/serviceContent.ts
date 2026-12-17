export type ServiceInfo = {
  intro: string;
  benefits: { t: string; d: string }[];
  expect: { t: string; d: string }[];
  faqs: { q: string; a: string }[];
};

const BOOK = { t: 'Book a slot', d: 'Choose a day and time online, or call the clinic. We confirm your request shortly.' };

/** General guidance per service category. Prices and clinic details always come from the live site data. */
export const SERVICE_INFO: Record<string, ServiceInfo> = {
  Consultation: {
    intro: 'A good consultation is where all great care begins. You get unhurried time with the veterinarian, a thorough look at your pet, and a clear explanation of what we find and what to do next.',
    benefits: [
      { t: 'Unhurried, one-to-one time', d: 'Your pet gets proper attention, and your questions get proper answers.' },
      { t: 'Plain-words explanations', d: 'Every finding and every option is explained so you can decide with confidence.' },
      { t: 'A clear plan', d: 'You leave knowing the next steps, with medicines ready from the in-house pharmacy.' },
    ],
    expect: [BOOK,
      { t: 'The examination', d: 'We ask about your pet\u2019s history and symptoms, then examine them gently from nose to tail.' },
      { t: 'Findings and plan', d: 'We explain what we found and agree on a treatment plan with you.' },
      { t: 'Medicines and follow-up', d: 'Any medicines are explained, and we tell you when to come back or what to watch for.' }],
    faqs: [
      { q: 'What should I bring to the visit?', a: 'Any earlier medical or vaccination records, and a list of the food and medicines your pet currently has.' },
      { q: 'Can I book a home visit instead?', a: 'Yes. Home consultations are available within Indore city limits. Book online or call the clinic.' },
      { q: 'Will I know the cost before the visit?', a: 'Our prices are published on this website. The final cost can vary with your pet\u2019s size and condition.' },
    ],
  },
  Preventive: {
    intro: 'Preventing illness is kinder, and usually simpler, than treating it. Vaccination, deworming and regular check-ups keep your pet protected through every stage of life.',
    benefits: [
      { t: 'Protection that lasts', d: 'Vaccination schedules planned for your pet\u2019s age, species and lifestyle.' },
      { t: 'Early problem-spotting', d: 'Regular check-ups catch small issues before they become big ones.' },
      { t: 'Weight-based dosing', d: 'Safe, correctly dosed treatments chosen for your pet\u2019s size.' },
    ],
    expect: [BOOK,
      { t: 'A quick health check', d: 'We make sure your pet is well enough for the treatment on the day.' },
      { t: 'The treatment', d: 'Vaccination or deworming is given gently, with a calm explanation of what to expect.' },
      { t: 'Your schedule', d: 'We tell you when the next dose or booster is due.' }],
    faqs: [
      { q: 'When should my puppy get vaccinated?', a: 'The first vaccine is usually at 6 to 8 weeks, followed by boosters every 3 to 4 weeks until 16 weeks, then yearly.' },
      { q: 'Is it safe to vaccinate if my pet seems slightly unwell?', a: 'Please tell us at the visit. The veterinarian will check your pet first and decide whether to go ahead or wait.' },
      { q: 'How often is deworming needed?', a: 'It depends on age and lifestyle. We will recommend a schedule at your visit.' },
    ],
  },
  Grooming: {
    intro: 'A clean, comfortable coat is part of good health. Our grooming care is gentle and paced to your pet, from a simple bath to a full spa session.',
    benefits: [
      { t: 'Gentle handling', d: 'Calm, patient care so grooming is a comfortable experience for your pet.' },
      { t: 'A health check as a bonus', d: 'Skin, ears and nails are looked at, so problems do not go unnoticed.' },
      { t: 'Fresh and comfortable', d: 'Bath, trim and tidy-up that leave your pet clean and happy.' },
    ],
    expect: [BOOK,
      { t: 'A quick look-over', d: 'We check the coat, skin and ears before starting.' },
      { t: 'The grooming session', d: 'Bath, drying and trimming, with breaks if your pet needs them.' },
      { t: 'Pick-up and tips', d: 'We share simple coat-care tips for home.' }],
    faqs: [
      { q: 'Can I stay with my pet?', a: 'Please ask when you book. We will do whatever keeps your pet calmest.' },
      { q: 'My pet is nervous. Is that a problem?', a: 'Not at all. Tell us when you book so we can plan a slower, gentler session.' },
      { q: 'How often should my pet be groomed?', a: 'It depends on coat type and lifestyle. We can advise you at your visit.' },
    ],
  },
  Dental: {
    intro: 'Healthy teeth and gums matter for your pet\u2019s comfort and overall health. Dental care keeps breath fresher, mouths more comfortable and problems from quietly growing.',
    benefits: [
      { t: 'A more comfortable mouth', d: 'Removing tartar and plaque helps keep gums healthy.' },
      { t: 'Problems caught early', d: 'A full oral check can spot trouble before it becomes painful.' },
      { t: 'Safe, careful procedures', d: 'Dental work is done with care and clear aftercare instructions.' },
    ],
    expect: [BOOK,
      { t: 'An oral check', d: 'The veterinarian examines the teeth and gums and recommends what your pet needs.' },
      { t: 'The dental treatment', d: 'Scaling and polishing, and any further treatment if required, explained to you in advance.' },
      { t: 'Aftercare', d: 'We explain feeding and home care so recovery is smooth.' }],
    faqs: [
      { q: 'How do I know my pet needs dental care?', a: 'Common signs are bad breath, tartar on the teeth, red gums, or difficulty chewing. A check-up will confirm.' },
      { q: 'Will my pet need to fast before treatment?', a: 'Possibly. We will give you clear instructions when you book.' },
      { q: 'Can dental problems affect general health?', a: 'They can. That is one reason we recommend regular oral checks.' },
    ],
  },
  Surgery: {
    intro: 'When surgery is needed, you should know exactly what is planned and why. We explain every step before, during and after, and look after your pet through recovery.',
    benefits: [
      { t: 'Clear planning', d: 'We explain the procedure, the risks and the aftercare before anything begins.' },
      { t: 'Sterile, safe procedures', d: 'Surgery is carried out in a dedicated, sterile theatre.' },
      { t: 'Support after surgery', d: 'Written aftercare guidance, and we are available if you have worries.' },
    ],
    expect: [BOOK,
      { t: 'Consultation and preparation', d: 'The veterinarian examines your pet and explains the procedure and pre-surgery instructions.' },
      { t: 'The procedure', d: 'Carried out carefully, with your pet\u2019s comfort and safety first.' },
      { t: 'Recovery and follow-up', d: 'Aftercare is explained in plain words, and a follow-up visit is arranged if needed.' }],
    faqs: [
      { q: 'How long does recovery take?', a: 'It depends on the procedure and your pet. The veterinarian will give you a clear estimate at your consultation.' },
      { q: 'Will I get an estimate before surgery?', a: 'Listed prices are starting prices, and the veterinarian will confirm the cost with you before going ahead.' },
      { q: 'Can I be with my pet before the procedure?', a: 'Please discuss this with us when you book.' },
    ],
  },
  Diagnostics: {
    intro: 'Accurate answers lead to the right treatment. Diagnostic tests help us understand what is going on, so care is based on evidence rather than guesswork.',
    benefits: [
      { t: 'Clear answers', d: 'Tests help confirm what is wrong and rule out what is not.' },
      { t: 'The right treatment', d: 'A precise diagnosis means more targeted, effective care.' },
      { t: 'Results explained', d: 'We walk you through the findings in plain words.' },
    ],
    expect: [BOOK,
      { t: 'Consultation first', d: 'The veterinarian decides which tests will actually help your pet.' },
      { t: 'The tests', d: 'Samples or scans are taken as gently as possible.' },
      { t: 'Results and plan', d: 'We explain the results and agree on next steps with you.' }],
    faqs: [
      { q: 'Are the tests painful?', a: 'Most are quick and comfortable. We handle every pet gently and will tell you what to expect.' },
      { q: 'How soon are results available?', a: 'It depends on the test. We will tell you when you book.' },
      { q: 'Do I need a consultation first?', a: 'Yes, so the veterinarian can choose the tests that are really needed.' },
    ],
  },
};

export const DEFAULT_INFO = SERVICE_INFO.Consultation;
