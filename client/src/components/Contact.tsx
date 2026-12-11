import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Clock, MapPin, Phone, MessageCircle, ArrowUpRight, CheckCircle2, Loader2, Navigation, Dog, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DateTimePicker } from '@/ui/date-picker';
import { appointmentSchema, requestAppointment } from '@/lib/api';
import { useSite } from '../lib/site';
import { telHref, waHref, mapLink, mapEmbed } from '../lib/site-types';
import { Reveal, SectionHead } from './Sections';

const empty = { ownerName: '', phone: '', email: '', petName: '', petType: 'Dog', service: '', message: '' };
const PETS = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];
const input = (err?: string) => cn('mt-2 w-full rounded-xl border bg-background px-4 py-3.5 text-[15px] outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10', err ? 'border-destructive' : 'border-border');

function Field({ label, err, children, className }: { label: string; err?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn('block text-sm font-medium', className)}>{label}{children}
      {err && <span role="alert" className="mt-1.5 block text-xs font-normal text-destructive">{err}</span>}
    </label>
  );
}

function Group({ icon: I, title, children }: { icon: typeof Dog; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid gap-5 md:grid-cols-2">
      <legend className="mb-5 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-primary"><I size={15} />{title}</legend>
      {children}
    </fieldset>
  );
}

function BookingForm() {
  const { services } = useSite();
  const [v, setV] = useState(empty);
  const [date, setDate] = useState<Date>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const m = useMutation({
    mutationFn: (data: ReturnType<typeof appointmentSchema.parse>) => requestAppointment({ data }),
    onSuccess: () => { setV(empty); setDate(undefined); },
    onError: e => toast.error(e.message),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = appointmentSchema.safeParse({ ...v, preferredDate: date?.toISOString() ?? '' });
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map(i => [String(i.path[0]), i.message]))); return; }
    setErrors({}); m.mutate(r.data);
  };
  if (m.isSuccess) return (
    <div className="py-16 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-secondary text-primary"><CheckCircle2 size={32} /></span>
      <p className="font-display mt-6 text-3xl text-forest-deep">Request received.</p>
      <p className="mx-auto mt-3 max-w-sm text-muted-foreground">Thank you. Our team will call you shortly to confirm your appointment.</p>
      <button onClick={() => m.reset()} className="mt-8 rounded-full border border-border px-6 py-3 text-sm font-medium transition hover:bg-secondary">Book another visit</button>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      <Group icon={Dog} title="Your pet">
        <Field label="Pet's name" err={errors.petName}><input className={input(errors.petName)} placeholder="e.g. Bruno" value={v.petName} onChange={set('petName')} /></Field>
        <div className="text-sm font-medium">Pet type
          <div className="mt-2 flex flex-wrap gap-2">
            {PETS.map(p => <button type="button" key={p} aria-pressed={v.petType === p} onClick={() => setV({ ...v, petType: p })} className={cn('rounded-full border px-4 py-2.5 text-sm transition', v.petType === p ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary/50')}>{p}</button>)}
          </div>
        </div>
        <Field label="Service" err={errors.service}>
          <select className={input(errors.service)} value={v.service} onChange={set('service')}><option value="">Choose a service</option>{services.map(x => <option key={x.id}>{x.title}</option>)}</select>
        </Field>
        <div className="text-sm font-medium">Preferred date and time<div className="mt-2"><DateTimePicker value={date} onChange={setDate} /></div>
          {errors.preferredDate && <span role="alert" className="mt-1.5 block text-xs font-normal text-destructive">{errors.preferredDate}</span>}</div>
      </Group>
      <Group icon={User} title="Your details">
        <Field label="Full name" err={errors.ownerName}><input autoComplete="name" className={input(errors.ownerName)} placeholder="Your name" value={v.ownerName} onChange={set('ownerName')} /></Field>
        <Field label="Phone number" err={errors.phone}><input type="tel" autoComplete="tel" className={input(errors.phone)} placeholder="+91 98xxx xxxxx" value={v.phone} onChange={set('phone')} /></Field>
        <Field label="Email (optional)" err={errors.email} className="md:col-span-2"><input type="email" autoComplete="email" className={input(errors.email)} placeholder="you@example.com" value={v.email} onChange={set('email')} /></Field>
        <Field label="Anything we should know?" className="md:col-span-2"><textarea rows={3} className={input()} placeholder="Symptoms, age, previous treatment…" value={v.message} onChange={set('message')} /></Field>
      </Group>
      <div className="flex flex-col items-start gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">We'll call to confirm. No payment needed now.</p>
        <button disabled={m.isPending} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-8 py-4 font-medium text-primary-foreground transition hover:bg-forest-deep disabled:opacity-60 sm:w-auto">
          {m.isPending ? <><Loader2 size={18} className="animate-spin" />Sending…</> : <>Request appointment <ArrowUpRight size={18} /></>}
        </button>
      </div>
    </form>
  );
}

export function Booking() {
  const { settings: s } = useSite();
  return (
    <section id="contact" className="py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHead eyebrow="Book an appointment" title={<>Let's take care of <em>them together.</em></>} intro="Tell us a little about your pet and pick a time that suits you. Our team will confirm your visit." />
          <Reveal delay={0.1} className="mt-10 space-y-3">
            <a href={telHref(s.phone)} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary"><Phone size={18} className="text-primary" /><span><span className="block text-xs text-muted-foreground">Prefer to call?</span>{s.phone}</span></a>
            <a href={waHref(s.whatsAppNumber)} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary"><MessageCircle size={18} className="text-primary" /><span><span className="block text-xs text-muted-foreground">Message us on</span>WhatsApp</span></a>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="rounded-[2rem] border border-border bg-card p-6 shadow-2xl shadow-forest-deep/5 md:p-10 lg:col-span-8"><BookingForm /></Reveal>
      </div>
    </section>
  );
}

export function Location() {
  const { settings: s } = useSite();
  return (
    <section id="visit" className="pb-20 md:pb-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="grid overflow-hidden rounded-[2rem] bg-forest-deep text-background lg:grid-cols-5">
          <div className="p-8 md:p-12 lg:col-span-2">
            <p className="eyebrow flex items-center gap-3 text-gold"><span className="h-px w-8 bg-gold" />Visit the clinic</p>
            <h2 className="font-display mt-5 text-4xl md:text-5xl">Vijay Nagar, <em className="text-gold">Indore.</em></h2>
            <ul className="mt-8 space-y-5 text-background/80">
              <li className="flex gap-4"><MapPin size={18} className="mt-1 shrink-0 text-gold" />{s.address}</li>
              <li className="flex gap-4"><Clock size={18} className="mt-1 shrink-0 text-gold" />{s.openingHours}</li>
              <li className="flex gap-4"><Phone size={18} className="mt-1 shrink-0 text-gold" /><a href={telHref(s.phone)} className="hover:text-background">{s.phone}</a></li>
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={mapLink(s.mapQuery)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 font-medium text-forest-deep transition hover:bg-background"><Navigation size={16} />Get Directions</a>
              <a href={waHref(s.whatsAppNumber)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-background/25 px-6 py-3.5 transition hover:border-background"><MessageCircle size={16} />WhatsApp</a>
            </div>
          </div>
          <iframe title="Map to the clinic" src={mapEmbed(s.mapQuery)} loading="lazy" className="h-80 w-full border-0 grayscale-[35%] lg:col-span-3 lg:h-full lg:min-h-[28rem]" />
        </Reveal>
      </div>
    </section>
  );
}
