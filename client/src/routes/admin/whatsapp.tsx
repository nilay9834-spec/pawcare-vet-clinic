import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Loader2, Play } from 'lucide-react';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/ui/table';
import { getWhatsAppStatus, saveWhatsAppOffer, runWhatsAppNow } from '@/lib/api';
import { PageTitle } from '../../components/admin/Shell';
import { cn } from '@/lib/utils';

const q = queryOptions({ queryKey: ['whatsapp'], queryFn: () => getWhatsAppStatus() });

export const Route = createFileRoute('/admin/whatsapp')({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: WhatsAppPage,
});

const MODE = {
  live: { label: 'Live: messages are being sent', cls: 'bg-emerald-100 text-emerald-800' },
  dry_run: { label: 'Test mode: nothing is sent, messages are only recorded', cls: 'bg-amber-100 text-amber-800' },
  off: { label: 'Off: add the WhatsApp keys on Render to switch on', cls: 'bg-muted text-muted-foreground' },
} as const;
const STATUS: Record<string, string> = {
  sent: 'bg-sky-100 text-sky-800', delivered: 'bg-emerald-100 text-emerald-800', read: 'bg-emerald-200 text-emerald-900',
  failed: 'bg-red-100 text-red-700', dry_run: 'bg-amber-100 text-amber-800', queued: 'bg-muted text-muted-foreground',
};

function WhatsAppPage() {
  const { data } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [offer, setOffer] = useState(data.offerText);
  const [terms, setTerms] = useState(data.offerTerms);
  const save = useMutation({
    mutationFn: () => saveWhatsAppOffer({ data: { offerText: offer, offerTerms: terms } }),
    onSuccess: () => { toast.success('Offer saved'); qc.invalidateQueries({ queryKey: ['whatsapp'] }); },
    onError: e => toast.error(e.message),
  });
  const run = useMutation({
    mutationFn: () => runWhatsAppNow(),
    onSuccess: r => { toast.success(r.skipped ? `Nothing run: ${r.skipped.replace(/_/g, ' ')}` : `Done. Review requests: ${r.review ?? 0}, offers: ${r.offer ?? 0}, failed: ${r.failed ?? 0}`); qc.invalidateQueries({ queryKey: ['whatsapp'] }); },
    onError: e => toast.error(e.message),
  });
  const m = MODE[data.mode];
  const T = data.templates;
  return (
    <>
      <PageTitle title="WhatsApp" sub="Automatic messages to customers who agreed to receive them on the booking form." />
      <div className={cn('mb-6 rounded-2xl px-5 py-4 text-sm font-medium', m.cls)}>{m.label}</div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ['At booking', T.booking, 'Sent straight away to customers who ticked "appointment updates".'],
          ['About 7 days after a completed visit', T.review, data.reviewLink ? 'Asks for a rating, using your Google reviews link.' : 'Needs a Google reviews link in Website Content, otherwise it is skipped.'],
          ['About 30 days after a completed visit', T.offer, data.offerText ? 'Only to customers who ticked "offers". At most one a month.' : 'Switched off until you write an offer below.'],
        ].map(([when, name, note]) => (
          <div key={name} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{when}</p>
            <p className="font-display mt-2 text-lg text-forest-deep">{name}</p>
            <p className="mt-2 text-sm text-muted-foreground">{note}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Customers who agreed: <b>{data.optedUpdates}</b> to updates, <b>{data.optedOffers}</b> to offers.</p>

      <div className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h3 className="font-display text-xl text-forest-deep">Current offer (the 30-day message)</h3>
        <p className="mt-1 text-sm text-muted-foreground">One line each. These fill the blanks in the approved "{T.offer}" template. Leave the offer empty to stop sending it.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm font-medium">Offer<Input className="mt-1" maxLength={120} value={offer} onChange={e => setOffer(e.target.value)} placeholder="50% off on grooming this month" /></label>
          <label className="text-sm font-medium">Conditions<Input className="mt-1" maxLength={120} value={terms} onChange={e => setTerms(e.target.value)} placeholder="Valid until 31 March. Book ahead." /></label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending && <Loader2 size={16} className="mr-2 animate-spin" />}Save offer</Button>
          <Button variant="outline" onClick={() => run.mutate()} disabled={run.isPending || data.mode === 'off'}>{run.isPending ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Play size={16} className="mr-2" />}Check and send now</Button>
        </div>
      </div>

      <h3 className="font-display mb-3 mt-10 text-xl text-forest-deep">Recent messages</h3>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>When</TableHead><TableHead>To</TableHead><TableHead>Template</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {data.log.length === 0 && <TableRow><TableCell colSpan={4} className="py-8 text-center text-muted-foreground">No messages yet.</TableCell></TableRow>}
            {data.log.map(r => (
              <TableRow key={r.id}>
                <TableCell className="whitespace-nowrap">{format(new Date(r.at), 'd MMM, h:mm a')}</TableCell>
                <TableCell>{r.phone}</TableCell>
                <TableCell>{r.template}<span className="ml-2 text-xs text-muted-foreground">{r.category}</span></TableCell>
                <TableCell><span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', STATUS[r.status] ?? 'bg-muted')}>{r.status.replace('_', ' ')}</span>{r.error && <span className="mt-1 block max-w-xs text-xs text-destructive">{r.error}</span>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
