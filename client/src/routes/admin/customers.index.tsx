import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Download } from 'lucide-react';
import { Button } from '@/ui/button';
import { listCustomers, saveCustomer, deleteCustomer } from '@/lib/api';
import { CrudTable, type FieldDef } from '../../components/admin/CrudTable';
import { PageTitle } from '../../components/admin/Shell';
import { downloadCsv } from '../../components/admin/csv';

const q = queryOptions({ queryKey: ['customers', 'list'], queryFn: () => listCustomers() });
export const Route = createFileRoute('/admin/customers/')({ loader: ({ context }) => context.queryClient.ensureQueryData(q), component: Customers });

type C = Awaited<ReturnType<typeof listCustomers>>[number];
const fields: FieldDef<C>[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'phone', label: 'Phone', type: 'text', required: true },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'address', label: 'Address', type: 'textarea', hideInTable: true },
  { key: 'notes', label: 'Private notes', type: 'textarea', hideInTable: true },
];

function Customers() {
  const { data } = useSuspenseQuery(q);
  const nav = useNavigate();
  return (
    <>
      <PageTitle title="Customers" sub="Pet owners. Click a row to open their profile.">
        <Button variant="outline" onClick={() => downloadCsv('customers.csv', data.map(c => ({ name: c.name, phone: c.phone, email: c.email, address: c.address, pets: c.petCount, visits: c.visitCount, joined: c.createdAt && format(new Date(c.createdAt), 'yyyy-MM-dd') })))}><Download className="mr-2 h-4 w-4" />Export CSV</Button>
      </PageTitle>
      <CrudTable noun="Customer" rows={data} fields={fields} empty={{}} searchKeys={['name', 'phone', 'email']}
        onSave={v => saveCustomer({ data: { id: v.id, name: v.name, phone: v.phone, email: v.email, address: v.address, notes: v.notes } })}
        onDelete={id => deleteCustomer({ data: { id } })} invalidate={[['customers']]} onRowClick={r => nav({ to: '/admin/customers/$id', params: { id: r.id } })} />
    </>
  );
}
