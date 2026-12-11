import { createFileRoute } from '@tanstack/react-router';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Pie, PieChart, Cell } from 'recharts';
import { Download } from 'lucide-react';
import { Button } from '@/ui/button';
import { getAnalytics } from '@/lib/api';
import { PageTitle } from '../../components/admin/Shell';
import { downloadCsv } from '../../components/admin/csv';

const q = queryOptions({ queryKey: ['analytics'], queryFn: () => getAnalytics() });
export const Route = createFileRoute('/admin/analytics')({ loader: ({ context }) => context.queryClient.ensureQueryData(q), component: Analytics });

const COLORS = ['hsl(160 54% 20%)', 'hsl(38 44% 59%)', 'hsl(130 22% 70%)', 'hsl(0 60% 60%)', 'hsl(154 9% 50%)'];
const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-border bg-card p-5"><h2 className="font-display mb-4 text-xl">{title}</h2><div className="h-72">{children}</div></section>
);
const Empty = () => <div className="grid h-full place-items-center text-sm text-muted-foreground">Not enough data yet</div>;

function Analytics() {
  const { data } = useSuspenseQuery(q);
  const total = data.status.reduce((a, b) => a + b.count, 0);
  const get = (s: string) => data.status.find(x => x.status === s)?.count ?? 0;
  return (
    <>
      <PageTitle title="Analytics" sub="Calculated live from your appointment and customer records.">
        <Button variant="outline" onClick={() => downloadCsv('monthly-report.csv', data.trend)}><Download className="mr-2 h-4 w-4" />Monthly report CSV</Button>
      </PageTitle>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[['Total requests', total], ['Completed', get('Completed')], ['Cancelled / rejected', get('Cancelled') + get('Rejected')], ['Completion rate', total ? `${Math.round((get('Completed') / total) * 100)}%` : '—']].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-border bg-card p-5"><p className="font-display text-3xl text-forest-deep">{v}</p><p className="text-sm text-muted-foreground">{l}</p></div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Appointment trend">{data.trend.length ? <ResponsiveContainer><LineChart data={data.trend}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Legend />
          <Line dataKey="total" stroke={COLORS[0]} strokeWidth={2} /><Line dataKey="completed" stroke={COLORS[1]} strokeWidth={2} /><Line dataKey="cancelled" stroke={COLORS[3]} strokeWidth={2} /></LineChart></ResponsiveContainer> : <Empty />}</Card>
        <Card title="Popular services">{data.services.length ? <ResponsiveContainer><BarChart data={data.services} layout="vertical"><XAxis type="number" allowDecimals={false} fontSize={12} /><YAxis type="category" dataKey="service" width={140} fontSize={11} /><Tooltip /><Bar dataKey="count" fill={COLORS[0]} radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer> : <Empty />}</Card>
        <Card title="New customers per month">{data.growth.length ? <ResponsiveContainer><BarChart data={data.growth}><XAxis dataKey="month" fontSize={12} /><YAxis allowDecimals={false} fontSize={12} /><Tooltip /><Bar dataKey="customers" fill={COLORS[1]} radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer> : <Empty />}</Card>
        <Card title="Status breakdown">{total ? <ResponsiveContainer><PieChart><Pie data={data.status} dataKey="count" nameKey="status" innerRadius={60} outerRadius={100}>{data.status.map((_, k) => <Cell key={k} fill={COLORS[k % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer> : <Empty />}</Card>
      </div>
    </>
  );
}
