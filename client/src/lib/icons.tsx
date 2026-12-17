import type { ReactNode } from 'react';
import { Microscope, PawPrint, Scissors, Stethoscope, Syringe } from 'lucide-react';

/** Line icons drawn for this site, one per species. They inherit the text colour. */
const PATHS: Record<string, ReactNode> = {
  'Dog': (<><path d="M8.2 6.6C6.1 5.6 3.9 6.9 3.7 9.6c-.1 1.9.8 3.4 2.5 3.8"/><path d="M15.8 6.6c2.1-1 4.3.3 4.5 3 .1 1.9-.8 3.4-2.5 3.8"/><path d="M8.2 6.2C9.2 5.2 10.5 4.8 12 4.8s2.8.4 3.8 1.4c.5 1.2.7 2.4.7 3.8v2.2c0 3.1-1.9 5.6-4.5 5.6s-4.5-2.5-4.5-5.6V10c0-1.4.2-2.6.7-3.8z"/><circle cx="10" cy="10.6" r=".5" fill="currentColor"/><circle cx="14" cy="10.6" r=".5" fill="currentColor"/><path d="M10.7 13.4h2.6l-1.3 1.5z" fill="currentColor"/><path d="M12 14.9v1.2M10.4 16.4c.8.7 2.4.7 3.2 0"/></>),
  'Cat': (<><path d="M5.2 9.6 5.6 4.4l3.9 2.6h5l3.9-2.6.4 5.2c.9 1 1.2 2.3 1.2 3.4 0 3.4-3.4 5.3-7 5.3s-7-1.9-7-5.3c0-1.1.3-2.4 1.2-3.4z"/><circle cx="9.5" cy="12" r=".5" fill="currentColor"/><circle cx="14.5" cy="12" r=".5" fill="currentColor"/><path d="M11.1 13.7h1.8l-.9 1z" fill="currentColor"/><path d="M12 14.7v.8M10.8 16c.5.4 1.9.4 2.4 0"/><path d="M2.4 12.6l3.5.9M2.6 15.4l3.3-.9M21.6 12.6l-3.5.9M21.4 15.4l-3.3-.9"/></>),
  'Rabbit': (<><path d="M9.6 10.6C8.3 8 8 4.6 9.1 3.4c1.3-1.2 2.5 1.8 2.6 5.4"/><path d="M14.4 10.6c1.3-2.6 1.6-6 .5-7.2-1.3-1.2-2.5 1.8-2.6 5.4"/><path d="M12 9.6c-3 0-5.2 2.2-5.2 5.1 0 2.8 2.3 4.9 5.2 4.9s5.2-2.1 5.2-4.9c0-2.9-2.2-5.1-5.2-5.1z"/><circle cx="10" cy="14" r=".5" fill="currentColor"/><circle cx="14" cy="14" r=".5" fill="currentColor"/><path d="M11.2 15.8h1.6l-.8.9z" fill="currentColor"/><path d="M12 16.7v.7M10.7 17.6c.5.4 1.9.4 2.6 0"/></>),
  'Bird': (<><path d="M4.5 13.4c0-3.6 2.7-6.2 6.2-6.2 2.1 0 3.6.9 4.6 2.2l3.7.9-2.7 1.7c-.3 3.7-2.8 6.1-6.3 6.1-3 0-5.5-1.8-5.5-4.7z"/><circle cx="12.6" cy="10.4" r=".6" fill="currentColor"/><path d="M8.4 13.2c1.4-.7 2.9-.4 3.8.8-.9 1.3-2.7 1.6-3.8-.8z"/><path d="M10.8 18.2v2.2M13.6 18.2v2.2"/></>),
  'Fish': (<><path d="M3 12c2.4-3.6 5.9-5.4 9.2-4.9 2.9.4 4.9 2.5 6.3 4.9-1.4 2.4-3.4 4.5-6.3 4.9C8.9 17.4 5.4 15.6 3 12z"/><path d="M18.6 12 22 8.8v6.4z"/><circle cx="8" cy="11.2" r=".6" fill="currentColor"/><path d="M11.3 9.4c1 1.7 1 3.7 0 5.2"/></>),
  'Turtle': (<><path d="M3.5 16.2c0-4 3.1-7 7-7s7 3 7 7z"/><path d="M10.5 9.2v7M6.7 12.2l1.7 4M14.3 12.2l-1.7 4"/><path d="M17.5 14.6c.5-1.4 1.6-2.2 2.8-2s1.8 1.4 1.4 2.6c-.3 1-1.2 1.6-2.3 1.6h-1.9"/><circle cx="20.4" cy="13.8" r=".4" fill="currentColor"/><path d="M6.6 16.2v2M14 16.2v2"/></>),
  'Hamster': (<><circle cx="6.8" cy="7.2" r="2.3"/><circle cx="17.2" cy="7.2" r="2.3"/><path d="M12 7.6c-4 0-7 2.7-7 6.2s3 5.6 7 5.6 7-2.1 7-5.6-3-6.2-7-6.2z"/><circle cx="9.4" cy="12.2" r=".5" fill="currentColor"/><circle cx="14.6" cy="12.2" r=".5" fill="currentColor"/><path d="M11.2 14.2h1.6l-.8.9z" fill="currentColor"/><path d="M12 15.1v.8M10.8 16.2c.5.4 1.9.4 2.4 0"/></>),
  'Guinea Pig': (<><path d="M3.8 15c0-3.2 2.4-5.6 5.6-5.6 1.4 0 2.4.4 3.4 1.1 2.7.1 5.4 1.9 5.4 4.7 0 2.7-2.2 4.4-5 4.4H8.6C5.9 19.6 3.8 18 3.8 15z"/><path d="M12.8 10.5c-.4-1.4-1.4-2.3-2.8-2.2"/><circle cx="7.4" cy="13.2" r=".5" fill="currentColor"/><path d="M3.9 14.6l-1.2.4" /><path d="M9 19.6v1.2M16 19.6v1.2"/></>),
  'Other': (<><path d="M12 20.4c-3 0-5.1-1.6-5.1-3.7 0-2.1 2.3-4.3 5.1-4.3s5.1 2.2 5.1 4.3c0 2.1-2.1 3.7-5.1 3.7z"/><ellipse cx="5.7" cy="10.7" rx="1.6" ry="2"/><ellipse cx="9.5" cy="6.6" rx="1.7" ry="2.2"/><ellipse cx="14.5" cy="6.6" rx="1.7" ry="2.2"/><ellipse cx="18.3" cy="10.7" rx="1.6" ry="2"/></>)
};

