import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Button } from '@/ui/button';
import { Input } from '@/ui/input';
import { Label } from '@/ui/label';
import { Textarea } from '@/ui/textarea';
import { DateTimePicker } from '@/ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/ui/alert-dialog';
import { deleteAppointment, saveAppointment, type Appt } from '@/lib/api';
import { STATUSES } from '../../lib/site-types';

const KEYS = ['appointments', 'dashboard', 'notifications', 'customers', 'analytics'];
const refresh = (qc: ReturnType<typeof useQueryClient>) => Promise.all(KEYS.map(k => qc.invalidateQueries({ queryKey: [k] })));
type Status = (typeof STATUSES)[number];

export function AppointmentDialog({ a, onClose }: { a?: Appt; onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({
    ownerName: a?.ownerName ?? '', phone: a?.phone ?? '', email: a?.email ?? '', petName: a?.petName ?? '',
    petType: a?.petType ?? '', service: a?.service ?? '', message: a?.message ?? '', status: (a?.status ?? 'Approved') as Status,
  });
  const [date, setDate] = useState<Date | undefined>(a?.preferredDate ? new Date(a.preferredDate) : undefined);
  const [err, setErr] = useState('');
  const m = useMutation({
    mutationFn: () => saveAppointment({ data: { id: a?.id, ...f, preferredDate: date!.toISOString() } }),
    onSuccess: async () => { await refresh(qc); toast.success(a ? 'Appointment updated' : 'Appointment added'); onClose(); },
    onError: e => toast.error(e.message),
  });
  const submit = () => {
    if (!f.ownerName.trim() || !f.petName.trim()) return setErr('Owner and pet name are required');
    if (f.phone.replace(/\D/g, '').length < 10) return setErr('Enter a valid phone number');
    if (!date) return setErr('Choose a date and time');
    setErr(''); m.mutate();
  };
  const field = (k: keyof typeof f, label: string, type = 'text') => (
    <div className="space-y-1.5"><Label>{label}</Label><Input type={type} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>
  );
  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{a ? 'Edit appointment' : 'New appointment'}</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {field('ownerName', 'Owner name')}{field('phone', 'Phone', 'tel')}
          {field('petName', 'Pet name')}{field('petType', 'Pet type')}
          {field('service', 'Service')}{field('email', 'Email (optional)', 'email')}
          <div className="space-y-1.5"><Label>Date & time</Label><DateTimePicker value={date} onChange={setDate} /></div>
          <div className="space-y-1.5"><Label>Status</Label>
            <Select value={f.status} onValueChange={v => setF({ ...f, status: v as Status })}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2"><Label>Message</Label><Textarea rows={3} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></div>
        </div>
        {err && <p className="text-sm text-destructive">{err}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={m.isPending}>{m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{a ? 'Save changes' : 'Add appointment'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteAppointmentDialog({ a, onClose }: { a: Appt; onClose: () => void }) {
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: () => deleteAppointment({ data: { id: a.id } }),
    onSuccess: async () => { await refresh(qc); toast.success('Appointment request deleted'); onClose(); },
    onError: e => toast.error(e.message),
  });
  return (
    <AlertDialog open onOpenChange={o => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this request?</AlertDialogTitle>
          <AlertDialogDescription>{a.petName}'s appointment request from {a.ownerName} will be permanently deleted.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={m.isPending} onClick={e => { e.preventDefault(); m.mutate(); }}>
            {m.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
