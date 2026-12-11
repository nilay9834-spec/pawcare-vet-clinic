import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Star, ShieldCheck, Home, Pill, Receipt, Syringe, HeartHandshake, Phone, Stethoscope, Microscope, Scissors, BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STEPS } from '../lib/content';
import { useSite } from '../lib/site';
import { SERVICE_CATEGORIES, priceText, telHref } from '../lib/site-types';

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, intro, center }: { eyebrow: string; title: React.ReactNode; intro?: string; center?: boolean }) {
  return (
    <Reveal className={cn('max-w-2xl', center && 'mx-auto text-center')}>
      <p className={cn('eyebrow flex items-center gap-3 text-primary', center && 'justify-center')}><span className="h-px w-8 bg-gold" />{eyebrow}</p>
      <h2 className="font-display mt-5 text-4xl leading-[1.08] text-forest-deep md:text-6xl">{title}</h2>
      {intro && <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">{intro}</p>}
    </Reveal>
  );
}

export function Hero() {
  const { settings: s, services } = useSite();
  const featured = services.find(x => x.featured);
  return (
    <section id="top" className="relative overflow-hidden pt-24 md:pt-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 md:px-8 lg:grid-cols-12 lg:gap-12 lg:pb-24">
        <div className="lg:col-span-6">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="eyebrow flex items-center gap-3 text-primary"><span className="h-px w-8 bg-gold" />Veterinary clinic · Indore</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-6 text-[2.6rem] leading-[1.04] text-forest-deep sm:text-6xl xl:text-[5rem]">{s.heroHeadline}</motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.35 }} className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">{s.heroSubtext}</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5 }} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#contact" className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 font-medium text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-forest-deep">
              Book Appointment <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {s.phone && <a href={telHref(s.phone)} className="inline-flex items-center justify-center gap-2 rounded-full border border-forest-deep/20 px-7 py-4 font-medium text-forest-deep transition hover:border-forest-deep hover:bg-card"><Phone size={17} />Call Now</a>}
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-border pt-8 text-sm">
            {s.googleRating > 0 && <a href="#reviews" className="flex items-center gap-2"><span className="flex text-gold">{Array.from({ length: 5 }, (_, k) => <Star key={k} size={15} fill="currentColor" />)}</span><b>{s.googleRating}</b><span className="text-muted-foreground">Google rating</span></a>}
            {featured && <a href="#services" className="flex items-center gap-2 text-muted-foreground"><Stethoscope size={16} className="text-primary" />{featured.title} <b className="text-foreground">{priceText(featured)}</b></a>}
            <span className="flex items-center gap-2 text-muted-foreground"><Home size={16} className="text-primary" />Home visits</span>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }} className="relative lg:col-span-6">
          <div className="relative overflow-hidden rounded-[2rem] rounded-tr-[7rem] bg-secondary shadow-2xl shadow-forest-deep/20">
            {s.heroImage && <img src={s.heroImage} alt="Veterinary care at the clinic" fetchPriority="high" className="aspect-[4/5] w-full object-cover sm:aspect-[4/3] lg:aspect-[4/5]" />}
          </div>
          <div className="absolute -bottom-6 left-4 right-4 flex items-center gap-4 rounded-2xl border border-border bg-card/95 p-4 shadow-xl backdrop-blur sm:left-auto sm:right-[-1rem] sm:w-72 lg:-left-10 lg:right-auto">
            {s.doctorPhoto && <img src={s.doctorPhoto} alt="" className="h-14 w-14 rounded-full object-cover" />}
            <div><p className="font-display text-lg leading-tight text-forest-deep">{s.doctorName}</p><p className="text-xs text-muted-foreground">Lead veterinarian</p></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const FACILITIES = [
  { icon: Stethoscope, t: 'Consultation rooms' }, { icon: Microscope, t: 'In-house diagnostics' },
  { icon: Scissors, t: 'Grooming & spa' }, { icon: Pill, t: 'In-house pharmacy' },
];

