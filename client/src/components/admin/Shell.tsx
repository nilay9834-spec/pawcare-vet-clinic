import { useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClientOnly } from '@tanstack/react-router';
import { formatDistanceToNow } from 'date-fns';
import { LayoutDashboard, CalendarCheck, CalendarDays, Users, PawPrint, Tags, Images, FileText, BarChart3, Settings, MessageCircle, Bell, Menu, X, LogOut, ExternalLink } from 'lucide-react';
import { adminLogout } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/ui/popover';
import { Badge } from '@/ui/badge';
import { listNotifications, markNotificationsRead } from '@/lib/api';

const NAV = [
  ['/admin', 'Dashboard', LayoutDashboard], ['/admin/appointments', 'Appointments', CalendarCheck], ['/admin/calendar', 'Calendar', CalendarDays],
  ['/admin/customers', 'Customers', Users], ['/admin/pets', 'Pets', PawPrint], ['/admin/services', 'Services & Pricing', Tags],
  ['/admin/gallery', 'Image Gallery', Images], ['/admin/content', 'Website Content', FileText], ['/admin/analytics', 'Analytics', BarChart3], ['/admin/whatsapp', 'WhatsApp', MessageCircle], ['/admin/settings', 'Settings', Settings],
] as const;

export const STATUS_STYLE: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-emerald-100 text-emerald-800', Completed: 'bg-secondary text-forest-deep',
  Rejected: 'bg-red-100 text-red-700', Cancelled: 'bg-muted text-muted-foreground',
};
export const StatusBadge = ({ s }: { s: string }) => <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', STATUS_STYLE[s] ?? 'bg-muted')}>{s}</span>;

const notificationsQuery = { queryKey: ['notifications'], queryFn: () => listNotifications(), refetchInterval: 60_000 };

function Bell_() {
  const qc = useQueryClient();
  const { data = [] } = useQuery(notificationsQuery);
  const unread = data.filter(n => !n.read).length;
  const mark = useMutation({ mutationFn: () => markNotificationsRead(), onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }) });
  return (
    <Popover onOpenChange={o => { if (!o && unread) mark.mutate(); }}>
      <PopoverTrigger className="relative grid h-10 w-10 place-items-center rounded-full border border-border bg-card" aria-label="Notifications">
        <Bell size={18} />{unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-[10px] text-white">{unread}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <p className="border-b border-border px-4 py-3 font-medium">Notifications</p>
        <div className="max-h-96 overflow-y-auto">
          {data.map(n => <div key={n.id} className={cn('border-b border-border px-4 py-3 text-sm last:border-0', !n.read && 'bg-secondary/50')}>
            <div className="flex items-center gap-2"><Badge variant="outline">{n.type}</Badge><span className="text-xs text-muted-foreground">{n.createdAt && formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span></div>
            <p className="mt-1">{n.message}</p>
          </div>)}
          {!data.length && <p className="p-6 text-center text-sm text-muted-foreground">No notifications yet</p>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AdminShell({ children, staff }: { children: ReactNode; staff: { name: string; role: string } }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: s => s.location.pathname });
  const nav = (
    <nav className="space-y-1 p-3">
      {NAV.map(([to, label, Icon]) => {
        const active = to === '/admin' ? path === '/admin' || path === '/admin/' : path.startsWith(to);
        return <Link key={to} to={to} onClick={() => setOpen(false)} className={cn('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition', active ? 'bg-coral/20 text-background' : 'text-background/70 hover:bg-background/10 hover:text-background')}><Icon size={17} />{label}</Link>;
      })}
    </nav>
  );
  const side = (
    <div className="flex h-full flex-col bg-forest-deep">
      <div className="flex items-center justify-between px-5 py-5"><span className="font-display text-xl text-background">Paw<i className="text-coral">care</i> <span className="text-xs not-italic text-background/50">Admin</span></span>
        <button className="text-background lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button></div>
      <div className="flex-1 overflow-y-auto">{nav}</div>
      <div className="space-y-1 border-t border-background/10 p-3 text-sm">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2 text-background/70 hover:text-background"><ExternalLink size={16} />View website</a>
        <button onClick={async () => { await adminLogout(); window.location.href = '/admin'; }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-background/70 hover:text-background"><LogOut size={16} />Sign out</button>
        <p className="px-3 pt-2 text-xs text-background/50">{staff.name} · {staff.role}</p>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-background lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block">{side}</aside>
      {open && <div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} /><aside className="relative h-full w-72">{side}</aside></div>}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur md:px-8">
        <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
        <span className="text-sm text-muted-foreground max-lg:hidden">Welcome back, {staff.name}</span>
        <ClientOnly fallback={<div className="h-10 w-10" />}><Bell_ /></ClientOnly>
      </header>
      <main className="p-4 md:p-8">{children}</main>
    </div>
  );
}

export const PageTitle = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div><h1 className="font-display text-3xl text-forest-deep md:text-4xl">{title}</h1>{sub && <p className="mt-1 text-muted-foreground">{sub}</p>}</div>{children}
  </div>
);
