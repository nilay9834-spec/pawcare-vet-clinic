import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Plus, Star, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSite } from '../lib/site';
import { Link } from '@tanstack/react-router';
import { DEFAULT_SETTINGS, GALLERY_CATEGORIES } from '../lib/site-types';
import { Reveal, SectionHead } from './Sections';

export function OfferBanner() {
  const { settings: s, services, gallery } = useSite();
  // A copy saved by an older version of the site may not have these fields yet, so fall back to the defaults.
  const v = (k: keyof typeof DEFAULT_SETTINGS) => String(s[k] || DEFAULT_SETTINGS[k] || '');
  if (v('offerEnabled') === 'no') return null;
  const img = s.offerImage || services.find(x => x.category === 'Grooming')?.imageUrl || gallery[0]?.imageUrl;
  return (
    <section aria-label="Special offer" className="px-5 pt-4 md:px-8 md:pt-8">
      <Reveal className="mx-auto flex max-w-5xl flex-col items-center gap-6 overflow-hidden rounded-[2rem] bg-mint/70 p-6 sm:flex-row sm:gap-9 sm:p-8">
        {img && <img src={img} alt="" loading="lazy" decoding="async" className="h-36 w-36 shrink-0 rounded-full object-cover shadow-lg sm:h-44 sm:w-44" />}
        <div className="text-center sm:text-left">
          <span className="inline-block rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground">{v('offerBadge')}</span>
          <p className="font-display mt-3 text-4xl leading-none text-primary md:text-5xl">{v('offerHeadline')}</p>
          <p className="font-display mt-2 text-xl text-forest-deep md:text-2xl">{v('offerTitle')}</p>
          <p className="mt-1 text-sm text-muted-foreground">{v('offerSubtitle')}</p>
          <a href="#contact" className="group mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-[0.95rem] font-medium text-primary-foreground transition hover:bg-forest-deep">
            {v('offerButton')} <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </a>
        </div>
      </Reveal>
    </section>
  );
}

