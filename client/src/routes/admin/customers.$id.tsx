import { useState } from 'react';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Phone, Mail, MapPin, Plus } from 'lucide-react';
import { Button } from '@/ui/button';
import { getCustomer, saveCustomer, savePet, deletePet } from '@/lib/api';
import { RecordDialog, CrudTable } from '../../components/admin/CrudTable';
import { PageTitle, StatusBadge } from '../../components/admin/Shell';
import { fmtDate } from '../../components/admin/AppointmentActions';
import { petFields } from '../../components/admin/petFields';

const q = (id: string) => queryOptions({ queryKey: ['customers', 'detail', id], queryFn: () => getCustomer({ data: { id } }) });

export const Route = createFileRoute('/admin/customers/$id')({
  loader: async ({ context, params }) => { const d = await context.queryClient.ensureQueryData(q(params.id)); if (!d) throw notFound(); },
  notFoundComponent: () => <p className="p-10 text-center">Customer not found. <Link to="/admin/customers" className="text-primary underline">Back</Link></p>,
  component: Profile,
});

function Profile() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(q(id));
  const [edit, setEdit] = useState(false);
  if (!data) return null;
  const c = data.customer;
  return (
    <>
      <Link to="/admin/customers" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} />All customers</Link>
      <PageTitle title={c.name} sub={`Customer since ${c.createdAt ? fmtDate(c.createdAt).split(',')[0] : '—'}`}><Button variant="outline" onClick={() => setEdit(true)}><Pencil className="mr-2 h-4 w-4" />Edit</Button></PageTitle>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-5 text-sm">
          <p className="flex items-center gap-2"><Phone size={15} className="text-primary" /><a href={`tel:${c.phone}`}>{c.phone}</a></p>
          {c.email && <p className="flex items-center gap-2"><Mail size={15} className="text-primary" />{c.email}</p>}
          {c.address && <p className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 text-primary" />{c.address}</p>}
          {c.notes && <p className="rounded-lg bg-muted p-3"><b>Private notes:</b> {c.notes}</p>}
        </div>
        <div className="lg:col-span-2">
          <CrudTable title="Pets" noun="Pet" rows={data.pets} fields={petFields} empty={{ species: 'Dog', sex: 'Unknown', ownerId: c.id }} searchKeys={['name', 'breed']}
            onSave={v => savePet({ data: { ...v, ownerId: c.id, weightKg: v.weightKg ?? null } })} onDelete={pid => deletePet({ data: { id: pid } })} invalidate={[['customers'], ['pets']]} />
        </div>
      </div>
      <section className="mt-6 rounded-2xl border border-border bg-card">
        <h2 className="font-display border-b border-border p-4 text-xl">Appointment history</h2>
        <ul className="divide-y divide-border">
          {data.appointments.map(a => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm"><div><p className="font-medium">{a.petName} · {a.service}</p><p className="text-muted-foreground">{fmtDate(a.preferredDate)}{a.adminNotes && ` · ${a.adminNotes}`}</p></div><StatusBadge s={a.status} /></li>)}
          {!data.appointments.length && <li className="p-8 text-center text-muted-foreground"><Plus className="mx-auto mb-2" size={16} />No appointments yet</li>}
        </ul>
      </section>
      {edit && <RecordDialog open onOpenChange={setEdit} title="Edit customer" initial={c} invalidate={[['customers']]}
        fields={[{ key: 'name', label: 'Name', type: 'text', required: true }, { key: 'phone', label: 'Phone', type: 'text', required: true }, { key: 'email', label: 'Email', type: 'email' }, { key: 'address', label: 'Address', type: 'textarea' }, { key: 'notes', label: 'Private notes', type: 'textarea' }]}
        onSave={v => saveCustomer({ data: { id: c.id, name: v.name, phone: v.phone, email: v.email, address: v.address, notes: v.notes } })} />}
    </>
  );
}
