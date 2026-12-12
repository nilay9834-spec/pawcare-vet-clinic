import { useMemo, useState, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowUpDown, Pencil, Plus, Search, Trash2, Loader2, ImagePlus } from 'lucide-react';
import { useUpload } from '@/lib/upload';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Textarea } from '@/ui/textarea';
import { Switch } from '@/ui/switch';
import { Label } from '@/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table';
import { prepareImage, uploadError } from './prepareImage';

export type FieldDef<T> = {
  key: keyof T & string; label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'image' | 'date' | 'email';
  options?: readonly { value: string; label: string }[] | readonly string[]; required?: boolean; hideInTable?: boolean; render?: (row: T) => ReactNode;
};

export function ImageInput({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const { upload } = useUpload();
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        {value ? <img src={value} alt="" className="h-16 w-24 rounded-lg object-cover" /> : <div className="grid h-16 w-24 place-items-center rounded-lg bg-muted text-muted-foreground"><ImagePlus size={18} /></div>}
        <label className="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
          {busy ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin" />Uploading…</span> : value ? 'Replace image' : 'Upload image'}
          <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={async e => {
            const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
            setBusy(true);
            try { onChange((await upload(await prepareImage(f))).url); toast.success('Image uploaded — remember to save'); }
            catch (err) { console.error(err); toast.error(uploadError(err)); }
            finally { setBusy(false); }
          }} />
        </label>
        {value && <button type="button" onClick={() => onChange('')} className="text-sm text-destructive">Remove</button>}
      </div>
      <Input placeholder="…or paste an image link (https://…)" value={value.startsWith('http') ? value : ''} onChange={e => onChange(e.target.value.trim())} />
    </div>
  );
}

function FieldInput<T>({ f, value, set }: { f: FieldDef<T>; value: unknown; set: (v: unknown) => void }) {
  const opts = (f.options ?? []).map(o => (typeof o === 'string' ? { value: o, label: o } : o));
  switch (f.type) {
    case 'textarea': return <Textarea rows={4} value={String(value ?? '')} onChange={e => set(e.target.value)} />;
    case 'number': return <Input type="number" value={value === null || value === undefined ? '' : String(value)} onChange={e => set(e.target.value === '' ? null : Number(e.target.value))} />;
    case 'checkbox': return <div><Switch checked={Boolean(value)} onCheckedChange={set} /></div>;
    case 'image': return <ImageInput value={String(value ?? '')} onChange={set} />;
    case 'date': return <Input type="date" value={String(value ?? '').slice(0, 10)} onChange={e => set(e.target.value)} />;
    case 'select': return (
      <Select value={String(value ?? '') || undefined} onValueChange={set}>
        <SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger>
        <SelectContent>{opts.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
      </Select>
    );
    default: return <Input type={f.type === 'email' ? 'email' : 'text'} value={String(value ?? '')} onChange={e => set(e.target.value)} />;
  }
}

export function RecordDialog<T extends { id?: string }>({ open, onOpenChange, title, fields, initial, onSave, invalidate }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; fields: FieldDef<T>[]; initial: Partial<T>; onSave: (v: T) => Promise<unknown>; invalidate: readonly unknown[][];
}) {
  const qc = useQueryClient();
  const [v, setV] = useState<Partial<T>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const m = useMutation({
    mutationFn: (x: T) => onSave(x),
    onSuccess: async () => { await Promise.all(invalidate.map(k => qc.invalidateQueries({ queryKey: k }))); toast.success('Saved'); onOpenChange(false); },
    onError: e => toast.error(e.message),
  });
  const submit = () => {
    const errs: Record<string, string> = {};
    for (const f of fields) if (f.required && (v[f.key] === undefined || v[f.key] === null || v[f.key] === '')) errs[f.key] = `${f.label} is required`;
    setErrors(errs);
    if (!Object.keys(errs).length) m.mutate(v as T);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          {fields.map(f => (
            <div key={f.key} className="space-y-1.5">
              <Label>{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
              <FieldInput f={f} value={v[f.key]} set={x => setV(p => ({ ...p, [f.key]: x }))} />
              {errors[f.key] && <p className="text-xs text-destructive">{errors[f.key]}</p>}
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit} disabled={m.isPending}>{m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmDelete({ open, onOpenChange, onConfirm, what }: { open: boolean; onOpenChange: (o: boolean) => void; onConfirm: () => void; what: string }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>Delete {what}?</AlertDialogTitle><AlertDialogDescription>This can't be undone.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function CrudTable<T extends { id: string }>({ title, noun, rows, fields, empty, onSave, onDelete, invalidate, searchKeys, actions, onRowClick }: {
  title?: string; noun: string; rows: T[]; fields: FieldDef<T>[]; empty: Partial<T>; onSave: (v: T) => Promise<unknown>; onDelete?: (id: string) => Promise<unknown>;
  invalidate: readonly unknown[][]; searchKeys: (keyof T)[]; actions?: (row: T) => ReactNode; onRowClick?: (row: T) => void;
}) {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Partial<T> | null>(null);
  const [deleting, setDeleting] = useState<T | null>(null);
  const del = useMutation({
    mutationFn: (id: string) => onDelete!(id),
    onSuccess: () => { invalidate.forEach(k => qc.invalidateQueries({ queryKey: k })); toast.success(`${noun} deleted`); },
    onError: e => toast.error(e.message),
  });
  const shown = useMemo(() => {
    const s = q.toLowerCase();
    let r = rows.filter(x => !s || searchKeys.some(k => String(x[k] ?? '').toLowerCase().includes(s)));
    if (sort) r = [...r].sort((a, b) => String((a as Record<string, unknown>)[sort.key] ?? '').localeCompare(String((b as Record<string, unknown>)[sort.key] ?? ''), undefined, { numeric: true }) * sort.dir);
    return r;
  }, [rows, q, sort, searchKeys]);
  const PAGE = 20; const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const cols = fields.filter(f => !f.hideInTable);
  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        {title && <h2 className="font-display text-xl">{title}</h2>}
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search…" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} /></div>
          <Button onClick={() => setEditing({ ...empty })}><Plus className="mr-1 h-4 w-4" />Add</Button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow>
            {cols.map(c => <TableHead key={c.key}><button className="flex items-center gap-1" onClick={() => setSort(s => ({ key: c.key, dir: s?.key === c.key && s.dir === 1 ? -1 : 1 }))}>{c.label}<ArrowUpDown size={12} /></button></TableHead>)}
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {shown.slice(page * PAGE, page * PAGE + PAGE).map(r => (
              <TableRow key={r.id} className={onRowClick ? 'cursor-pointer' : ''} onClick={() => onRowClick?.(r)}>
                {cols.map(c => <TableCell key={c.key} className="max-w-xs truncate">{c.render ? c.render(r) : c.type === 'checkbox' ? (r[c.key] ? 'Yes' : 'No') : c.type === 'image' ? (r[c.key] ? <img src={String(r[c.key])} alt="" className="h-10 w-14 rounded object-cover" /> : '—') : String(r[c.key] ?? '')}</TableCell>)}
                <TableCell className="whitespace-nowrap text-right" onClick={e => e.stopPropagation()}>
                  {actions?.(r)}
                  <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => setEditing(r)}><Pencil className="h-4 w-4" /></Button>
                  {onDelete && <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => setDeleting(r)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                </TableCell>
              </TableRow>
            ))}
            {!shown.length && <TableRow><TableCell colSpan={cols.length + 1} className="py-10 text-center text-muted-foreground">No {noun.toLowerCase()}s found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      {pages > 1 && <div className="flex items-center justify-end gap-2 border-t border-border p-3 text-sm">
        <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button><span>{page + 1} / {pages}</span>
        <Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
      </div>}
      {editing && <RecordDialog open onOpenChange={o => !o && setEditing(null)} title={`${editing.id ? 'Edit' : 'Add'} ${noun.toLowerCase()}`} fields={fields} initial={editing} onSave={onSave} invalidate={invalidate} />}
      <ConfirmDelete open={!!deleting} onOpenChange={o => !o && setDeleting(null)} what={noun.toLowerCase()} onConfirm={() => deleting && del.mutate(deleting.id)} />
    </div>
  );
}