export function Articles() {
  const { articles } = useSite();
  if (!articles.length) return null;
  return (
    <section id="tips" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead eyebrow="Pet care tips & articles" title={<>Keep your pet <em className="text-coral">happy &amp; healthy.</em></>} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(0, 6).map((a, k) => (
            <Reveal key={a.id} delay={(k % 3) * 0.07} className="h-full">
              <Link to="/blog/$slug" params={{ slug: a.slug }} className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card transition duration-500 hover:-translate-y-1 hover:shadow-lg hover:shadow-coffee/10">
                {a.imageUrl && <div className="aspect-[4/3] overflow-hidden"><img src={a.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg leading-snug text-forest-deep">{a.title}</h3>
                  {a.excerpt && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{a.excerpt}</p>}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-primary">Read more <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Gallery() {
  const { gallery } = useSite();
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState<number | null>(null);
  const list = cat === 'All' ? gallery : gallery.filter(g => g.category === cat);
  const cats = ['All', ...GALLERY_CATEGORIES.filter(c => gallery.some(g => g.category === c))];
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') setOpen(o => (o! + 1) % list.length); if (e.key === 'ArrowLeft') setOpen(o => (o! - 1 + list.length) % list.length); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [open, list.length]);
  if (!gallery.length) return null;
  return (
    <section id="gallery" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHead center eyebrow="Gallery" title={<>Inside <em>our clinic.</em></>} />
        <div role="tablist" className="no-scrollbar mt-10 flex gap-2 overflow-x-auto pb-2 sm:justify-center">
          {cats.map(c => <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={cn('shrink-0 rounded-full border px-5 py-2.5 text-sm transition', cat === c ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary/40')}>{c}</button>)}
        </div>
        <motion.div layout className="mt-10 columns-2 gap-4 md:columns-3 [&>*]:mb-4">
          {list.map((g, k) => (
            <motion.button layout key={g.id} onClick={() => setOpen(k)} className="group relative block w-full overflow-hidden rounded-2xl" aria-label={`Open ${g.title}`}>
              <img src={g.imageUrl} alt={g.title} loading="lazy" className={cn('w-full object-cover transition duration-700 group-hover:scale-105', k % 3 === 0 ? 'aspect-[3/4]' : 'aspect-[4/3]')} />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-deep/80 to-transparent p-4 text-left text-sm text-background opacity-0 transition group-hover:opacity-100">{g.title}</span>
            </motion.button>
          ))}
        </motion.div>
      </div>
      <AnimatePresence>
        {open !== null && list[open] && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-deep/95 p-4" onClick={() => setOpen(null)} role="dialog" aria-modal="true">
            <button aria-label="Close" className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full bg-background/10 text-background"><X /></button>
            <button aria-label="Previous" onClick={e => { e.stopPropagation(); setOpen((open - 1 + list.length) % list.length); }} className="absolute left-3 grid h-12 w-12 place-items-center rounded-full bg-background/10 text-background"><ArrowLeft /></button>
            <motion.figure key={list[open].id} initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={e => e.stopPropagation()} className="max-w-4xl">
              <img src={list[open].imageUrl} alt={list[open].title} className="max-h-[80vh] rounded-2xl object-contain" />
              <figcaption className="mt-3 text-center text-background/80">{list[open].title} · {list[open].category}</figcaption>
            </motion.figure>
            <button aria-label="Next" onClick={e => { e.stopPropagation(); setOpen((open + 1) % list.length); }} className="absolute right-3 grid h-12 w-12 place-items-center rounded-full bg-background/10 text-background"><ArrowRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const GLogo = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5" aria-label="Google"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
);

export function Reviews() {
  const { reviews, settings: s } = useSite();
  const track = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => track.current?.scrollBy({ left: d * (track.current.clientWidth * 0.8), behavior: 'smooth' });
  if (!reviews.length) return null;
  return (
    <section id="reviews" className="overflow-hidden bg-secondary/60 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHead eyebrow="Google reviews" title={<>Kind words from <em>pet parents.</em></>} />
          <Reveal className="flex items-center gap-6">
            {s.googleRating > 0 && <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-3">
              <GLogo /><span className="font-display text-3xl text-forest-deep">{s.googleRating}</span>
              <span className="text-sm leading-tight text-muted-foreground"><span className="flex text-coral">{Array.from({ length: 5 }, (_, k) => <Star key={k} size={13} fill="currentColor" />)}</span>{s.googleReviewCount} reviews</span>
            </div>}
            <div className="hidden gap-2 md:flex">
              <button aria-label="Previous reviews" onClick={() => scroll(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-border bg-card transition hover:bg-primary hover:text-primary-foreground"><ArrowLeft size={18} /></button>
              <button aria-label="Next reviews" onClick={() => scroll(1)} className="grid h-12 w-12 place-items-center rounded-full border border-border bg-card transition hover:bg-primary hover:text-primary-foreground"><ArrowRight size={18} /></button>
            </div>
          </Reveal>
        </div>
      </div>
      <div ref={track} className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {reviews.map(r => (
          <figure key={r.id} className="flex w-[85%] shrink-0 snap-start flex-col rounded-[1.75rem] border border-border bg-card p-7 sm:w-[24rem]">
            <div className="flex items-center justify-between"><span className="flex text-coral">{Array.from({ length: r.rating }, (_, j) => <Star key={j} size={16} fill="currentColor" />)}</span><GLogo /></div>
            <blockquote className="font-display mt-6 flex-1 text-xl leading-snug text-forest-deep">“{r.text}”</blockquote>
            <figcaption className="mt-8 flex items-center gap-3 border-t border-border pt-5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-secondary font-medium text-primary">{r.name[0]}</span>
              <div><p className="font-medium">{r.name}</p><p className="text-sm text-muted-foreground">{r.when}</p></div>
            </figcaption>
          </figure>
        ))}
      </div>
      {s.googleReviewsUrl && <div className="mt-10 text-center"><a href={s.googleReviewsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border-b border-forest-deep pb-1 text-sm font-medium">Read all reviews on Google <ArrowRight size={16} /></a></div>}
    </section>
  );
}

export function Faq() {
  const { faqs } = useSite();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5"><SectionHead eyebrow="FAQ" title={<>Questions, <em>answered.</em></>} intro="Can't find what you're looking for? Call or WhatsApp us and our team will help." /></div>
        <div className="lg:col-span-7">
          {faqs.map((f, k) => (
            <div key={f.id} className="border-b border-forest-deep/15">
              <button aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)} className="flex w-full items-center justify-between gap-6 py-6 text-left">
                <span className="font-display text-xl text-forest-deep md:text-2xl">{f.q}</span>
                <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full border border-forest-deep/20 transition duration-300', open === k && 'rotate-45 bg-primary text-primary-foreground')}><Plus size={16} /></span>
              </button>
              <AnimatePresence initial={false}>
                {open === k && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                    <p className="max-w-xl pb-6 leading-relaxed text-muted-foreground">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
