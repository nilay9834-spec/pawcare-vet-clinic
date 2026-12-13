import { format } from 'date-fns';
import { MessageCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useSite } from '../lib/site';
import { waHref } from '../lib/site-types';

export type Booked = { id: string; when: Date; ownerName: string; phone: string; petName: string; petType: string; petBreed: string; service: string; message: string; timeSlot: string };

export function doctorMessage(b: Booked) {
  return [
    '🐾 *NEW ONLINE APPOINTMENT REQUEST*', '',
    `👤 *Owner:* ${b.ownerName} (${b.phone})`, '',
    `🐶 *Pet:* ${b.petName} (${b.petType} •${b.petBreed ? ` ${b.petBreed}` : ''})`, '',
    `📅 *Date:* ${format(b.when, 'EEEE, MMMM d, yyyy')}`, '',
    `⏰ *Time Slot:* ${format(b.when, 'hh:mm a')}`, '',
    `🩺 *Service Type:* ${b.service}`, '',
    `🎯 *Specific Reason / Symptoms:* ${b.message || '-'}`, '', '', '',
    '_Please confirm slot and reply with acceptance._',
  ].join('\n');
}

const Row = ({ k, v, accent }: { k: string; v: string; accent?: boolean }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3 text-sm last:border-0">
    <span className="text-muted-foreground">{k}</span><span className={accent ? 'font-semibold text-primary' : 'font-semibold'}>{v}</span>
  </div>
);

export function BookingSuccess({ b, onAgain }: { b: Booked; onAgain: () => void }) {
  const { settings: s } = useSite();
  return (
    <div className="text-center">
      <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-primary"><CheckCircle2 size={40} /></span>
      <span className="mt-5 inline-block rounded-full bg-secondary px-4 py-1.5 text-xs font-bold tracking-wider text-primary">REQUEST ID: APT-{b.id.slice(-8).toUpperCase()}</span>
      <h3 className="font-display mt-4 text-3xl text-forest-deep md:text-4xl">Appointment request submitted!</h3>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">Thank you, <b className="text-foreground">{b.ownerName}</b>. We've received your request for <b className="text-foreground">{b.petName}</b>.</p>
      <div className="mt-6 rounded-3xl border border-[#25D366]/30 bg-[#25D366]/10 p-5 text-left">
        <p className="flex items-center gap-2 font-semibold"><MessageCircle size={18} className="text-[#128C7E]" />Instant WhatsApp alert to the doctor</p>
        <p className="mt-1 text-sm text-muted-foreground">Send the pre-filled booking details to the clinic on WhatsApp so your slot is confirmed faster.</p>
        <a href={waHref(s.whatsAppNumber, doctorMessage(b))} target="_blank" rel="noreferrer" className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-4 text-center font-semibold text-white shadow-lg transition hover:bg-[#1ebe5a]"><MessageCircle size={18} />Notify Doctor on WhatsApp</a>
      </div>
      <div className="mt-5 rounded-3xl border border-border bg-muted/30 px-5 py-2 text-left">
        <Row k="Patient" v={`${b.petName} (${b.petType}${b.petBreed ? ` • ${b.petBreed}` : ''})`} />
        <Row k="Parent mobile" v={`+91 ${b.phone}`} />
        <Row k="Scheduled slot" v={`${format(b.when, 'EEEE, MMMM d, yyyy')} · ${b.timeSlot}`} accent />
        <Row k="Service" v={b.service} />
        {b.message && <Row k="Reason / symptoms" v={b.message} />}
        <Row k="Status" v="Pending clinic approval" />
      </div>
      <button onClick={onAgain} className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest-deep px-6 py-3 text-sm font-medium text-background transition hover:opacity-90"><RotateCcw size={16} />Book another appointment</button>
    </div>
  );
}
