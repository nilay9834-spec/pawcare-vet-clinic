import { useEffect, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, Phone, MessageCircle, ArrowUpRight, Instagram, Facebook, MapPin, Clock, Mail, PawPrint } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSite } from '../lib/site';
import { LogoMark } from './Logo';
import { telHref, waHref, mapLink } from '../lib/site-types';
import { slugify } from '../lib/slug';

export const NAV = [['Home', 'top'], ['About Us', 'about'], ['Our Services', 'services'], ['Our Veterinarians', 'doctor'], ['Gallery', 'gallery'], ['Contact', 'contact']] as const;

/** A link to a section of the home page: a plain anchor on the home page, a router link from other pages. */
export function SectionLink({ id, home, className, onClick, children }: { id: string; home?: boolean; className?: string; onClick?: () => void; children: ReactNode }) {
  if (home) return <a href={`#${id}`} className={className} onClick={onClick}>{children}</a>;
  return <Link to="/" hash={id === 'top' ? undefined : id} className={className} onClick={onClick}>{children}</Link>;
}

export function AnnouncementBar() {
  return (
    <div className="bg-forest-deep text-background">
      <p className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 px-4 py-2.5 text-center text-[10px] font-medium uppercase tracking-[0.22em] sm:text-[11px]">
        <PawPrint size={13} className="shrink-0 text-coral" aria-hidden />
        Compassionate veterinary care for your best friend
        <PawPrint size={13} className="hidden shrink-0 text-coral sm:block" aria-hidden />
      </p>
    </div>
  );
}

