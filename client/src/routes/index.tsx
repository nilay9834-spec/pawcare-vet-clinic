import { createFileRoute } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { Header, FloatingActions, Footer } from '../components/Chrome';
import { Hero, Doctor, Services, WhyUs, Journey } from '../components/Sections';
import { Prices, Reviews, Faq, Gallery } from '../components/MoreSections';
import { Booking, Location } from '../components/Contact';
import { siteQuery } from '../lib/site';

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData }) => {
    const s = loaderData?.settings;
    const title = `PawCare Veterinary Clinic | ${s?.doctorName ?? 'Vet'} in Indore`;
    const desc = 'Compassionate veterinary care in Indore: consultations, vaccinations, grooming, dental care, surgery and home visits. Transparent prices. Book online.';
    return {
      meta: [
        { title }, { name: 'description', content: desc },
        { property: 'og:title', content: title }, { property: 'og:description', content: desc }, { property: 'og:type', content: 'website' },
        ...(s?.heroImage ? [{ property: 'og:image', content: s.heroImage }] : []),
        { name: 'twitter:card', content: 'summary_large_image' }, { name: 'theme-color', content: '#174D3B' },
      ],
      scripts: s ? [{ type: 'application/ld+json', children: JSON.stringify({ '@context': 'https://schema.org', '@type': 'VeterinaryCare', name: 'PawCare Veterinary Clinic', telephone: s.phone, email: s.email, address: s.address, image: s.heroImage, openingHours: s.openingHours }) }] : [],
    };
  },
  component: Page,
});

function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <Header />
      <main id="main">
        <Hero /><Services /><Doctor /><WhyUs /><Journey /><Prices /><Gallery /><Reviews /><Faq /><Booking /><Location />
      </main>
      <Footer />
      <FloatingActions />
    </MotionConfig>
  );
}
