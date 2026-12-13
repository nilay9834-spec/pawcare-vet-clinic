import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Phone, MessageCircle, ArrowUpRight, Instagram, Facebook, MapPin, Clock, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSite } from '../lib/site';
import { LogoMark } from './Logo';
import { telHref, waHref, mapLink, mapEmbed } from '../lib/site-types';

export const NAV = [['Services', 'services'], ['Doctor', 'doctor'], ['Pricing', 'prices'], ['Gallery', 'gallery'], ['Reviews', 'reviews'], ['FAQ', 'faq'], ['Visit', 'contact']] as const;

export function Wordmark({ light }: { light?: boolean }) {
  const { settings: s } = useSite();
  const name = s.brandName || 'PawCare';
  // "PawCare" keeps its two-tone look: plain "Paw" and italic gold "care".
  const split = /care$/i.test(name) && name.length > 4;
  return (
    <a href="#top" className="flex min-w-0 items-center gap-3" aria-label={`${name} home`}>
      {s.logoUrl
        ? <img src={s.logoUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover shadow-sm" />
        : <LogoMark className="h-11 w-11 shrink-0" />}
      <span className="min-w-0 leading-none">
        <span className={cn('font-display block truncate text-xl', light ? 'text-background' : 'text-forest-deep')}>
          {split ? <>{name.slice(0, -4)}<i className="text-gold">{name.slice(-4)}</i></> : name}
        </span>
        <span className={cn('mt-1 block truncate text-[9px] uppercase tracking-[0.28em]', light ? 'text-background/60' : 'text-muted-foreground')}>{s.brandTagline}</span>
      </span>
    </a>
  );
}

function useActiveSection() {
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    NAV.forEach(([, id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
  }, []);
  return { active, scrolled };
}

export function Header() {
  const { settings: s } = useSite();
  const [open, setOpen] = useState(false);
  const { active, scrolled } = useActiveSection();
  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 transition-all duration-500', scrolled ? 'border-b border-border/70 bg-background/85 backdrop-blur-xl' : 'bg-transparent')}>
      <div className={cn('mx-auto flex max-w-7xl items-center justify-between px-5 transition-all md:px-8', scrolled ? 'h-16' : 'h-20')}>
        <Wordmark />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {NAV.map(([l, id]) => (
            <a key={id} href={`#${id}`} className={cn('relative py-1 text-sm transition-colors', active === id ? 'text-primary' : 'text-foreground/70 hover:text-foreground')}>
              {l}<span className={cn('absolute -bottom-0.5 left-0 h-px bg-gold transition-all duration-300', active === id ? 'w-full' : 'w-0')} />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {s.phone && <a href={telHref(s.phone)} aria-label="Call now" className="grid h-11 w-11 place-items-center rounded-full border border-border bg-card text-primary xl:hidden"><Phone size={18} /></a>}
          <a href="#contact" className="hidden rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-forest-deep sm:inline-flex">Book Appointment</a>
          <button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-full border border-border bg-card lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="mx-4 mb-4 rounded-3xl border border-border bg-card p-3 shadow-xl lg:hidden">
            {NAV.map(([l, id], k) => (
              <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3.5 hover:bg-secondary">
                <span className="font-display text-xl">{l}</span><span className="text-xs text-muted-foreground">0{k + 1}</span>
              </a>
            ))}
            <a href="#contact" onClick={() => setOpen(false)} className="mt-2 flex justify-center rounded-2xl bg-primary py-3.5 font-medium text-primary-foreground">Book Appointment</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function FloatingActions() {
  const { settings: s } = useSite();
  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col gap-3">
      <a href={waHref(s.whatsAppNumber)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105"><MessageCircle /></a>
      <a href={telHref(s.phone)} aria-label="Call the clinic" className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition hover:scale-105 md:hidden"><Phone /></a>
    </div>
  );
}

export function Footer() {
  const { settings: s } = useSite();
  return (
    <footer className="bg-forest-deep text-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-12 md:px-8 md:py-20">
        <div className="md:col-span-4">
          <Wordmark light />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-background/65">Compassionate, personal veterinary care for dogs, cats, birds and small pets in Vijay Nagar, Indore.</p>
          <div className="mt-6 flex gap-3">
            {([[Instagram, s.instagramUrl], [Facebook, s.facebookUrl], [MessageCircle, waHref(s.whatsAppNumber)]] as const).filter(([, h]) => h).map(([I, h], k) => {
              const Icon = I as typeof Instagram;
              return <a key={k} href={h as string} target="_blank" rel="noreferrer" aria-label="Social link" className="grid h-10 w-10 place-items-center rounded-full border border-background/20 transition hover:border-gold hover:text-gold"><Icon size={17} /></a>;
            })}
          </div>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow text-gold">Explore</p>
          <ul className="mt-5 space-y-3 text-sm text-background/75">{NAV.map(([l, id]) => <li key={id}><a href={`#${id}`} className="hover:text-background">{l}</a></li>)}</ul>
        </div>
        <div className="space-y-4 text-sm text-background/75 md:col-span-3">
          <p className="eyebrow text-gold">Contact</p>
          <a href={telHref(s.phone)} className="flex gap-3 hover:text-background"><Phone size={16} className="mt-0.5 shrink-0" />{s.phone}</a>
          <a href={`mailto:${s.email}`} className="flex gap-3 hover:text-background"><Mail size={16} className="mt-0.5 shrink-0" />{s.email}</a>
          <a href={mapLink(s.mapQuery)} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-background"><MapPin size={16} className="mt-0.5 shrink-0" />{s.address}</a>
        </div>
        <div className="md:col-span-3">
          <p className="eyebrow text-gold">Opening hours</p>
          <p className="mt-5 flex gap-3 text-sm text-background/75"><Clock size={16} className="mt-0.5 shrink-0" />{s.openingHours}</p>
          <a href="#contact" className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-medium text-forest-deep transition hover:bg-background">Book Appointment <ArrowUpRight size={16} /></a>
        </div>
      </div>
      <div className="border-t border-background/10">
        <p className="mx-auto max-w-7xl px-6 py-6 pb-24 text-xs text-background/50 md:px-8 md:pb-6">© {new Date().getFullYear()} PawCare Veterinary Clinic, Indore. All rights reserved.</p>
      </div>
    </footer>
  );
}
