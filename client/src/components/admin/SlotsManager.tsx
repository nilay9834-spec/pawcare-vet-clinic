import { useState } from 'react';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Clock, Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Switch } from '@/ui/switch';
import { listSlots, saveSlot, deleteSlot } from '@/lib/api';
import { ConfirmDelete } from './CrudTable';

export const slotsQ = queryOptions({ queryKey: ['slots', 'admin'], queryFn: () => listSlots() });
type Slot = Awaited<ReturnType<typeof listSlots>>[number];

function useInv() {
  const qc = useQueryClient();
  return () => Promise.all([qc.invalidateQueries({ queryKey: ['slots'] }), qc.invalidateQueries({ queryKey: ['site'] })]);
}

export function SlotsManager() {
  const { data } = useSuspenseQuery(slotsQ);
  const inv = useInv();
  const [time, setTime] = useState('10:00');
  const add = useMutation({
    mutationFn: () => saveSlot({ data: { startTime: time, active: true } }),
    onSuccess: async () => { await inv(); toast.success('Slot added'); },
    onError: e => toast.error(e.message),
  });
  const exists = data.some(s => s.startTime === time);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-xl">Add a 1-hour slot</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pick the start time. Each slot lasts one hour and appears instantly in the website booking form. Add as many as you like.</p>
        <form onSubmit={e => { e.preventDefault(); add.mutate(); }} className="mt-4 flex flex-wrap items-center gap-3">
          <Input type="time" step={900} value={time} onChange={e => setTime(e.target.value)} className="w-40" required />
          <Button type="submit" disabled={add.isPending || !time || exists}>{add.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}Add slot</Button>
          {exists && <span className="text-sm text-muted-foreground">A slot already starts at this time.</span>}
        </form>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map(s => <SlotCard key={s.id} s={s} />)}
      </div>
      {!data.length && <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No slots yet — visitors can't pick a time until you add one.</p>}
    </div>
  );
}

function SlotCard({ s }: { s: Slot }) {
  const inv = useInv();
  const [del, setDel] = useState(false);
  const toggle = useMutation({ mutationFn: (active: boolean) => saveSlot({ data: { id: s.id, startTime: s.startTime, active } }), onSuccess: inv, onError: e => toast.error(e.message) });
  const remove = useMutation({ mutationFn: () => deleteSlot({ data: { id: s.id } }), onSuccess: async () => { await inv(); toast.success('Slot deleted'); }, onError: e => toast.error(e.message) });
  const active = toggle.isPending ? toggle.variables : s.active;
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><Clock size={18} /></span>
      <div className="min-w-0 flex-1"><p className="font-medium">{s.label}</p><p className="text-xs text-muted-foreground">{active ? 'Shown on website' : 'Hidden'}</p></div>
      <Switch checked={active} onCheckedChange={v => toggle.mutate(v)} aria-label="Show on website" />
      <Button size="icon" variant="ghost" aria-label="Delete slot" onClick={() => setDel(true)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
      <ConfirmDelete open={del} onOpenChange={setDel} what="slot" onConfirm={() => remove.mutate()} />
    </div>
  );
}
