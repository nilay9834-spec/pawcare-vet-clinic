import { createFileRoute, Link } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { CalendarCheck, Clock, Users, CheckCircle2, ArrowRight, Tags, Images, CalendarDays } from 'lucide-react';
import { getDashboard, type Appt } from '@/lib/api';
import { PageTitle, StatusBadge } from '../../components/admin/Shell';
import { WhatsAppConfirm, AppointmentMenu, fmtDate } from '../../components/admin/AppointmentActions';

const dashQuery = queryOptions({ queryKey: ['dashboard'], queryFn: () => getDashboard() });

export const Route = createFileRoute('/admin/')({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashQuery),
  component: Dashboard,
});

function Stat({ icon: I, label, value }: { icon: typeof Clock; label: string; value: number }) {
  return <div className="rounded-2xl border border-border bg-card p-5"><I className="text-primary" size={20} /><p className="font-display mt-4 text-4xl text-forest-deep">{value}</p><p className="text-sm text-muted-foreground">{label}</p></div>;
}

function Dashboard() {
  const { data: d } = useSuspenseQuery(dashQuery);
  return (
    <>
      <PageTitle title="Dashboard" sub="Today at a glance, from live clinic data." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={Clock} label="Pending requests" value={d.counts.Pending ?? 0} />
        <Stat icon={CalendarCheck} label="Booked for today" value={d.today} />
        <Stat icon={CheckCircle2} label="Completed visits" value={d.counts.Completed ?? 0} />
        <Stat icon={Users} label="Customers" value={d.customers} />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {([['/admin/appointments', 'Manage appointments', CalendarCheck], ['/admin/services', 'Edit prices', Tags], ['/admin/gallery', 'Upload images', Images]] as const).map(([to, l, I]) => (
          <Link key={to} to={to} className="flex items-center justify-between rounded-2xl bg-forest-deep p-4 text-background transition hover:opacity-90"><span className="flex items-center gap-3"><I size={18} className="text-coral" />{l}</span><ArrowRight size={16} /></Link>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Pending requests" link="/admin/appointments" rows={d.pending} empty="No pending requests 🎉" />
        <Panel title="Upcoming confirmed" link="/admin/calendar" rows={d.upcoming} empty="Nothing scheduled yet" />
      </div>
      <div className="mt-6"><Panel title="Recently received" link="/admin/appointments" rows={d.recent} empty="No appointments yet" /></div>
    </>
  );
}

function Panel({ title, rows, empty, link }: { title: string; rows: Appt[]; empty: string; link: string }) {
  return (
    <section className="rounded-2xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-4"><h2 className="font-display text-xl">{title}</h2><Link to={link} className="flex items-center gap-1 text-sm text-primary">View all <CalendarDays size={14} /></Link></div>
      <ul className="divide-y divide-border">
        {rows.map(a => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0"><p className="font-medium">{a.petName} <span className="font-normal text-muted-foreground">· {a.petType} · {a.ownerName}</span></p><p className="text-sm text-muted-foreground">{a.service} · {fmtDate(a.preferredDate)}</p></div>
            <div className="flex items-center gap-2"><StatusBadge s={a.status} />{a.status === 'Pending' && <WhatsAppConfirm a={a} compact />}<AppointmentMenu a={a} /></div>
          </li>
        ))}
        {!rows.length && <li className="p-8 text-center text-sm text-muted-foreground">{empty}</li>}
      </ul>
    </section>
  );
}
