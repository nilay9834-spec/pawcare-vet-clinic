import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { MessageCircle, MoreHorizontal, CalendarClock, Loader2, Pencil, Trash2 } from 'lucide-react';
import { AppointmentDialog, DeleteAppointmentDialog } from './AppointmentEditor';
import { Button } from '@/ui/button';
import { DateTimePicker } from '@/ui/date-picker';
import { Textarea } from '@/ui/textarea';
import { Label } from '@/ui/label';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/ui/dropdown-menu';
import { updateAppointment, type Appt } from '@/lib/api';
import { waHref } from '../../lib/site-types';

export const fmtDate = (iso: string) => (iso ? format(new Date(iso), 'd MMM yyyy, h:mm a') : '—');

function useUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d: Parameters<typeof updateAppointment>[0]['data']) => updateAppointment({ data: d }),
    onSuccess: (_, d) => {
      ['appointments', 'dashboard', 'notifications', 'customers', 'analytics'].forEach(k => qc.invalidateQueries({ queryKey: [k] }));
      toast.success(d.status ? `Appointment marked ${d.status.toLowerCase()}` : 'Appointment updated');
    },
    onError: e => toast.error(e.message),
  });
}

export function confirmMessage(a: Appt, when = a.preferredDate) {
  return `Hello ${a.ownerName}, your appointment for ${a.petName} (${a.service}) at PawCare Veterinary Clinic is confirmed for ${fmtDate(when)}. Reply here if you need to change it. Thank you!`;
}

export function WhatsAppConfirm({ a, compact }: { a: Appt; compact?: boolean }) {
  const m = useUpdate();
  const go = () => {
    window.open(waHref(a.phone.startsWith('+') || a.phone.length > 10 ? a.phone : `91${a.phone}`, confirmMessage(a)), '_blank');
    if (a.status !== 'Approved') m.mutate({ id: a.id, status: 'Approved' });
  };
  return (
    <Button size="sm" onClick={go} className="bg-[#25D366] text-white hover:bg-[#1ebe5a]" disabled={m.isPending}>
      {m.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}{!compact && <span className="ml-1.5">Confirm on WhatsApp</span>}
    </Button>
  );
}

export function AppointmentMenu({ a }: { a: Appt }) {
  const m = useUpdate();
  const [resched, setResched] = useState(false);
  const [notes, setNotes] = useState(false);
  const [edit, setEdit] = useState(false);
  const [del, setDel] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button size="icon" variant="ghost" aria-label="More actions"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {(['Approved', 'Completed', 'Rejected', 'Cancelled', 'Pending'] as const).filter(s => s !== a.status).map(s => (
            <DropdownMenuItem key={s} onClick={() => m.mutate({ id: a.id, status: s })}>{{ Approved: 'Approve', Completed: 'Mark completed', Rejected: 'Reject', Cancelled: 'Cancel', Pending: 'Move back to pending' }[s]}</DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setResched(true)}><CalendarClock className="mr-2 h-4 w-4" />Reschedule</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setNotes(true)}>Staff notes</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setEdit(true)}><Pencil className="mr-2 h-4 w-4" />Edit details</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDel(true)} className="text-destructive focus:text-destructive"><Trash2 className="mr-2 h-4 w-4" />Delete request</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {resched && <Reschedule a={a} onClose={() => setResched(false)} />}
      {notes && <Notes a={a} onClose={() => setNotes(false)} />}
      {edit && <AppointmentDialog a={a} onClose={() => setEdit(false)} />}
      {del && <DeleteAppointmentDialog a={a} onClose={() => setDel(false)} />}
    </>
  );
}

function Reschedule({ a, onClose }: { a: Appt; onClose: () => void }) {
  const [d, setD] = useState<Date | undefined>(a.preferredDate ? new Date(a.preferredDate) : undefined);
  const m = useUpdate();
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Reschedule {a.petName}</DialogTitle></DialogHeader>
        <Label>New date and time</Label><DateTimePicker value={d} onChange={setD} />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!d || m.isPending} onClick={() => d && m.mutate({ id: a.id, preferredDate: d.toISOString(), status: 'Approved' }, { onSuccess: onClose })}>Save new time</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Notes({ a, onClose }: { a: Appt; onClose: () => void }) {
  const [t, setT] = useState(a.adminNotes);
  const m = useUpdate();
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Staff notes · {a.petName}</DialogTitle></DialogHeader>
        {a.message && <p className="rounded-lg bg-muted p-3 text-sm"><b>Customer message:</b> {a.message}</p>}
        <Textarea rows={5} value={t} onChange={e => setT(e.target.value)} placeholder="Diagnosis, treatment, follow-up…" />
        <DialogFooter><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={m.isPending} onClick={() => m.mutate({ id: a.id, adminNotes: t }, { onSuccess: onClose })}>Save notes</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
