import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2, Star, Check, Loader2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Switch } from '@/ui/switch';
import { adminListServices, saveService, deleteService } from '@/lib/api';
import { SERVICE_CATEGORIES, priceText } from '../../lib/site-types';
import { RecordDialog, ConfirmDelete, type FieldDef } from '../../components/admin/CrudTable';
import { PageTitle } from '../../components/admin/Shell';

const q = queryOptions({ queryKey: ['services', 'admin'], queryFn: () => adminListServices() });
export const Route = createFileRoute('/admin/services')({ loader: ({ context }) => context.queryClient.ensureQueryData(q), component: ServicesAdmin });
type S = Awaited<ReturnType<typeof adminListServices>>[number];

const fields: FieldDef<S>[] = [
  { key: 'title', label: 'Service name', type: 'text', required: true },
  { key: 'category', label: 'Category (tab on website)', type: 'select', options: SERVICE_CATEGORIES, required: true },
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'price', label: 'Price (₹)', type: 'number', required: true },
  { key: 'priceLabel', label: 'Price label (optional, e.g. "₹400 – ₹500" or "from ₹6,000")', type: 'text' },
  { key: 'imageUrl', label: 'Photo', type: 'image' },
  { key: 'featured', label: 'Highlight as "Most booked"', type: 'checkbox' },
  { key: 'published', label: 'Show on website', type: 'checkbox' },
  { key: 'sortOrder', label: 'Display order', type: 'number' },
];
const INV = [['services'], ['site']];

function useSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: S) => saveService({ data: { ...s, price: Number(s.price) || 0 } }),
    onSuccess: () => { INV.forEach(k => qc.invalidateQueries({ queryKey: k })); toast.success('Saved — live on the website'); },
    onError: e => toast.error(e.message),
  });
}

function ServicesAdmin() {
  const { data } = useSuspenseQuery(q);
  const [edit, setEdit] = useState<Partial<S> | null>(null);
  return (
    <>
      <PageTitle title="Services & Pricing" sub="Change a price and press ✓ — the website updates instantly.">
        <Button onClick={() => setEdit({ category: 'Consultation', price: 0, published: true, featured: false, sortOrder: data.length })}><Plus className="mr-1 h-4 w-4" />Add service</Button>
      </PageTitle>
      {SERVICE_CATEGORIES.map(cat => {
        const list = data.filter(s => s.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} className="mb-8">
            <h2 className="eyebrow mb-3 text-primary">{cat}</h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map(s => <Card key={s.id} s={s} onEdit={() => setEdit(s)} />)}</div>
          </section>
        );
      })}
      {edit && <RecordDialog open onOpenChange={o => !o && setEdit(null)} title={edit.id ? 'Edit service' : 'Add service'} fields={fields} initial={edit} invalidate={INV}
        onSave={v => saveService({ data: { ...v, price: Number(v.price) || 0, sortOrder: v.sortOrder ?? undefined } })} />}
    </>
  );
}

function Card({ s, onEdit }: { s: S; onEdit: () => void }) {
  const qc = useQueryClient();
  const save = useSave();
  const [price, setPrice] = useState(String(s.price));
  const [label, setLabel] = useState(s.priceLabel);
  const [del, setDel] = useState(false);
  const dirty = price !== String(s.price) || label !== s.priceLabel;
  const remove = useMutation({ mutationFn: () => deleteService({ data: { id: s.id } }), onSuccess: () => { INV.forEach(k => qc.invalidateQueries({ queryKey: k })); toast.success('Service deleted'); }, onError: e => toast.error(e.message) });
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {s.imageUrl && <img src={s.imageUrl} alt="" className="aspect-[16/7] w-full object-cover" />}
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div><p className="font-medium">{s.title} {s.featured && <Star size={13} className="inline text-coral" fill="currentColor" />}</p><p className="text-sm text-muted-foreground">Shows as <b className="text-foreground">{priceText({ price: Number(price) || 0, priceLabel: label })}</b></p></div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">Live<Switch checked={s.published} disabled={save.isPending} onCheckedChange={v => save.mutate({ ...s, published: v })} /></label>
        </div>
        <div className="flex gap-2">
          <div className="relative w-28"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span><Input aria-label="Price" type="number" className="pl-7" value={price} onChange={e => setPrice(e.target.value)} /></div>
          <Input aria-label="Price label" placeholder="Label e.g. ₹400 – ₹500" value={label} onChange={e => setLabel(e.target.value)} />
          <Button size="icon" disabled={!dirty || save.isPending} onClick={() => save.mutate({ ...s, price: Number(price) || 0, priceLabel: label })} aria-label="Save price">{save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}</Button>
        </div>
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={onEdit}><Pencil className="mr-1 h-3.5 w-3.5" />Edit details & photo</Button>
          <Button size="sm" variant="ghost" onClick={() => setDel(true)} aria-label="Delete"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
        </div>
      </div>
      <ConfirmDelete open={del} onOpenChange={setDel} what="service" onConfirm={() => remove.mutate()} />
    </div>
  );
}
