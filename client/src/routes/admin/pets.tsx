import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { listPets, savePet, deletePet, listCustomers } from '@/lib/api';
import { CrudTable, type FieldDef } from '../../components/admin/CrudTable';
import { PageTitle } from '../../components/admin/Shell';
import { petFields, type PetRow } from '../../components/admin/petFields';

const petsQ = queryOptions({ queryKey: ['pets'], queryFn: () => listPets() });
const custQ = queryOptions({ queryKey: ['customers', 'list'], queryFn: () => listCustomers() });

export const Route = createFileRoute('/admin/pets')({
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(petsQ), context.queryClient.ensureQueryData(custQ)]),
  component: Pets,
});

function Pets() {
  const { data: pets } = useSuspenseQuery(petsQ);
  const { data: customers } = useSuspenseQuery(custQ);
  const fields: FieldDef<PetRow>[] = [
    ...petFields,
    { key: 'ownerId', label: 'Owner', type: 'select', required: true, options: customers.map(c => ({ value: c.id, label: `${c.name} (${c.phone})` })),
      render: r => <Link to="/admin/customers/$id" params={{ id: r.ownerId }} className="text-primary hover:underline" onClick={e => e.stopPropagation()}>{r.ownerName}</Link> },
  ];
  return (
    <>
      <PageTitle title="Pets" sub="Every patient, with owner and medical notes (staff only)." />
      <CrudTable noun="Pet" rows={pets} fields={fields} empty={{ species: 'Dog', sex: 'Unknown' }} searchKeys={['name', 'breed', 'ownerName', 'species']}
        onSave={v => savePet({ data: { ...v, weightKg: v.weightKg ?? null } })} onDelete={id => deletePet({ data: { id } })} invalidate={[['pets'], ['customers']]} />
    </>
  );
}
