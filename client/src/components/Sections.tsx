import { motion } from 'framer-motion';
import { Link } from '@tanstack/react-router';
import { ArrowRight, ArrowUpRight, BadgeCheck, HeartHandshake, PawPrint, Phone, Pill, Receipt, Scissors, Stethoscope, Microscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STEPS } from '../lib/content';
import { useSite } from '../lib/site';
import { priceText, telHref } from '../lib/site-types';
import { ServiceIcon } from '../lib/icons';
import { slugify } from '../lib/slug';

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
      <p className={cn('eyebrow flex items-center gap-3 text-primary', center && 'justify-center')}><span className="h-px w-8 bg-coral" />{eyebrow}</p>
      <h2 className="font-display mt-4 text-3xl leading-[1.12] text-forest-deep md:text-[2.6rem]">{title}</h2>
      {intro && <p className="mt-4 text-[0.95rem] leading-relaxed text-muted-foreground md:text-base">{intro}</p>}
    </Reveal>
  );
}

/** Splits a headline so its last word can be shown in coral italics. */
function splitHeadline(text: string) {
  const m = text.trim().match(/^(.*\s)?(\S+?)([.!?]*)$/);
  return m ? { lead: m[1] ?? '', accent: m[2], tail: m[3] ?? '' } : { lead: '', accent: text, tail: '' };
}

