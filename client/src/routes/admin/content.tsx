import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Textarea } from '@/ui/textarea';
import { Label } from '@/ui/label';
import { Switch } from '@/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs';
import { siteQuery } from '../../lib/site';
import type { SiteSettings } from '../../lib/site-types';
import { saveSiteSettings, adminListArticles, saveArticle, deleteArticle, adminListFaqs, saveFaq, deleteFaq, adminListTestimonials, saveTestimonial, deleteTestimonial } from '@/lib/api';
import { CrudTable, ImageInput } from '../../components/admin/CrudTable';
import { PageTitle } from '../../components/admin/Shell';

const faqQ = queryOptions({ queryKey: ['faqs', 'admin'], queryFn: () => adminListFaqs() });
const artQ = queryOptions({ queryKey: ['articles', 'admin'], queryFn: () => adminListArticles() });
const tQ = queryOptions({ queryKey: ['testimonials', 'admin'], queryFn: () => adminListTestimonials() });

export const Route = createFileRoute('/admin/content')({
  loader: ({ context }) => Promise.all([context.queryClient.fetchQuery({ ...siteQuery, staleTime: 0 }), context.queryClient.ensureQueryData(faqQ), context.queryClient.ensureQueryData(tQ), context.queryClient.ensureQueryData(artQ)]),
  component: Content,
});

type K = keyof SiteSettings;
const GROUPS: { title: string; fields: [K, string, 'text' | 'textarea' | 'image' | 'number' | 'toggle'][] }[] = [
  { title: 'Logo & brand name', fields: [['brandName', 'Brand name (wordmark next to the logo)', 'text'], ['brandTagline', 'Small line under the name', 'text'], ['logoUrl', 'Logo image (square works best)', 'image']] },
  { title: 'Special offer banner (shown below the care journey)', fields: [['offerEnabled', 'Show the offer banner', 'toggle'], ['offerBadge', 'Small label', 'text'], ['offerHeadline', 'Big headline, e.g. 50% OFF', 'text'], ['offerTitle', 'Offer title, e.g. Pet Grooming Service', 'text'], ['offerSubtitle', 'Line under the title', 'text'], ['offerButton', 'Button text', 'text'], ['offerImage', 'Offer photo (leave empty to use the grooming service photo)', 'image']] },
  { title: 'Homepage hero', fields: [['heroHeadline', 'Headline', 'text'], ['heroSubtext', 'Supporting text', 'textarea'], ['heroImage', 'Hero photo', 'image']] },
  { title: 'Doctor profile', fields: [['doctorName', 'Name', 'text'], ['doctorQualifications', 'Qualifications', 'text'], ['doctorExperience', 'Experience', 'text'], ['doctorSpecialisation', 'Specialisations (comma separated)', 'text'], ['doctorAvailability', 'Availability', 'text'], ['doctorBio', 'Biography', 'textarea'], ['doctorPhoto', 'Photo', 'image']] },
  { title: 'Contact & hours', fields: [['phone', 'Phone', 'text'], ['whatsAppNumber', 'WhatsApp number (with country code, e.g. 919826012345)', 'text'], ['email', 'Email', 'text'], ['address', 'Address', 'textarea'], ['openingHours', 'Opening hours', 'text'], ['mapQuery', 'Google Maps search (clinic name + area)', 'text']] },
  { title: 'Google reviews & social', fields: [['googleRating', 'Google rating', 'number'], ['googleReviewCount', 'Number of Google reviews', 'number'], ['googleReviewsUrl', 'Link to Google reviews', 'text'], ['instagramUrl', 'Instagram link', 'text'], ['facebookUrl', 'Facebook link', 'text']] },
];

