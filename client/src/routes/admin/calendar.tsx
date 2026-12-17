import { useMemo, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { addDays, addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfDay, startOfMonth, startOfWeek, endOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/ui/tabs';
import { listAppointments, type Appt } from '@/lib/api';
import { listHolidays } from '@/lib/api';
import { PageTitle, STATUS_STYLE } from '../../components/admin/Shell';
import { WhatsAppConfirm, AppointmentMenu } from '../../components/admin/AppointmentActions';

type View = 'day' | 'week' | 'month';
export const Route = createFileRoute('/admin/calendar')({ component: CalendarPage });

function range(view: View, d: Date) {
  if (view === 'day') return [startOfDay(d), endOfDay(d)] as const;
  if (view === 'week') return [startOfWeek(d, { weekStartsOn: 1 }), endOfWeek(d, { weekStartsOn: 1 })] as const;
  return [startOfWeek(startOfMonth(d), { weekStartsOn: 1 }), endOfWeek(endOfMonth(d), { weekStartsOn: 1 })] as const;
}

function CalendarPage() {
  const [view, setView] = useState<View>('week');
  const [d, setD] = useState(() => new Date());
  const [from, to] = range(view, d);
  const { data: appts = [] } = useQuery({ queryKey: ['appointments', 'cal', from.toISOString()], queryFn: () => listAppointments({ data: { from: from.toISOString(), to: to.toISOString() } }) });
  const { data: holidays = [] } = useQuery({ queryKey: ['holidays'], queryFn: () => listHolidays() });
  const active = appts.filter(a => a.status !== 'Rejected' && a.status !== 'Cancelled' && a.preferredDate);
  const days = useMemo(() => eachDayOfInterval({ start: from, end: to }), [from.getTime(), to.getTime()]);
  const step = (n: number) => setD(view === 'day' ? addDays(d, n) : view === 'week' ? addWeeks(d, n) : addMonths(d, n));
  const holidayOf = (day: Date) => holidays.find(h => h.date && isSameDay(new Date(`${h.date.slice(0, 10)}T00:00:00`), day));
  const forDay = (day: Date) => active.filter(a => isSameDay(new Date(a.preferredDate), day)).sort((a, b) => a.preferredDate.localeCompare(b.preferredDate));
  return (
    <>
      <PageTitle title="Calendar" sub="Mon–Sat 10am–8pm · Sun 10am–1pm. Holidays shown in coral.">
        <Tabs value={view} onValueChange={v => setView(v as View)}><TabsList><TabsTrigger value="day">Day</TabsTrigger><TabsTrigger value="week">Week</TabsTrigger><TabsTrigger value="month">Month</TabsTrigger></TabsList></Tabs>
      </PageTitle>
      <div className="mb-4 flex items-center gap-2">
        <Button size="icon" variant="outline" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft className="h-4 w-4" /></Button>
        <Button variant="outline" onClick={() => setD(new Date())}>Today</Button>
        <Button size="icon" variant="outline" onClick={() => step(1)} aria-label="Next"><ChevronRight className="h-4 w-4" /></Button>
        <span className="font-display ml-2 text-xl">{view === 'day' ? format(d, 'EEEE, d MMMM yyyy') : view === 'week' ? `${format(from, 'd MMM')} – ${format(to, 'd MMM yyyy')}` : format(d, 'MMMM yyyy')}</span>
      </div>
      {view === 'day' ? <DayList day={d} items={forDay(d)} holiday={holidayOf(d)?.reason} /> : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <div className={cn('grid min-w-[700px] grid-cols-7')}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => <div key={w} className="border-b border-border p-2 text-center text-xs font-medium uppercase text-muted-foreground">{w}</div>)}
            {days.map(day => {
              const h = holidayOf(day); const items = forDay(day);
              return (
                <button key={day.toISOString()} onClick={() => { setD(day); setView('day'); }} className={cn('border-b border-r border-border p-2 text-left align-top transition hover:bg-muted/50', view === 'week' ? 'min-h-64' : 'min-h-28', view === 'month' && !isSameMonth(day, d) && 'opacity-40', h && 'bg-coral/15')}>
                  <span className={cn('inline-grid h-7 w-7 place-items-center rounded-full text-sm', isSameDay(day, new Date()) && 'bg-primary text-primary-foreground')}>{format(day, 'd')}</span>
                  {h && <p className="mt-1 truncate text-xs text-forest-deep">🏖 {h.reason || 'Holiday'}</p>}
                  <div className="mt-1 space-y-1">
                    {items.slice(0, view === 'week' ? 8 : 3).map(a => <p key={a.id} className={cn('truncate rounded px-1.5 py-0.5 text-[11px]', STATUS_STYLE[a.status])}>{format(new Date(a.preferredDate), 'h:mma')} {a.petName}</p>)}
                    {items.length > (view === 'week' ? 8 : 3) && <p className="text-[11px] text-muted-foreground">+{items.length - (view === 'week' ? 8 : 3)} more</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

function DayList({ day, items, holiday }: { day: Date; items: Appt[]; holiday?: string }) {
  const closedSunday = day.getDay() === 0;
  return (
    <div className="rounded-2xl border border-border bg-card">
      <p className="border-b border-border p-4 text-sm text-muted-foreground">{holiday ? `Clinic holiday: ${holiday}` : closedSunday ? 'Sunday hours: 10am – 1pm' : 'Clinic hours: 10am – 8pm'}</p>
      <ul className="divide-y divide-border">
        {items.map(a => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-4"><span className="font-display w-20 text-lg text-primary">{format(new Date(a.preferredDate), 'h:mm a')}</span>
              <div><p className="font-medium">{a.petName} · {a.service}</p><p className="text-sm text-muted-foreground">{a.ownerName} · {a.phone} · {a.status}</p></div></div>
            <div className="flex gap-2">{a.status === 'Pending' && <WhatsAppConfirm a={a} compact />}<AppointmentMenu a={a} /></div>
          </li>
        ))}
        {!items.length && <li className="p-10 text-center text-muted-foreground">No appointments on {format(day, 'd MMM')}</li>}
      </ul>
    </div>
  );
}