export function Hero() {
  const { settings: s } = useSite();
  const { lead, accent, tail } = splitHeadline(s.heroHeadline);
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-32 -top-24 h-[28rem] w-[28rem] rounded-full bg-mint/50 blur-3xl" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-14 pt-8 md:px-8 lg:grid-cols-12 lg:gap-8 lg:pb-20 lg:pt-12">
        <div className="lg:col-span-6">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="eyebrow flex items-center gap-3 text-primary"><span className="h-px w-8 bg-coral" />Veterinary clinic · Indore</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-5 text-[2.3rem] leading-[1.06] text-forest-deep sm:text-6xl xl:text-[4.3rem]">
            {lead}<em className="text-coral">{accent}</em>{tail}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.35 }} className="mt-5 max-w-md text-base leading-relaxed text-foreground/70 md:text-lg">{s.heroSubtext}</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5 }} className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href="#contact" className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[0.95rem] font-medium text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-forest-deep">
              Book an Appointment <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            <a href="#services" className="inline-flex items-center justify-center gap-2 rounded-full border border-forest-deep/25 px-6 py-3.5 text-[0.95rem] font-medium text-forest-deep transition hover:border-forest-deep hover:bg-card">
              Explore Our Services
            </a>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-xl lg:col-span-6 lg:max-w-none">
          <div className="absolute -right-3 -top-3 h-full w-full rounded-[44%_56%_52%_48%/48%_44%_56%_52%] bg-mint sm:-right-5 sm:-top-5" aria-hidden />
          <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-peach sm:h-32 sm:w-32" aria-hidden />
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} className="relative">
            <div className="overflow-hidden rounded-[46%_54%_50%_50%/54%_46%_54%_46%] bg-secondary shadow-2xl shadow-forest-deep/20">
              {s.heroImage
                ? <img src={s.heroImage} alt="A happy pet at PawCare Veterinary Clinic, Indore" fetchPriority="high" className="aspect-[4/5] w-full object-cover sm:aspect-square" />
                : <div className="grid aspect-[4/5] w-full place-items-center text-primary/40 sm:aspect-square"><PawPrint size={96} strokeWidth={1.2} /></div>}
            </div>
          </motion.div>
          <div className="absolute -left-2 bottom-8 sm:-left-8 sm:bottom-14" aria-hidden>
            <div className="relative grid h-28 w-28 place-items-center rounded-full bg-primary shadow-xl sm:h-32 sm:w-32">
              <svg viewBox="0 0 120 120" className="absolute inset-0 animate-spin motion-reduce:animate-none" style={{ animationDuration: '28s' }}>
                <defs><path id="pcBadge" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
                <text fill="#F8F5EC" fontSize="10.5" letterSpacing="3.1" fontFamily="Inter, sans-serif" fontWeight="500"><textPath href="#pcBadge">COMPASSIONATE CARE · INDORE · COMPASSIONATE CARE ·</textPath></text>
              </svg>
              <PawPrint size={30} className="text-coral" strokeWidth={1.8} />
            </div>
          </div>
          {s.doctorName && (
            <div className="absolute -bottom-6 right-2 flex items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 pr-5 shadow-xl backdrop-blur sm:right-0">
              {s.doctorPhoto && <img src={s.doctorPhoto} alt="" className="h-12 w-12 rounded-full object-cover" />}
              <div><p className="font-display text-base leading-tight text-forest-deep">{s.doctorName}</p><p className="text-xs text-muted-foreground">Lead veterinarian</p></div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

type TrustItem = { k: string; v: string; href?: string };

export function Trust() {
  const { settings: s } = useSite();
  const items = [
    s.googleRating > 0 ? { k: `${s.googleRating} / 5`, v: s.googleReviewCount ? `${s.googleReviewCount} Google reviews` : 'Google rating', href: s.googleReviewsUrl || '#reviews' } : null,
    s.doctorExperience ? { k: s.doctorExperience, v: 'Veterinary experience' } : null,
    s.doctorQualifications ? { k: s.doctorQualifications.split(/[·,]/)[0].trim(), v: 'Lead veterinarian' } : null,
    { k: 'Clear prices', v: 'Shown on every service', href: '#services' },
    { k: 'Home visits', v: 'Within Indore city limits' },
    { k: 'Book online', v: 'Request a slot in a minute', href: '#contact' },
  ].filter((x): x is TrustItem => x !== null).slice(0, 4);
  return (
    <section aria-label="Why families trust us" className="relative z-10 -mt-4 px-5 md:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-sm lg:grid-cols-4">
        {items.map((it, k) => {
          const body = (
            <>
              <p className="font-display text-lg leading-tight text-forest-deep md:text-2xl">{it.k}</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground md:text-xs">{it.v}</p>
            </>
          );
          const cls = cn('block px-4 py-5 text-center transition hover:bg-secondary/60', k % 2 === 1 && 'border-l border-border', k > 1 && 'border-t border-border lg:border-t-0', k > 0 && 'lg:border-l');
          return it.href ? <a key={it.k} href={it.href} className={cls}>{body}</a> : <div key={it.k} className={cls}>{body}</div>;
        })}
      </div>
    </section>
  );
}

const PILLARS = [
  { icon: HeartHandshake, t: 'Gentle handling', d: 'Calm, unhurried visits so your pet feels safe.' },
  { icon: Stethoscope, t: 'Thorough care', d: 'Every diagnosis explained in plain words.' },
  { icon: Receipt, t: 'Clear pricing', d: 'Prices shown on every service, so no surprises.' },
];

export function About() {
  return (
    <section id="about" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead center eyebrow="Our philosophy" title={<>Care should <em className="text-primary">feel as good</em> as it does.</>}
          intro="We believe every pet deserves thoughtful attention, gentle treatment and compassionate care. Our approach puts your pet's comfort and well-being first." />
        <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
          {PILLARS.map((p, k) => (
            <Reveal key={p.t} delay={0.08 + k * 0.08} className="rounded-3xl bg-sage p-5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-card text-primary"><p.icon size={20} strokeWidth={1.6} /></span>
              <h3 className="font-display mt-4 text-lg text-forest-deep">{p.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">{p.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const TONES = ['bg-mint/70', 'bg-peach/80', 'bg-sage', 'bg-mint/45', 'bg-peach/55', 'bg-sage/80'];

export function Services() {
  const { services } = useSite();
  return (
    <section id="services" className="bg-card/60 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead center eyebrow="Our services" title={<>Complete care, <em className="text-coral">under one roof.</em></>} intro="From a first check-up to surgery, every service shows its price up front. Tap a card to see what to expect." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((sv, k) => (
            <Reveal key={sv.id} delay={(k % 3) * 0.06} className="h-full">
              <Link to="/services/$slug" params={{ slug: slugify(sv.title) }} className={cn('group relative flex h-full min-h-[14.5rem] overflow-hidden rounded-[1.5rem] transition duration-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-coffee/15', TONES[k % TONES.length])}>
                <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-card text-primary shadow-sm"><ServiceIcon category={sv.category} className="h-5 w-5" /></span>
                    {sv.featured && <span className="rounded-full bg-coral px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-forest-deep">Most booked</span>}
                  </span>
                  <h3 className="font-display mt-4 text-xl leading-snug text-forest-deep">{sv.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-foreground/70">{sv.description}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <span className="font-display text-lg text-primary">{priceText(sv)}</span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><ArrowRight size={16} /></span>
                  </div>
                </div>
                {sv.imageUrl && (
                  <div className="relative w-[38%] shrink-0 sm:w-[40%]">
                    <img src={sv.imageUrl} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full rounded-l-[2rem] object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                )}
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const WHY = [
  { eyebrow: 'Individual attention', title: <>Time for <em className="text-coral">every pet.</em></>, body: 'Appointments are unhurried, so we can listen properly, examine carefully and explain everything in words that make sense.', points: ['Unhurried one-to-one consultations', 'Every diagnosis explained in plain words'], cat: 'Team' },
  { eyebrow: 'Care that comes to you', title: <>Close to home, <em className="text-coral">close to you.</em></>, body: 'For pets who dislike the clinic, or owners who find travel hard, we come to you. Prescribed medicines are ready before you leave.', points: ['Home visits within Indore city limits', 'In-house pharmacy for prescribed medicines'], cat: 'Pets' },
  { eyebrow: 'Honest, safe care', title: <>No surprises, <em className="text-coral">just care.</em></>, body: 'Every service shows its price on this website, and procedures are carried out in a sterile, dedicated space with clear aftercare.', points: ['A price on every service', 'Sterile, safe procedures'], cat: 'Clinic' },
];

export function WhyUs() {
  const { gallery } = useSite();
  return (
    <section className="overflow-hidden bg-coffee py-16 text-background md:py-24">
      <div className="mx-auto max-w-7xl space-y-16 px-5 md:space-y-24 md:px-8">
        {WHY.map((w, k) => {
          const img = gallery.find(g => g.category === w.cat)?.imageUrl ?? gallery[k % Math.max(gallery.length, 1)]?.imageUrl;
          return (
            <div key={w.eyebrow} className={cn('grid items-center gap-10 lg:gap-20', img && 'lg:grid-cols-2')}>
              {img && (
                <Reveal className={cn('relative', k % 2 === 1 && 'lg:order-2')}>
                  <div className={cn('absolute -bottom-4 h-full w-full rounded-[2rem] bg-coffee-soft', k % 2 === 1 ? '-left-4' : '-right-4')} aria-hidden />
                  <img src={img} alt={w.eyebrow} loading="lazy" className={cn('relative aspect-[5/4] w-full object-cover', k % 2 === 1 ? 'rounded-[2rem] rounded-tl-[7rem]' : 'rounded-[2rem] rounded-tr-[7rem]')} />
                </Reveal>
              )}
              <Reveal delay={0.1}>
                <p className="eyebrow flex items-center gap-3 text-peach"><span className="font-display text-base normal-case tracking-normal italic text-coral">0{k + 1}</span><span className="h-px w-8 bg-coral" />{w.eyebrow}</p>
                <h2 className="font-display mt-4 text-3xl leading-[1.12] md:text-4xl">{w.title}</h2>
                <p className="mt-4 max-w-lg text-[0.95rem] leading-relaxed text-background/75">{w.body}</p>
                <ul className="mt-7 space-y-3">
                  {w.points.map(pt => <li key={pt} className="flex items-center gap-3 text-sm text-background/85"><BadgeCheck size={18} className="shrink-0 text-coral" />{pt}</li>)}
                </ul>
              </Reveal>
            </div>
          );
        })}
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
    <section id="doctor" className="bg-peach/40 py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 md:px-8 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -left-4 -top-4 h-full w-full rounded-[2rem] rounded-tl-[8rem] border border-coral/60" aria-hidden />
          {s.doctorPhoto
            ? <img src={s.doctorPhoto} alt={s.doctorName} loading="lazy" className="relative aspect-[4/5] w-full rounded-[2rem] rounded-tl-[8rem] object-cover shadow-xl" />
            : <div className="relative aspect-[4/5] w-full rounded-[2rem] rounded-tl-[8rem] bg-mint" />}
        </Reveal>
        <div>
          <SectionHead eyebrow="Our veterinarians" title={s.doctorName} />
          <Reveal delay={0.1}>
            {s.doctorQualifications && <p className="mt-4 flex items-center gap-2 text-sm font-medium tracking-wide text-primary"><BadgeCheck size={16} />{s.doctorQualifications}</p>}
            {s.doctorBio && <p className="mt-5 text-base leading-relaxed text-foreground/70 md:text-[1.05rem]">{s.doctorBio}</p>}
            <dl className="mt-8 grid grid-cols-2 gap-4">
              {s.doctorExperience && <div className="rounded-2xl bg-card p-4"><dt className="text-xs uppercase tracking-widest text-muted-foreground">Experience</dt><dd className="font-display mt-1 text-xl text-forest-deep">{s.doctorExperience}</dd></div>}
              {s.doctorAvailability && <div className="rounded-2xl bg-card p-4"><dt className="text-xs uppercase tracking-widest text-muted-foreground">Available</dt><dd className="font-display mt-1 text-xl text-forest-deep">{s.doctorAvailability}</dd></div>}
            </dl>
            {s.doctorSpecialisation && <div className="mt-6 flex flex-wrap gap-2">{s.doctorSpecialisation.split(',').map(t => <span key={t} className="rounded-full border border-forest-deep/15 bg-card px-4 py-1.5 text-sm">{t.trim()}</span>)}</div>}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FACILITIES.map(f => <div key={f.t} className="flex flex-col items-center gap-2 rounded-2xl bg-card p-3 text-center text-xs"><f.icon size={20} className="text-primary" strokeWidth={1.5} />{f.t}</div>)}
            </div>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href="#contact" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[0.95rem] font-medium text-primary-foreground transition hover:bg-forest-deep">Book with {first} <ArrowUpRight size={18} /></a>
              {s.phone && <a href={telHref(s.phone)} className="inline-flex items-center justify-center gap-2 rounded-full border border-forest-deep/25 px-6 py-3.5 text-[0.95rem] font-medium text-forest-deep transition hover:bg-card"><Phone size={17} />Call the clinic</a>}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead center eyebrow="Our approach" title={<>Your pet's <em className="text-coral">care journey.</em></>} />
        <div className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          <div className="absolute left-[16%] right-[16%] top-9 hidden h-px border-t border-dashed border-coral/70 md:block" aria-hidden />
          {STEPS.map((s, k) => (
            <Reveal key={s.n} delay={k * 0.12} className="relative text-center">
              <span className="font-display relative mx-auto grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full bg-mint text-3xl italic text-forest-deep">{s.n}</span>
              <h3 className="font-display mt-5 text-xl text-forest-deep">{s.t}</h3>
              <p className="mx-auto mt-2 max-w-xs text-[0.95rem] text-foreground/70">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

