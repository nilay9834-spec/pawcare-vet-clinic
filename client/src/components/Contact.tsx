import { Clock, MapPin, Phone, MessageCircle, Navigation } from 'lucide-react';
import { BookingForm } from './BookingForm';
import { useSite } from '../lib/site';
import { telHref, waHref, mapLink, mapEmbed } from '../lib/site-types';
import { Reveal, SectionHead } from './Sections';

export function Booking() {
  const { settings: s } = useSite();
  return (
    <section id="contact" className="py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead eyebrow="Book an appointment" title={<>Let's take care of <em>them together.</em></>} intro="Tell us a little about your pet and pick a time that suits you. Our team will confirm your visit." />
          <Reveal delay={0.1} className="mt-10 space-y-3">
            <a href={telHref(s.phone)} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary"><Phone size={18} className="text-primary" /><span><span className="block text-xs text-muted-foreground">Prefer to call?</span>{s.phone}</span></a>
            <a href={waHref(s.whatsAppNumber)} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary"><MessageCircle size={18} className="text-primary" /><span><span className="block text-xs text-muted-foreground">Message us on</span>WhatsApp</span></a>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="rounded-[2.5rem] border border-border bg-card p-5 shadow-2xl shadow-forest-deep/10 sm:p-8 md:p-10 lg:col-span-8"><BookingForm /></Reveal>
      </div>
    </section>
  );
}

export function Location() {
  const { settings: s } = useSite();
  return (
    <section id="visit" className="pb-20 md:pb-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="grid overflow-hidden rounded-[2rem] bg-forest-deep text-background lg:grid-cols-5">
          <div className="p-8 md:p-12 lg:col-span-2">
            <p className="eyebrow flex items-center gap-3 text-coral"><span className="h-px w-8 bg-coral" />Visit the clinic</p>
            <h2 className="font-display mt-5 text-4xl md:text-5xl">Sudama Nagar, <em className="text-coral">Indore.</em></h2>
            <ul className="mt-8 space-y-5 text-background/80">
              <li className="flex gap-4"><MapPin size={18} className="mt-1 shrink-0 text-coral" />{s.address}</li>
              <li className="flex gap-4"><Clock size={18} className="mt-1 shrink-0 text-coral" />{s.openingHours}</li>
              <li className="flex gap-4"><Phone size={18} className="mt-1 shrink-0 text-coral" /><a href={telHref(s.phone)} className="hover:text-background">{s.phone}</a></li>
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={mapLink(s.mapQuery)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-coral px-6 py-3.5 font-medium text-forest-deep transition hover:bg-background"><Navigation size={16} />Get Directions</a>
              <a href={waHref(s.whatsAppNumber)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-background/25 px-6 py-3.5 transition hover:border-background"><MessageCircle size={16} />WhatsApp</a>
            </div>
          </div>
          <iframe title="Map to the clinic" src={mapEmbed(s.mapQuery)} loading="lazy" className="h-80 w-full border-0 grayscale-[35%] lg:col-span-3 lg:h-full lg:min-h-[28rem]" />
        </Reveal>
      </div>
    </section>
  );
}
