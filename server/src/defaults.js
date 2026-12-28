export const DEFAULT_SETTINGS = {
  heroHeadline: 'More happy days, together.',
  heroSubtext: 'Thoughtful veterinary care, compassionate expertise and a healthier, happier life for every pet.',
  heroImage: '', doctorName: 'Our veterinarian', doctorQualifications: '', doctorExperience: '', doctorSpecialisation: '',
  doctorBio: '', doctorPhoto: '', doctorAvailability: '',
  phone: '', whatsAppNumber: '', email: '', address: '', openingHours: '', mapQuery: 'Indore',
  googleRating: 0, googleReviewCount: 0, googleReviewsUrl: '', instagramUrl: '', facebookUrl: '',
  logoUrl: '', brandName: 'PawCare', brandTagline: 'Veterinary Clinic · Indore',
  offerEnabled: 'yes', offerBadge: 'Special Offer', offerHeadline: '50% OFF', offerTitle: 'Pet Grooming Service', offerSubtitle: 'For our valued customers', offerButton: 'Book Now', offerImage: '',
};
export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS);

// Earlier default wording. A database still holding these was never customised, so it moves to the new wording.
export const LEGACY_DEFAULTS = {
  heroHeadline: ['Exceptional care for the ones who make life better.'],
  heroSubtext: ['Compassionate veterinary care for every pet in Indore.'],
};