export function Doctor() {
  const { settings: s } = useSite();
  const first = s.doctorName.split(' ').slice(0, 2).join(' ');
  return (
    <section id="doctor" className="bg-secondary/60 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 md:px-8 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="absolute -left-4 -top-4 h-full w-full rounded-[2rem] border border-gold/50" />
          {s.doctorPhoto && <img src={s.doctorPhoto} alt={s.doctorName} loading="lazy" className="relative aspect-[4/5] w-full rounded-[2rem] object-cover shadow-xl md:aspect-[4/3] lg:aspect-[4/5]" />}
        </Reveal>
        <div>
          <SectionHead eyebrow="Meet your veterinarian" title={s.doctorName} />
          <Reveal delay={0.1}>
            {s.doctorQualifications && <p className="mt-4 flex items-center gap-2 text-sm font-medium tracking-wide text-primary"><BadgeCheck size={16} />{s.doctorQualifications}</p>}
            {s.doctorBio && <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{s.doctorBio}</p>}
            <dl className="mt-8 grid grid-cols-2 gap-4">
              {s.doctorExperience && <div className="rounded-2xl border border-border bg-card p-4"><dt className="text-xs uppercase tracking-widest text-muted-foreground">Experience</dt><dd className="font-display mt-1 text-2xl text-forest-deep">{s.doctorExperience}</dd></div>}
              {s.doctorAvailability && <div className="rounded-2xl border border-border bg-card p-4"><dt className="text-xs uppercase tracking-widest text-muted-foreground">Available</dt><dd className="mt-1 text-sm">{s.doctorAvailability}</dd></div>}
            </dl>
            {s.doctorSpecialisation && <div className="mt-6 flex flex-wrap gap-2">{s.doctorSpecialisation.split(',').map(t => <span key={t} className="rounded-full border border-forest-deep/15 bg-card px-4 py-2 text-sm">{t.trim()}</span>)}</div>}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FACILITIES.map(f => <div key={f.t} className="flex flex-col items-center gap-2 rounded-2xl bg-card p-3 text-center text-xs"><f.icon size={20} className="text-primary" strokeWidth={1.5} />{f.t}</div>)}
            </div>
            <a href="#contact" className="mt-10 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 font-medium text-primary-foreground transition hover:bg-forest-deep">Book with {first} <ArrowUpRight size={18} /></a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const { services } = useSite();
  const cats = ['All', ...SERVICE_CATEGORIES.filter(c => services.some(s => s.category === c))];
  const [cat, setCat] = useState('All');
  const [i, setI] = useState(0);
  const list = cat === 'All' ? services : services.filter(s => s.category === cat);
  const featured = services.find(s => s.featured);
  const go = (d: number) => setI(v => (v + d + list.length) % list.length);
  const s = list[i % Math.max(list.length, 1)];
  return (
    <section id="services" className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead center eyebrow="Our services" title={<>Complete care, <em>under one roof.</em></>} intro="Choose a category, then swipe through our services. Every visit starts with a proper diagnosis." />
        {featured && (
          <Reveal className="mx-auto mt-10 flex max-w-3xl flex-col items-center justify-between gap-4 rounded-3xl bg-forest-deep p-6 text-background sm:flex-row md:px-8">
            <div><p className="eyebrow text-gold">Most booked</p><p className="font-display mt-1 text-2xl">{featured.title}</p><p className="mt-1 text-sm text-background/70">{featured.description}</p></div>
            <div className="shrink-0 text-center"><p className="font-display text-3xl text-gold">{priceText(featured)}</p><a href="#contact" className="mt-2 inline-block rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-forest-deep">Book now</a></div>
          </Reveal>
        )}
        <div role="tablist" className="no-scrollbar mx-auto mt-10 flex max-w-full gap-2 overflow-x-auto pb-2 sm:justify-center">
          {cats.map(c => <button key={c} role="tab" aria-selected={cat === c} onClick={() => { setCat(c); setI(0); }} className={cn('shrink-0 rounded-full border px-5 py-2.5 text-sm transition', cat === c ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary/40')}>{c}</button>)}
        </div>
        {s && (
          <div className="relative mx-auto mt-10 max-w-md">
            <div className="absolute inset-x-6 -bottom-3 top-3 rotate-3 rounded-[2rem] bg-card/70 shadow" aria-hidden />
            <div className="absolute inset-x-3 -bottom-1.5 top-1.5 -rotate-2 rounded-[2rem] bg-card/80 shadow" aria-hidden />
            <AnimatePresence mode="wait">
              <motion.article key={s.id} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.6} onDragEnd={(_, info) => { if (info.offset.x < -60) go(1); else if (info.offset.x > 60) go(-1); }}
                initial={{ opacity: 0, x: 40, rotate: 2 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -40, rotate: -2 }} transition={{ duration: 0.35 }}
                className="relative cursor-grab touch-pan-y rounded-[2rem] border border-border bg-card p-4 shadow-2xl shadow-forest-deep/10 active:cursor-grabbing">
                {s.imageUrl && <img src={s.imageUrl} alt={s.title} draggable={false} loading="lazy" className="aspect-[16/10] w-full rounded-3xl object-cover" />}
                <div className="p-3 pt-5 text-center">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">{s.category}</span>
                  <h3 className="font-display mt-1 text-2xl text-forest-deep">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                  <p className="font-display mt-4 text-3xl text-primary">{priceText(s)}</p>
                  <a href="#contact" className="mt-4 block rounded-full bg-secondary py-3 text-sm font-medium text-forest-deep transition hover:bg-primary hover:text-primary-foreground">Book this service</a>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        )}
        <div className="mt-8 flex items-center justify-center gap-6">
          <button aria-label="Previous service" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-border bg-card transition hover:bg-primary hover:text-primary-foreground"><ArrowLeft size={18} /></button>
          <span className="text-sm tabular-nums">{String((i % Math.max(list.length, 1)) + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</span>
          <button aria-label="Next service" onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full border border-border bg-card transition hover:bg-primary hover:text-primary-foreground"><ArrowRight size={18} /></button>
        </div>
      </div>
    </section>
  );
}

const WHY = [
  { icon: HeartHandshake, t: 'Personal attention', d: 'Unhurried consultations where every diagnosis is explained in plain words.' },
  { icon: Home, t: 'Home visits', d: 'Care at your doorstep anywhere within Indore city limits.' },
  { icon: Pill, t: 'In-house pharmacy', d: 'Prescribed medicines ready before you leave the clinic.' },
  { icon: Receipt, t: 'Transparent pricing', d: 'A published price list, so there are no surprises at the counter.' },
  { icon: Syringe, t: 'Digital vaccine card', d: "Your pet's vaccination record, always on your phone." },
  { icon: ShieldCheck, t: 'Sterile, safe procedures', d: 'Surgery and dental work in a dedicated, sterile theatre.' },
];

export function WhyUs() {
  const { gallery } = useSite();
  const side = gallery.find(g => g.category === 'Pets') ?? gallery[0];
  return (
    <section className="bg-forest-deep py-20 text-background md:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold"><span className="h-px w-8 bg-gold" />Why pet parents choose us</p>
            <h2 className="font-display mt-5 text-4xl leading-[1.08] md:text-6xl">Medicine with a <em className="text-gold">gentle hand.</em></h2>
          </Reveal>
          <Reveal delay={0.1}>{side && <img src={side.imageUrl} alt={side.title} loading="lazy" className="mt-10 hidden aspect-[4/5] w-full max-w-sm rounded-[2rem] object-cover lg:block" />}</Reveal>
        </div>
        <div className="grid gap-px overflow-hidden rounded-3xl bg-background/10 sm:grid-cols-2 lg:col-span-7 lg:self-center">
          {WHY.map((w, k) => (
            <Reveal key={w.t} delay={k * 0.04} className="bg-forest-deep p-7">
              <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 text-gold"><w.icon size={19} strokeWidth={1.5} /></span>
              <h3 className="font-display mt-5 text-xl">{w.t}</h3><p className="mt-2 text-sm text-background/65">{w.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead center eyebrow="How it works" title={<>Your pet's <em>care journey.</em></>} />
        <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-8">
          <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent md:block" />
          {STEPS.map((s, k) => (
            <Reveal key={s.n} delay={k * 0.12} className="relative text-center">
              <span className="font-display relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold/50 bg-background text-2xl italic text-primary">{s.n}</span>
              <h3 className="font-display mt-6 text-2xl text-forest-deep">{s.t}</h3>
              <p className="mx-auto mt-3 max-w-xs text-muted-foreground">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