function SettingsForm() {
  const { data } = useSuspenseQuery(siteQuery);
  const qc = useQueryClient();
  const [v, setV] = useState<SiteSettings>(data.settings);
  const m = useMutation({
    mutationFn: () => saveSiteSettings({ data: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x ?? ''])) as Record<string, string | number> }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['site'] }); toast.success('Website updated'); },
    onError: e => toast.error(e.message),
  });
  return (
    <div className="space-y-6">
      {GROUPS.map(g => (
        <section key={g.title} className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-display mb-4 text-xl">{g.title}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {g.fields.map(([k, label, t]) => (
              <div key={k} className={t === 'textarea' || t === 'image' ? 'space-y-1.5 md:col-span-2' : 'space-y-1.5'}>
                <Label>{label}</Label>
                {t === 'toggle' ? <div className="pt-1"><Switch checked={String(v[k] ?? 'yes') !== 'no'} onCheckedChange={c => setV({ ...v, [k]: c ? 'yes' : 'no' })} /></div>
                  : t === 'textarea' ? <Textarea rows={3} value={String(v[k] ?? '')} onChange={e => setV({ ...v, [k]: e.target.value })} />
                  : t === 'image' ? <ImageInput value={String(v[k] ?? '')} onChange={url => setV({ ...v, [k]: url })} />
                  : <Input type={t === 'number' ? 'number' : 'text'} step="0.1" value={String(v[k] ?? '')} onChange={e => setV({ ...v, [k]: t === 'number' ? Number(e.target.value) : e.target.value })} />}
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="sticky bottom-4 flex justify-end"><Button size="lg" onClick={() => m.mutate()} disabled={m.isPending} className="shadow-xl">{m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Publish changes</Button></div>
    </div>
  );
}

function Content() {
  const { data: faqs } = useSuspenseQuery(faqQ);
  const { data: reviews } = useSuspenseQuery(tQ);
  const { data: articles } = useSuspenseQuery(artQ);
  return (
    <>
      <PageTitle title="Website Content" sub="Edit everything visitors see. Changes go live as soon as you save." />
      <Tabs defaultValue="site">
        <TabsList className="mb-4"><TabsTrigger value="site">Homepage & contact</TabsTrigger><TabsTrigger value="faq">FAQs</TabsTrigger><TabsTrigger value="reviews">Testimonials</TabsTrigger><TabsTrigger value="articles">Articles</TabsTrigger></TabsList>
        <TabsContent value="site"><SettingsForm /></TabsContent>
        <TabsContent value="faq">
          <CrudTable noun="FAQ" rows={faqs} searchKeys={['question', 'answer']} invalidate={[['faqs'], ['site']]} empty={{ published: true, sortOrder: faqs.length }}
            fields={[{ key: 'question', label: 'Question', type: 'text', required: true }, { key: 'answer', label: 'Answer', type: 'textarea', required: true }, { key: 'published', label: 'Published', type: 'checkbox' }, { key: 'sortOrder', label: 'Order', type: 'number' }]}
            onSave={v => saveFaq({ data: { ...v, sortOrder: v.sortOrder ?? undefined, published: Boolean(v.published) } })} onDelete={id => deleteFaq({ data: { id } })} />
        </TabsContent>
        <TabsContent value="articles">
          <p className="mb-3 text-sm text-muted-foreground">Care tips shown on the homepage. In the text, start a line with ## for a heading and with - for a bullet. Leave a blank line between paragraphs.</p>
          <CrudTable noun="Article" rows={articles} searchKeys={['title', 'excerpt']} invalidate={[['articles'], ['site']]} empty={{ published: true, sortOrder: articles.length }}
            fields={[{ key: 'title', label: 'Title', type: 'text', required: true }, { key: 'excerpt', label: 'Short summary (shown on the card)', type: 'textarea' }, { key: 'content', label: 'Article text', type: 'textarea', required: true, hideInTable: true }, { key: 'imageUrl', label: 'Photo', type: 'image', hideInTable: true }, { key: 'published', label: 'Published', type: 'checkbox' }, { key: 'sortOrder', label: 'Order', type: 'number' }]}
            onSave={v => saveArticle({ data: { ...v, sortOrder: v.sortOrder ?? undefined, published: Boolean(v.published) } })} onDelete={id => deleteArticle({ data: { id } })} />
        </TabsContent>
        <TabsContent value="reviews">
          <p className="mb-3 text-sm text-muted-foreground">Copy genuine reviews from your Google Business profile here.</p>
          <CrudTable noun="Testimonial" rows={reviews} searchKeys={['reviewerName', 'review']} invalidate={[['testimonials'], ['site']]} empty={{ rating: 5, published: true }}
            fields={[{ key: 'reviewerName', label: 'Name', type: 'text', required: true }, { key: 'review', label: 'Review', type: 'textarea', required: true }, { key: 'rating', label: 'Stars', type: 'select', options: ['5', '4', '3', '2', '1'], render: r => '★'.repeat(r.rating) }, { key: 'reviewDateLabel', label: 'When (e.g. 2 months ago)', type: 'text' }, { key: 'published', label: 'Published', type: 'checkbox' }]}
            onSave={v => saveTestimonial({ data: { ...v, rating: Number(v.rating) || 5, published: Boolean(v.published) } })} onDelete={id => deleteTestimonial({ data: { id } })} />
        </TabsContent>
      </Tabs>
    </>
  );
}
