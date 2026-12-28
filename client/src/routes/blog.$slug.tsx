import { createFileRoute, Link } from '@tanstack/react-router';
import { MotionConfig } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, PawPrint, Phone } from 'lucide-react';
import { AnnouncementBar, Header, FloatingActions, Footer } from '../components/Chrome';
import { ArticleBody, readingMinutes } from '../components/ArticleBody';
import { Reveal } from '../components/Sections';
import { siteQuery, useSite } from '../lib/site';
import { telHref } from '../lib/site-types';

export const Route = createFileRoute('/blog/$slug')({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: ({ loaderData, params }) => {
    const a = loaderData?.articles?.find(x => x.slug === params.slug);
    const title = a ? `${a.title} | PawCare Veterinary Clinic, Indore` : 'Pet care tips | PawCare Veterinary Clinic';
    const desc = a?.excerpt || 'Pet care tips from PawCare Veterinary Clinic, Indore.';
    return { meta: [{ title }, { name: 'description', content: desc }, { property: 'og:title', content: title }, { property: 'og:description', content: desc }, ...(a?.imageUrl ? [{ property: 'og:image', content: a.imageUrl }] : [])] };
  },
  component: ArticlePage,
});

function ArticlePage() {
  const { articles, settings: s } = useSite();
  const { slug } = Route.useParams();
  const a = articles.find(x => x.slug === slug);
  const more = articles.filter(x => x.slug !== slug).slice(0, 3);
  return (
    <MotionConfig reducedMotion="user">
      <AnnouncementBar />
      <Header home={false} />
      <main id="main">
        {!a ? (
          <section className="grid min-h-[50vh] place-items-center px-5 py-24 text-center">
            <div>
              <PawPrint className="mx-auto text-primary" size={34} />
              <h1 className="font-display mt-5 text-3xl text-forest-deep">We couldn't find that article</h1>
              <Link to="/" hash="tips" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-primary-foreground">See all care tips <ArrowRight size={16} /></Link>
            </div>
          </section>
        ) : (
          <article className="mx-auto max-w-3xl px-5 py-10 md:px-8 md:py-16">
            <Link to="/" hash="tips" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><ArrowLeft size={15} />All care tips</Link>
            <p className="eyebrow mt-8 flex items-center gap-3 text-primary/70"><span className="h-px w-8 bg-coral" />Pet care tips<span className="flex items-center gap-1.5 normal-case tracking-normal"><Clock size={13} />{readingMinutes(a.content)} min read</span></p>
            <h1 className="font-display mt-4 text-3xl leading-[1.12] text-forest-deep md:text-5xl">{a.title}</h1>
            {a.excerpt && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{a.excerpt}</p>}
            {a.imageUrl && <img src={a.imageUrl} alt="" fetchPriority="high" className="mt-8 aspect-[16/9] w-full rounded-[1.75rem] object-cover" />}
            <div className="mt-8"><ArticleBody text={a.content} /></div>
            <p className="mt-8 text-sm text-muted-foreground">This is general guidance. Every pet is different, so please check with your veterinarian about your own pet.</p>
            <div className="mt-10 rounded-[1.75rem] bg-mint/70 p-6 md:p-8">
              <p className="font-display text-xl text-forest-deep md:text-2xl">Questions about your pet's health?</p>
              <p className="mt-1 text-sm text-foreground/70">Book a visit and we will go through it together.</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link to="/" hash="contact" className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground transition hover:bg-forest-deep">Book an Appointment <ArrowUpRight size={17} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
                {s.phone && <a href={telHref(s.phone)} className="inline-flex items-center justify-center gap-2 rounded-full border border-forest-deep/25 px-6 py-3 font-medium text-forest-deep transition hover:bg-card"><Phone size={16} />Call the clinic</a>}
              </div>
            </div>
          </article>
        )}
        {a && more.length > 0 && (
          <section className="bg-card/60 py-14 md:py-20">
            <div className="mx-auto max-w-5xl px-5 md:px-8">
              <h2 className="font-display text-2xl text-forest-deep md:text-3xl">More care tips</h2>
              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {more.map((m, k) => (
                  <Reveal key={m.id} delay={k * 0.06} className="h-full">
                    <Link to="/blog/$slug" params={{ slug: m.slug }} className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card transition hover:-translate-y-1 hover:shadow-lg hover:shadow-coffee/10">
                      {m.imageUrl && <div className="aspect-[4/3] overflow-hidden"><img src={m.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>}
                      <div className="p-4"><h3 className="font-display text-base leading-snug text-forest-deep">{m.title}</h3><span className="mt-2 inline-flex items-center gap-1.5 text-sm text-primary">Read more <ArrowRight size={14} /></span></div>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer home={false} />
      <FloatingActions />
    </MotionConfig>
  );
}
