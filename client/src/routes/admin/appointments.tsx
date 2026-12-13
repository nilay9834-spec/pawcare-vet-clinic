import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { useDebounce } from 'use-debounce';
import { Download, Search, Phone, Plus, Trash2 } from 'lucide-react';
import { AppointmentDialog, DeleteAppointmentDialog } from '../../components/admin/AppointmentEditor';
import { Input } from '@/ui/input';
import { Button } from '@/ui/button';
import { Skeleton } from '@/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select';
import { listAppointments, type Appt } from '@/lib/api';
import { STATUSES } from '../../lib/site-types';
import { downloadCsv } from '../../components/admin/csv';
import { PageTitle, StatusBadge } from '../../components/admin/Shell';
import { WhatsAppConfirm, AppointmentMenu, fmtDate } from '../../components/admin/AppointmentActions';

const apptQuery = (f: { q?: string; status?: string; from?: string; to?: string }) => queryOptions({ queryKey: ['appointments', f], queryFn: () => listAppointments({ data: f }) });

export const Route = createFileRoute('/admin/appointments')({ component: Appointments });

function Appointments() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [dq] = useDebounce(q, 300);
  const f = { q: dq || undefined, status: status === 'all' ? undefined : status, from: from ? new Date(from).toISOString() : undefined, to: to ? new Date(`${to}T23:59:59`).toISOString() : undefined };
  const { data, isLoading } = useQuery(apptQuery(f));
  const [page, setPage] = useState(0);
  const [adding, setAdding] = useState(false);
  const rows = data ?? [];
  const PAGE = 15; const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  return (
    <>
      <PageTitle title="Appointments" sub="Approve, reschedule and complete visits.">
        <Button variant="outline" onClick={() => downloadCsv('appointments.csv', rows.map(({ id, customerId, ...r }) => r))}><Download className="mr-2 h-4 w-4" />Export CSV</Button>
        <Button onClick={() => setAdding(true)}><Plus className="mr-2 h-4 w-4" />New appointment</Button>
      </PageTitle>
      <div className="mb-4 grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-4">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Name, phone, pet, service" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} /></div>
        <Select value={status} onValueChange={v => { setStatus(v); setPage(0); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">From<Input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">To<Input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
      </div>
      <div className="space-y-3">
        {isLoading && Array.from({ length: 4 }, (_, k) => <Skeleton key={k} className="h-24 rounded-2xl" />)}
        {rows.slice(page * PAGE, page * PAGE + PAGE).map(a => <Row key={a.id} a={a} />)}
        {!isLoading && !rows.length && <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">No appointments match these filters.</p>}
      </div>
      {pages > 1 && <div className="mt-4 flex items-center justify-end gap-2 text-sm"><Button size="sm" variant="outline" disabled={!page} onClick={() => setPage(p => p - 1)}>Previous</Button>{page + 1} / {pages}<Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button></div>}
      {adding && <AppointmentDialog onClose={() => setAdding(false)} />}
    </>
  );
}

function Row({ a }: { a: Appt }) {
  const [del, setDel] = useState(false);
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2"><p className="font-medium">{a.petName} <span className="font-normal text-muted-foreground">({a.petType})</span></p><StatusBadge s={a.status} /></div>
        <p className="mt-1 text-sm">{a.service} · <b>{fmtDate(a.preferredDate)}</b>{a.timeSlot && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs">{a.timeSlot}</span>}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {a.customerId ? <Link to="/admin/customers/$id" params={{ id: a.customerId }} className="underline-offset-2 hover:underline">{a.ownerName}</Link> : a.ownerName} · <a href={`tel:${a.phone}`} className="inline-flex items-center gap-1"><Phone size={12} />{a.phone}</a>
        </p>
        {a.message && <p className="mt-1 line-clamp-1 text-sm italic text-muted-foreground">"{a.message}"</p>}
      </div>
      <div className="flex items-center gap-2"><WhatsAppConfirm a={a} /><Button size="icon" variant="ghost" aria-label="Delete request" onClick={() => setDel(true)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button><AppointmentMenu a={a} />{del && <DeleteAppointmentDialog a={a} onClose={() => setDel(false)} />}</div>
    </div>
  );
}
