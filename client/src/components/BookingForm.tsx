import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { addDays, format, isSameDay } from 'date-fns';
import { ArrowLeft, ArrowRight, Check, Loader2, Phone, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { appointmentSchema, requestAppointment } from '@/lib/api';
import { useSite } from '../lib/site';
import { SPECIES, SpeciesIcon } from '../lib/icons';
import { BookingSuccess, type Booked } from './BookingSuccess';

const STEPS = ['Owner & Pet', 'Service & Reason', 'Date & Slot'];
const empty = { phone: '', ownerName: '', email: '', petType: 'Dog', petName: '', petBreed: '', service: '', message: '' };
type V = typeof empty;
const box = (err?: string) => cn('mt-2 w-full rounded-2xl border bg-muted/40 px-4 py-3.5 text-[15px] outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/10', err ? 'border-destructive' : 'border-border');
const lbl = 'block text-xs font-semibold uppercase tracking-wider text-foreground/80';
const noConsent = { waUpdates: false, waOffers: false };

function Consent({ c, setC }: { c: typeof noConsent; setC: (c: typeof noConsent) => void }) {
  const row = 'flex items-start gap-3 rounded-2xl border border-border bg-muted/40 p-4 text-sm leading-snug';
  return (
    <fieldset className="mt-6 space-y-3">
      <legend className="sr-only">WhatsApp messages</legend>
      <label className={row}>
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-primary" checked={c.waUpdates} onChange={e => setC({ ...c, waUpdates: e.target.checked })} />
        <span><b>Send me my appointment updates on WhatsApp.</b><span className="block text-xs text-muted-foreground">Confirmations and a short follow-up after your visit.</span></span>
      </label>
      <label className={row}>
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-primary" checked={c.waOffers} onChange={e => setC({ ...c, waOffers: e.target.checked })} />
        <span><b>Send me occasional offers on WhatsApp.</b><span className="block text-xs text-muted-foreground">Optional. Reply STOP at any time to unsubscribe.</span></span>
      </label>
    </fieldset>
  );
}

const Err = ({ e }: { e?: string }) => (e ? <span role="alert" className="mt-1.5 block text-xs text-destructive">{e}</span> : null);

function Stepper({ step }: { step: number }) {
  return (
    <ol className="mb-8 flex items-center gap-2">
      {STEPS.map((t, k) => (
        <li key={t} className={cn('flex items-center gap-2', k < STEPS.length - 1 && 'flex-1')}>
          <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold transition', k < step ? 'bg-primary text-primary-foreground' : k === step ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' : 'bg-muted text-muted-foreground')}>{k < step ? <Check size={16} /> : k + 1}</span>
          <span className={cn('hidden text-sm font-medium sm:block', k <= step ? 'text-primary' : 'text-muted-foreground')}>{t}</span>
          {k < STEPS.length - 1 && <span className={cn('h-0.5 flex-1 rounded', k < step ? 'bg-primary' : 'bg-border')} />}
        </li>
      ))}
    </ol>
  );
}