export const SPECIES = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Fish', 'Turtle', 'Hamster', 'Guinea Pig', 'Other'] as const;

export function SpeciesIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name] ?? PATHS.Other}
    </svg>
  );
}

/** One icon per service category: lucide for the common ones, two drawn here. */
export function ServiceIcon({ category, className }: { category: string; className?: string }) {
  const svg = (paths: ReactNode) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>{paths}</svg>
  );
  switch (category) {
    case 'Consultation': return <Stethoscope className={className} strokeWidth={1.6} aria-hidden />;
    case 'Preventive': return <Syringe className={className} strokeWidth={1.6} aria-hidden />;
    case 'Grooming': return <Scissors className={className} strokeWidth={1.6} aria-hidden />;
    case 'Diagnostics': return <Microscope className={className} strokeWidth={1.6} aria-hidden />;
    case 'Dental': return svg(<><path d="M7.6 4.6c-2.3 0-3.6 1.8-3.6 3.9 0 1.8.6 3.1 1.3 4.8.7 1.8.8 4.1 1.5 6 .4 1.1 1.6 1.1 2 0 .5-1.4.6-3.1 1.3-4 .5-.6 1-.6 1.5 0 .7.9.8 2.6 1.3 4 .4 1.1 1.6 1.1 2 0 .7-1.9.8-4.2 1.5-6 .7-1.7 1.3-3 1.3-4.8 0-2.1-1.3-3.9-3.6-3.9-1.3 0-2.2.5-3.3.5s-2-.5-3.3-.5z"/></>);
    case 'Surgery': return svg(<><path d="M9.4 4h5.2v5.4H20v5.2h-5.4V20H9.4v-5.4H4V9.4h5.4z"/></>);
    default: return <PawPrint className={className} strokeWidth={1.6} aria-hidden />;
  }
}
