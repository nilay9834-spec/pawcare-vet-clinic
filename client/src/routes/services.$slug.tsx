import { createFileRoute, Link } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, PawPrint, Phone, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AnnouncementBar, Header, FloatingActions, Footer } from '../components/Chrome';
import { Reveal, SectionHead } from '../components/Sections';
import { siteQuery, useSite } from '../lib/site';
import { priceText, telHref } from '../lib/site-types';
import { ServiceIcon } from '../lib/icons';
import { slugify } from '../lib/slug';
import { DEFAULT_INFO, SERVICE_INFO } from '../lib/serviceContent';

export const Route = createFileRoute('/services/$slug')({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData, params }) => {
    const svc = loaderData?.services.find(x => slugify(x.title) === params.slug);
    const title = svc ? `${svc.title} in Indore | PawCare Veterinary Clinic` : 'Service | PawCare Veterinary Clinic';
    const desc = svc ? `${svc.title} at PawCare Veterinary Clinic, Indore. ${svc.description}`.slice(0, 160) : 'Veterinary services in Indore.';
    return { meta: [{ title }, { name: 'description', content: desc }, { property: 'og:title', content: title }, { property: 'og:description', content: desc }, ...(svc?.imageUrl ? [{ property: 'og:image', content: svc.imageUrl }] : [])] };
  },
  component: ServicePage,
});

const TONES = ['bg-mint/70', 'bg-peach/80', 'bg-sage'];

function ServicePage() {
  const { services } = useSite();
  const { slug } = Route.useParams();
  const svc = services.find(x => slugify(x.title) === slug);

  return (
    <MotionConfig reducedMotion="user">
      <AnnouncementBar />
      <Header home={false} />
      <main id="main">
        {!svc ? (
          <section className="grid min-h-[50vh] place-items-center px-5 py-24 text-center">
            <div>
              <PawPrint className="mx-auto text-primary" size={34} />
              <h1 className="font-display mt-5 text-4xl text-forest-deep">We couldn't find that service</h1>
              <Link to="/" hash="services" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-primary-foreground">See all services <ArrowRight size={16} /></Link>
            </div>
          </section>
        ) : <Detail svc={svc} />}
      </main>
      <Footer home={false} />
      <FloatingActions />
    </MotionConfig>
  );
}

function Detail({ svc }: { svc: ReturnType<typeof useSite>['services'][number] }) {
  const { services, settings: s } = useSite();
  const info = SERVICE_INFO[svc.category] ?? DEFAULT_INFO;
  const related = [...services.filter(x => x.id !== svc.id)].sort((a, b) => Number(b.category === svc.category) - Number(a.category === svc.category)).slice(0, 3);
  const image = svc.imageUrl || s.heroImage;
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 -top-24 h-[26rem] w-[26rem] rounded-full bg-mint/50 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 md:px-8 lg:grid-cols-12 lg:pb-28 lg:pt-16">
          <div className="lg:col-span-6">
            <nav aria-label="Breadcrumb" className="eyebrow flex flex-wrap items-center gap-2 text-primary/70">
              <Link to="/" className="hover:text-primary">Home</Link><span>/</span>
              <Link to="/" hash="services" className="hover:text-primary">Services</Link><span>/</span><span className="text-primary">{svc.category}</span>
            </nav>
            <h1 className="font-display mt-5 text-4xl leading-[1.08] text-forest-deep sm:text-5xl xl:text-6xl">{svc.title}</h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-foreground/70 md:text-lg">{svc.description}</p>
            <p className="mt-6 inline-flex items-baseline gap-2 rounded-full bg-peach px-5 py-2"><span className="text-xs uppercase tracking-widest text-forest-deep/70">Price</span><span className="font-display text-2xl text-forest-deep">{priceText(svc)}</span></p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/" hash="contact" className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 font-medium text-primary-foreground shadow-lg shadow-primary/20 transition hover:bg-forest-deep">
                Book an Appointment <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              {s.phone && <a href={telHref(s.phone)} className="inline-flex items-center justify-center gap-2 rounded-full border border-forest-deep/25 px-7 py-4 font-medium text-forest-deep transition hover:bg-card"><Phone size={17} />Call the clinic</a>}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl lg:col-span-6 lg:max-w-none">
            <div className="absolute -right-3 -top-3 h-full w-full rounded-[44%_56%_52%_48%/48%_44%_56%_52%] bg-mint sm:-right-5 sm:-top-5" aria-hidden />
            <div className="relative overflow-hidden rounded-[46%_54%_50%_50%/54%_46%_54%_46%] bg-secondary shadow-2xl shadow-forest-deep/20">
              {image ? <img src={image} alt={`${svc.title} at PawCare Veterinary Clinic, Indore`} fetchPriority="high" className="aspect-[4/5] w-full object-cover sm:aspect-square" />
                : <div className="grid aspect-square w-full place-items-center text-primary/50"><ServiceIcon category={svc.category} className="h-24 w-24" /></div>}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-5 text-center md:px-8">
          <Reveal><p className="font-display text-xl leading-snug text-forest-deep md:text-2xl">{info.intro}</p></Reveal>
        </div>
        <div className="mx-auto mt-14 grid max-w-7xl gap-5 px-5 md:grid-cols-3 md:px-8">
          {info.benefits.map((b, k) => (
            <Reveal key={b.t} delay={k * 0.08} className={cn('rounded-[1.75rem] p-8', TONES[k % TONES.length])}>
              <span className="grid h-12 w-12 place-items-center rounded-full bg-card text-primary"><Check size={20} strokeWidth={1.8} /></span>
              <h3 className="font-display mt-6 text-2xl text-forest-deep">{b.t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground/70">{b.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-coffee py-16 text-background md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="max-w-2xl">
            <p className="eyebrow flex items-center gap-3 text-peach"><span className="h-px w-8 bg-coral" />What to expect</p>
            <h2 className="font-display mt-4 text-3xl leading-[1.12] md:text-4xl">Your visit, <em className="text-coral">step by step.</em></h2>
          </Reveal>
          <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {info.expect.map((e, k) => (
              <Reveal key={e.t} delay={k * 0.08}>
                <span className="font-display text-5xl italic text-coral">0{k + 1}</span>
                <h3 className="font-display mt-3 text-xl">{e.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-background/65">{e.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <SectionHead center eyebrow="Good to know" title={<>Questions, <em className="text-coral">answered.</em></>} />
          <div className="mt-12 space-y-3">
            {info.faqs.map(f => (
              <details key={f.q} className="group rounded-2xl border border-border bg-card px-6 py-5 open:shadow-md">
                <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg text-forest-deep [&::-webkit-details-marker]:hidden">
                  {f.q}<Plus size={18} className="shrink-0 transition group-open:rotate-45" />
                </summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-card/60 py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <SectionHead eyebrow="Related services" title={<>You may also <em className="text-coral">need.</em></>} />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {related.map((r, k) => (
                <Reveal key={r.id} delay={k * 0.08} className="h-full">
                  <Link to="/services/$slug" params={{ slug: slugify(r.title) }} className={cn('group flex h-full flex-col rounded-[1.75rem] p-7 transition duration-500 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-forest-deep/10', TONES[k % TONES.length])}>
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-card text-primary"><ServiceIcon category={r.category} className="h-5 w-5" /></span>
                    <h3 className="font-display mt-6 text-2xl text-forest-deep">{r.title}</h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm text-foreground/70">{r.description}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-forest-deep">Learn more <ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
