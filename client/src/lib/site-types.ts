export type SiteSettings = {
  heroHeadline: string; heroSubtext: string; heroImage: string;
  doctorName: string; doctorQualifications: string; doctorExperience: string; doctorSpecialisation: string; doctorBio: string; doctorPhoto: string; doctorAvailability: string;
  phone: string; whatsAppNumber: string; email: string; address: string; openingHours: string; mapQuery: string;
  googleRating: number; googleReviewCount: number; googleReviewsUrl: string; instagramUrl: string; facebookUrl: string;
  logoUrl: string; brandName: string; brandTagline: string;
  offerEnabled: string; offerBadge: string; offerHeadline: string; offerTitle: string; offerSubtitle: string; offerButton: string; offerImage: string;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  heroHeadline: 'Exceptional care for the ones who make life better.',
  heroSubtext: 'Compassionate veterinary care for every pet in Indore.',
  heroImage: '', doctorName: 'Our veterinarian', doctorQualifications: '', doctorExperience: '', doctorSpecialisation: '', doctorBio: '', doctorPhoto: '', doctorAvailability: '',
  phone: '', whatsAppNumber: '', email: '', address: '', openingHours: '', mapQuery: 'Indore',
  googleRating: 0, googleReviewCount: 0, googleReviewsUrl: '', instagramUrl: '', facebookUrl: '',
  logoUrl: '', brandName: 'PawCare', brandTagline: 'Veterinary Clinic · Indore',
  offerEnabled: 'yes', offerBadge: 'Special Offer', offerHeadline: '50% OFF', offerTitle: 'Pet Grooming Service', offerSubtitle: 'For our valued customers', offerButton: 'Book Now', offerImage: '',
};

export const SERVICE_CATEGORIES = ['Consultation', 'Preventive', 'Grooming', 'Dental', 'Surgery', 'Diagnostics'] as const;
export const GALLERY_CATEGORIES = ['Clinic', 'Pets', 'Team', 'Procedures'] as const;
export const STATUSES = ['Pending', 'Approved', 'Rejected', 'Cancelled', 'Completed'] as const;

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const priceText = (s: { price: number; priceLabel: string }) => s.priceLabel || inr(s.price);
export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`;
export const waHref = (n: string, text?: string) => `https://wa.me/${n.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const mapEmbed = (q: string) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
export const mapLink = (q: string) => `https://maps.google.com/?q=${encodeURIComponent(q)}`;