export function Wordmark({ light, home }: { light?: boolean; home?: boolean }) {
  const { settings: s } = useSite();
  const name = s.brandName || 'PawCare';
  // "PawCare" keeps its two-tone look: plain "Paw" and italic coral "care".
  const split = /care$/i.test(name) && name.length > 4;
  const inner = (
    <>
      {s.logoUrl
        ? <img src={s.logoUrl} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover shadow-sm" />
        : <LogoMark className="h-11 w-11 shrink-0" />}
      <span className="min-w-0 leading-none">
        <span className={cn('font-display block truncate text-xl', light ? 'text-background' : 'text-forest-deep')}>
          {split ? <>{name.slice(0, -4)}<i className="text-coral">{name.slice(-4)}</i></> : name}
        </span>
        <span className={cn('mt-1 block truncate text-[9px] uppercase tracking-[0.28em]', light ? 'text-background/60' : 'text-muted-foreground')}>{s.brandTagline}</span>
      </span>
    </>
  );
  const cls = 'flex min-w-0 items-center gap-3';
  return home
    ? <a href="#top" className={cls} aria-label={`${name} home`}>{inner}</a>
    : <Link to="/" className={cls} aria-label={`${name} home`}>{inner}</Link>;
}

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState('top');
  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    NAV.forEach(([, id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [enabled]);
  return active;
}

export function Header({ home = true }: { home?: boolean }) {
  const { settings: s } = useSite();
  const [open, setOpen] = useState(false);
  const active = useActiveSection(home);
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Wordmark home={home} />
        <nav className="hidden items-center gap-7 xl:flex" aria-label="Main">
          {NAV.map(([l, id]) => (
            <SectionLink key={id} id={id} home={home} className={cn('relative whitespace-nowrap py-1 text-sm transition-colors', home && active === id ? 'text-primary' : 'text-foreground/70 hover:text-foreground')}>
              {l}<span className={cn('absolute -bottom-0.5 left-0 h-px bg-coral transition-all duration-300', home && active === id ? 'w-full' : 'w-0')} />
            </SectionLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {s.phone && <a href={telHref(s.phone)} aria-label="Call now" className="grid h-11 w-11 place-items-center rounded-full border border-border bg-card text-primary xl:hidden"><Phone size={18} /></a>}
          <SectionLink id="contact" home={home} className="hidden rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-forest-deep sm:inline-flex">Book an Appointment</SectionLink>
          <button aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-full border border-border bg-card xl:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="mx-4 mb-4 rounded-3xl border border-border bg-card p-3 shadow-xl xl:hidden" aria-label="Mobile">
            {NAV.map(([l, id], k) => (
              <SectionLink key={id} id={id} home={home} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3.5 hover:bg-secondary">
                <span className="font-display text-xl">{l}</span><span className="text-xs text-muted-foreground">0{k + 1}</span>
              </SectionLink>
            ))}
            <SectionLink id="contact" home={home} onClick={() => setOpen(false)} className="mt-2 flex justify-center rounded-2xl bg-primary py-3.5 font-medium text-primary-foreground">Book an Appointment</SectionLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export function FloatingActions() {
  const { settings: s } = useSite();
  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-3">
      <a href={waHref(s.whatsAppNumber)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl transition hover:scale-105"><MessageCircle size={26} /></a>
      <a href={telHref(s.phone)} aria-label="Call the clinic" className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-xl transition hover:scale-105 md:hidden"><Phone size={24} /></a>
    </div>
  );
}

export function Footer({ home = true }: { home?: boolean }) {
  const { settings: s, services } = useSite();
  return (
    <footer className="bg-forest-deep text-background">
      <div className="mx-auto max-w-7xl px-6 pt-16 md:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-primary px-7 py-9 md:flex-row md:items-center md:px-12">
          <div>
            <p className="eyebrow text-coral">Ready when you are</p>
            <p className="font-display mt-2 text-3xl leading-tight md:text-4xl">More happy days, <em className="text-coral">together.</em></p>
          </div>
          <SectionLink id="contact" home={home} className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-coral px-7 py-4 font-medium text-forest-deep transition hover:bg-background">
            Book an Appointment <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </SectionLink>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-12 md:px-8">
        <div className="md:col-span-4">
          <Wordmark light home={home} />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-background/65">Compassionate, personal veterinary care for dogs, cats, birds and small pets in Indore.</p>
          <div className="mt-6 flex gap-3">
            {([[Instagram, s.instagramUrl, 'Instagram'], [Facebook, s.facebookUrl, 'Facebook'], [MessageCircle, waHref(s.whatsAppNumber), 'WhatsApp']] as const).filter(([, h]) => h).map(([I, h, label]) => {
              const Icon = I as typeof Instagram;
              return <a key={label} href={h as string} target="_blank" rel="noreferrer" aria-label={label} className="grid h-10 w-10 place-items-center rounded-full border border-background/20 transition hover:border-coral hover:text-coral"><Icon size={17} /></a>;
            })}
          </div>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow text-coral">Explore</p>
          <ul className="mt-5 space-y-3 text-sm text-background/75">{NAV.map(([l, id]) => <li key={id}><SectionLink id={id} home={home} className="hover:text-background">{l}</SectionLink></li>)}</ul>
        </div>
        <div className="md:col-span-2">
          <p className="eyebrow text-coral">Services</p>
          <ul className="mt-5 space-y-3 text-sm text-background/75">
            {services.slice(0, 6).map(sv => <li key={sv.id}><Link to="/services/$slug" params={{ slug: slugify(sv.title) }} className="hover:text-background">{sv.title}</Link></li>)}
          </ul>
        </div>
        <div className="space-y-4 text-sm text-background/75 md:col-span-4">
          <p className="eyebrow text-coral">Visit and contact</p>
          {s.phone && <a href={telHref(s.phone)} className="flex gap-3 hover:text-background"><Phone size={16} className="mt-0.5 shrink-0" />{s.phone}</a>}
          {s.email && <a href={`mailto:${s.email}`} className="flex gap-3 hover:text-background"><Mail size={16} className="mt-0.5 shrink-0" />{s.email}</a>}
          {s.address && <a href={mapLink(s.mapQuery)} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-background"><MapPin size={16} className="mt-0.5 shrink-0" />{s.address}</a>}
          {s.openingHours && <p className="flex gap-3"><Clock size={16} className="mt-0.5 shrink-0" />{s.openingHours}</p>}
        </div>
      </div>
      <div className="border-t border-background/10">
        <p className="mx-auto max-w-7xl px-6 py-6 pb-24 text-xs text-background/50 md:px-8 md:pb-6">© {new Date().getFullYear()} {s.brandName || 'PawCare'} Veterinary Clinic, Indore. All rights reserved.</p>
      </div>
    </footer>
  );
}
