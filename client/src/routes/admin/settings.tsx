import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/tabs';
import { listStaff, saveStaff, deleteStaff, listHolidays, saveHoliday, deleteHoliday } from '@/lib/api';
import { CrudTable } from '../../components/admin/CrudTable';
import { SlotsManager, slotsQ } from '../../components/admin/SlotsManager';
import { PageTitle } from '../../components/admin/Shell';

const staffQ = queryOptions({ queryKey: ['staff', 'list'], queryFn: () => listStaff() });
const holQ = queryOptions({ queryKey: ['holidays'], queryFn: () => listHolidays() });

export const Route = createFileRoute('/admin/settings')({
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(staffQ), context.queryClient.ensureQueryData(holQ), context.queryClient.ensureQueryData(slotsQ)]),
  component: SettingsPage,
});

function SettingsPage() {
  const { data: staff } = useSuspenseQuery(staffQ);
  const { data: holidays } = useSuspenseQuery(holQ);
  return (
    <>
      <PageTitle title="Settings" sub="Booking time slots, staff, and clinic holidays. Opening hours and contact details live in Website Content." />
      <Tabs defaultValue="slots">
        <TabsList className="mb-4"><TabsTrigger value="slots">Time slots</TabsTrigger><TabsTrigger value="staff">Staff & roles</TabsTrigger><TabsTrigger value="holidays">Holidays</TabsTrigger></TabsList>
        <TabsContent value="slots"><SlotsManager /></TabsContent>
        <TabsContent value="staff">
          <div className="mb-4 rounded-2xl bg-secondary p-4 text-sm"><b>Admin</b> can do everything, including editing website content and managing staff. <b>Staff</b> can manage appointments, customers, pets, services and the gallery. People sign in at <code>/admin</code> with an emailed code.</div>
          <CrudTable noun="Staff member" rows={staff} searchKeys={['email', 'name']} invalidate={[['staff']]} empty={{ role: 'Staff', active: true }}
            fields={[{ key: 'email', label: 'Email', type: 'email', required: true }, { key: 'name', label: 'Name', type: 'text' }, { key: 'role', label: 'Role', type: 'select', options: ['Admin', 'Staff'], required: true }, { key: 'active', label: 'Active', type: 'checkbox' }]}
            onSave={v => saveStaff({ data: { id: v.id, email: v.email, name: v.name, role: v.role as 'Admin' | 'Staff', active: Boolean(v.active) } })} onDelete={id => deleteStaff({ data: { id } })} />
        </TabsContent>
        <TabsContent value="holidays">
          <CrudTable noun="Holiday" rows={holidays} searchKeys={['reason', 'date']} invalidate={[['holidays'], ['site']]} empty={{}}
            fields={[{ key: 'date', label: 'Date', type: 'date', required: true, render: r => (r.date ? format(new Date(`${r.date.slice(0, 10)}T00:00:00`), 'EEE, d MMM yyyy') : '') }, { key: 'reason', label: 'Reason', type: 'text' }]}
            onSave={v => saveHoliday({ data: { id: v.id, date: v.date, reason: v.reason } })} onDelete={id => deleteHoliday({ data: { id } })} />
        </TabsContent>
      </Tabs>
    </>
  );
}
