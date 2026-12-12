import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Trash2, UploadCloud, Loader2, Eye, EyeOff, ImagePlus, Link2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { prepareImage, uploadError } from '../../components/admin/prepareImage';
import { useUpload } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { Input } from '@/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select';
import { adminListGallery, saveGalleryImage, deleteGalleryImage } from '@/lib/api';
import { GALLERY_CATEGORIES } from '../../lib/site-types';
import { ConfirmDelete } from '../../components/admin/CrudTable';
import { PageTitle } from '../../components/admin/Shell';

const q = queryOptions({ queryKey: ['gallery', 'admin'], queryFn: () => adminListGallery() });
export const Route = createFileRoute('/admin/gallery')({ loader: ({ context }) => context.queryClient.ensureQueryData(q), component: GalleryAdmin });
type G = Awaited<ReturnType<typeof adminListGallery>>[number];
const INV = [['gallery'], ['site']];

function GalleryAdmin() {
  const { data } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const { upload } = useUpload();
  const [cat, setCat] = useState<string>('Clinic');
  const [busy, setBusy] = useState(0);
  const [drag, setDrag] = useState(false);
  const onFiles = async (files: FileList | null) => {
    const list = Array.from(files ?? []).filter(f => f.type.startsWith('image/'));
    if (!list.length) return;
    setBusy(list.length);
    let ok = 0;
    for (const [k, f] of list.entries()) {
      try {
        const { url } = await upload(await prepareImage(f));
        await saveGalleryImage({ data: { title: f.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '), category: cat, imageUrl: url, published: true, sortOrder: data.length + k } });
        ok++;
      } catch (err) { console.error(err); toast.error(`${f.name}: ${uploadError(err)}`); }
      setBusy(b => b - 1);
    }
    INV.forEach(k => qc.invalidateQueries({ queryKey: k }));
    if (ok) toast.success(`${ok} image${ok > 1 ? 's' : ''} added to the website gallery`);
  };
  return (
    <>
      <PageTitle title="Image Gallery" sub="Upload, categorise, hide or remove photos. Changes appear on the website instantly." />
      <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); onFiles(e.dataTransfer.files); }}
        className={cn('flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed bg-card p-8 text-center transition', drag ? 'border-primary bg-secondary' : 'border-border')}>
        {busy ? <Loader2 className="animate-spin text-primary" size={32} /> : <UploadCloud className="text-primary" size={32} />}
        <p className="font-medium">{busy ? `Uploading ${busy} image${busy > 1 ? 's' : ''}…` : 'Drag photos here, or use the button below'}</p>
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">Category
          <Select value={cat} onValueChange={setCat}><SelectTrigger className="w-36"><SelectValue /></SelectTrigger><SelectContent>{GALLERY_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        </div>
        <label className={cn('inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow transition hover:opacity-90', busy && 'pointer-events-none opacity-60')}>
          <ImagePlus size={18} />Upload images
          <input type="file" accept="image/*" multiple className="hidden" disabled={!!busy} onChange={e => { onFiles(e.target.files); e.target.value = ''; }} />
        </label>
        <LinkAdd cat={cat} count={data.length} />
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{data.map(g => <Tile key={g.id} g={g} />)}</div>
      {!data.length && <p className="mt-10 text-center text-muted-foreground">No images yet.</p>}
    </>
  );
}

function LinkAdd({ cat, count }: { cat: string; count: number }) {
  const qc = useQueryClient();
  const [url, setUrl] = useState('');
  const add = useMutation({
    mutationFn: () => saveGalleryImage({ data: { title: `${cat} photo`, category: cat, imageUrl: url.trim(), published: true, sortOrder: count } }),
    onSuccess: () => { setUrl(''); INV.forEach(k => qc.invalidateQueries({ queryKey: k })); toast.success('Image added'); },
    onError: e => toast.error(e.message),
  });
  return (
    <form onSubmit={e => { e.preventDefault(); if (url.trim()) add.mutate(); }} className="flex w-full max-w-md gap-2">
      <Input placeholder="…or paste an image link (https://…)" value={url} onChange={e => setUrl(e.target.value)} />
      <Button type="submit" variant="outline" disabled={!url.trim() || add.isPending}><Link2 className="mr-1 h-4 w-4" />Add</Button>
    </form>
  );
}

function Tile({ g }: { g: G }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(g.title);
  const [del, setDel] = useState(false);
  const inv = () => INV.forEach(k => qc.invalidateQueries({ queryKey: k }));
  const save = useMutation({ mutationFn: (p: Partial<G>) => saveGalleryImage({ data: { ...g, ...p } }), onSuccess: () => { inv(); toast.success('Saved'); }, onError: e => toast.error(e.message) });
  const remove = useMutation({ mutationFn: () => deleteGalleryImage({ data: { id: g.id } }), onSuccess: () => { inv(); toast.success('Image removed'); }, onError: e => toast.error(e.message) });
  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card', !g.published && 'opacity-60')}>
      <img src={g.imageUrl} alt={g.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      <div className="space-y-2 p-3">
        <Input value={title} onChange={e => setTitle(e.target.value)} onBlur={() => title !== g.title && title.trim() && save.mutate({ title })} aria-label="Title" />
        <div className="flex items-center gap-1">
          <Select value={g.category} onValueChange={v => save.mutate({ category: v })}><SelectTrigger className="h-9 flex-1"><SelectValue /></SelectTrigger><SelectContent>{GALLERY_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
          <button onClick={() => save.mutate({ published: !g.published })} aria-label={g.published ? 'Hide from website' : 'Show on website'} className="grid h-9 w-9 place-items-center rounded-md hover:bg-muted">{g.published ? <Eye size={16} /> : <EyeOff size={16} />}</button>
          <button onClick={() => setDel(true)} aria-label="Delete" className="grid h-9 w-9 place-items-center rounded-md hover:bg-muted"><Trash2 size={16} className="text-destructive" /></button>
        </div>
      </div>
      <ConfirmDelete open={del} onOpenChange={setDel} what="image" onConfirm={() => remove.mutate()} />
    </div>
  );
}