function StepOwner({ v, set, errors }: { v: V; set: (p: Partial<V>) => void; errors: Record<string, string> }) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-muted/30 p-5">
        <label className={lbl}>Mobile number (10 digits) *
          <div className={cn(box(errors.phone), 'flex items-center gap-2 bg-background')}><Phone size={16} className="text-muted-foreground" /><span className="text-muted-foreground">+91</span>
            <input inputMode="numeric" autoComplete="tel" maxLength={10} className="w-full bg-transparent font-mono tracking-wider outline-none" placeholder="Enter 10-digit mobile number" value={v.phone} onChange={e => set({ phone: e.target.value.replace(/\D/g, '') })} />
          </div></label><Err e={errors.phone} />
      </div>
      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider"><User size={16} className="text-primary" />Owner & pet registration</p>
      <div className="grid gap-5 md:grid-cols-2">
        <label className={lbl}>Pet parent / owner name *<input autoComplete="name" className={box(errors.ownerName)} placeholder="e.g. Rohit Sharma" value={v.ownerName} onChange={e => set({ ownerName: e.target.value })} /><Err e={errors.ownerName} /></label>
        <label className={lbl}>Email (optional)<input type="email" className={box(errors.email)} placeholder="you@example.com" value={v.email} onChange={e => set({ email: e.target.value })} /><Err e={errors.email} /></label>
      </div>
      <div>
        <p className={lbl}>Select pet species *</p>
        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {SPECIES.map(name => {
            const on = v.petType === name;
            return (
              <button type="button" key={name} aria-pressed={on} onClick={() => set({ petType: name })}
                className={cn('group flex flex-col items-center gap-2 rounded-2xl border bg-card px-2 py-3.5 text-xs font-medium transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md', on ? 'border-primary bg-secondary/60 text-forest-deep shadow-md ring-2 ring-coral/50' : 'border-border text-foreground/80')}>
                <span className={cn('grid h-11 w-11 place-items-center rounded-full transition', on ? 'bg-primary text-coral' : 'bg-secondary text-primary group-hover:bg-primary/10')}><SpeciesIcon name={name} className="h-7 w-7" /></span>
                <span className="w-full truncate">{name}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <label className={lbl}>Pet name *<input className={box(errors.petName)} placeholder="e.g. Bruno, Sheru, Luna, Coco" value={v.petName} onChange={e => set({ petName: e.target.value })} /><Err e={errors.petName} /></label>
        <label className={lbl}>Breed (optional)<input className={box()} placeholder="e.g. Labrador Retriever" value={v.petBreed} onChange={e => set({ petBreed: e.target.value })} /></label>
      </div>
    </div>
  );
}

function StepService({ v, set, errors }: { v: V; set: (p: Partial<V>) => void; errors: Record<string, string> }) {
  const { services } = useSite();
  return (
    <div className="space-y-6">
      <div>
        <p className={lbl}>Choose a service *</p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {services.map(x => (
            <button type="button" key={x.id} onClick={() => set({ service: x.title })} className={cn('flex items-center justify-between gap-3 rounded-2xl border-2 bg-card p-4 text-left text-sm transition hover:shadow-md', v.service === x.title ? 'border-primary bg-primary/5' : 'border-border')}>
              <span className="min-w-0"><span className="block font-semibold">{x.title}</span><span className="block truncate text-xs text-muted-foreground">{x.category}</span></span>
              <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border-2', v.service === x.title ? 'border-primary bg-primary text-primary-foreground' : 'border-border')}>{v.service === x.title && <Check size={12} />}</span>
            </button>
          ))}
        </div><Err e={errors.service} />
      </div>
      <label className={lbl}>Specific reason / symptoms<textarea rows={4} className={box()} placeholder="e.g. vomiting since morning, vaccination due, skin itching…" value={v.message} onChange={e => set({ message: e.target.value })} /></label>
    </div>
  );
}

function StepSlot({ date, setDate, slot, setSlot, errors }: { date?: Date; setDate: (d: Date) => void; slot: string; setSlot: (s: string) => void; errors: Record<string, string> }) {
  const { slots, holidays, taken } = useSite();
  const days = useMemo(() => Array.from({ length: 14 }, (_, k) => addDays(new Date(), k)).filter(d => !holidays.some(h => h.date.slice(0, 10) === format(d, 'yyyy-MM-dd'))), [holidays]);
  const now = new Date();
  return (
    <div className="space-y-6">
      <div>
        <p className={lbl}>Pick a date *</p>
        <div className="-mx-1 mt-3 flex gap-2.5 overflow-x-auto px-1 pb-2">
          {days.map(d => {
            const on = date && isSameDay(d, date);
            return (
              <button type="button" key={d.toISOString()} onClick={() => { setDate(d); setSlot(''); }} className={cn('flex w-16 shrink-0 flex-col items-center rounded-2xl border-2 py-3 transition', on ? 'border-primary bg-primary text-primary-foreground shadow-lg' : 'border-border bg-card hover:border-primary/50')}>
                <span className="text-[11px] uppercase opacity-80">{format(d, 'EEE')}</span><span className="text-xl font-bold">{format(d, 'd')}</span><span className="text-[11px] opacity-80">{format(d, 'MMM')}</span>
              </button>
            );
          })}
        </div><Err e={errors.date} />
      </div>
      <div>
        <p className={lbl}>Pick a 1-hour slot *</p>
        {!slots.length && <p className="mt-3 text-sm text-muted-foreground">No slots are open right now — please call or WhatsApp us.</p>}
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {slots.map(s => {
            const [h, m] = s.startTime.split(':').map(Number);
            const past = !!date && isSameDay(date, now) && h * 60 + m <= now.getHours() * 60 + now.getMinutes();
            const full = !!date && taken.includes(new Date(new Date(date).setHours(h, m, 0, 0)).toISOString());
            return (
              <button type="button" key={s.id} disabled={!date || past || full} onClick={() => setSlot(s.id)} className={cn('rounded-2xl border px-3 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40', slot === s.id ? 'border-primary bg-primary text-primary-foreground shadow-lg ring-2 ring-coral/50' : 'border-border bg-card hover:border-primary/50')}>
                {s.label}{full && <span className="block text-[10px] font-normal uppercase tracking-wider">Booked</span>}
              </button>
            );
          })}
        </div><Err e={errors.timeSlot} />
      </div>
    </div>
  );
}

export function BookingForm() {
  const { slots } = useSite();
  const [step, setStep] = useState(0);
  const [v, setV] = useState(empty);
  const [date, setDate] = useState<Date>();
  const [slotId, setSlotId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [booked, setBooked] = useState<Booked | null>(null);
  const [consent, setConsent] = useState(noConsent);
  const set = (p: Partial<V>) => setV(x => ({ ...x, ...p }));
  const m = useMutation({ mutationFn: (data: ReturnType<typeof appointmentSchema.parse>) => requestAppointment({ data }), onError: e => toast.error(e.message) });

  const check = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = 'Enter a valid 10-digit mobile number';
      if (v.ownerName.trim().length < 2) e.ownerName = 'Please enter your name';
      if (!v.petName.trim()) e.petName = "Enter your pet's name";
      if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Enter a valid email';
    }
    if (s === 1 && !v.service) e.service = 'Pick a service';
    if (s === 2) { if (!date) e.date = 'Pick a date'; if (!slotId) e.timeSlot = 'Pick a time slot'; }
    setErrors(e);
    return !Object.keys(e).length;
  };
  const next = () => { if (check(step)) setStep(step + 1); };
  const submit = () => {
    if (!check(2) || !date) return;
    const slot = slots.find(s => s.id === slotId);
    if (!slot) { setSlotId(''); setErrors({ timeSlot: 'Pick a time slot' }); return; }
    const [h, mm] = slot.startTime.split(':').map(Number);
    const when = new Date(date); when.setHours(h, mm, 0, 0);
    const data = { ...v, ...consent, phone: v.phone, preferredDate: when.toISOString(), timeSlot: slot.label };
    m.mutate(appointmentSchema.parse(data), { onSuccess: r => setBooked({ ...data, id: r.id, when }) });
  };
  const reset = () => { setBooked(null); setConsent(noConsent); setV(empty); setDate(undefined); setSlotId(''); setStep(0); m.reset(); };

  if (booked) return <BookingSuccess b={booked} onAgain={reset} />;
  return (
    <div>
      <Stepper step={step} />
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Step {step + 1}: {['Patient verification', 'What brings you in', 'Choose your visit'][step]}</p>
      <h3 className="font-display mt-1 text-2xl text-forest-deep md:text-3xl">{['Enter mobile number & select pet', 'Service & reason for visit', 'Pick a date & time slot'][step]}</h3>
      <div className="mt-6">
        {step === 0 && <StepOwner v={v} set={set} errors={errors} />}
        {step === 1 && <StepService v={v} set={set} errors={errors} />}
        {step === 2 && <><StepSlot date={date} setDate={setDate} slot={slotId} setSlot={setSlotId} errors={errors} /><Consent c={consent} setC={setConsent} /></>}
      </div>
      <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
        {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium transition hover:bg-muted"><ArrowLeft size={16} />Back</button> : <span className="text-xs text-muted-foreground">No payment needed now.</span>}
        {step < 2
          ? <button type="button" onClick={next} className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90">Continue<ArrowRight size={16} /></button>
          : <button type="button" onClick={submit} disabled={m.isPending} className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90 disabled:opacity-60">{m.isPending ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}Confirm booking</button>}
      </div>
    </div>
  );
}
