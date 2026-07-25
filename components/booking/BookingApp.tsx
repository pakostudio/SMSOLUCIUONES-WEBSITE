"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { track } from "@/lib/analytics/events";

const meetingTypes = [
  { id: "11111111-1111-4111-8111-111111111111", name: "Sesión estratégica", duration: 60, detail: "Una conversación directiva para entender el reto y definir el siguiente paso." },
  { id: "22222222-2222-4222-8222-222222222222", name: "Exploración de proyecto", duration: 30, detail: "Revisión inicial de alcance, contexto y posibilidades de colaboración." },
];

const consultants = [
  { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", name: "Juan Bosco Sánchez-Mejorada", role: "Estrategia y dirección" },
  { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", name: "Pako Ayala", role: "Innovación y producto digital" },
];

type Slot = { startsAt: string; label: string };

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Mexico_City",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());

export function BookingApp({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState(0);
  const [meetingTypeId, setMeetingTypeId] = useState(meetingTypes[0].id);
  const [consultantId, setConsultantId] = useState(consultants[0].id);
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slot, setSlot] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState("");

  const selectedMeeting = useMemo(
    () => meetingTypes.find((item) => item.id === meetingTypeId) ?? meetingTypes[0],
    [meetingTypeId],
  );

  useEffect(() => {
    setIdempotencyKey(crypto.randomUUID());
  }, []);

  useEffect(() => {
    if (step !== 2 || !date) return;
    const controller = new AbortController();
    setLoadingSlots(true);
    setSlot("");

    const params = new URLSearchParams({
      consultantId,
      meetingTypeId,
      date,
      timeZone: "America/Mexico_City",
    });

    fetch(`/api/availability?${params}`, { signal: controller.signal })
      .then(async (response) => {
        const body = (await response.json()) as { slots?: Slot[]; message?: string };
        if (!response.ok) throw new Error(body.message ?? "No pudimos consultar la disponibilidad.");
        setSlots(body.slots ?? []);
        setMessage("");
      })
      .catch((error: Error) => {
        if (error.name !== "AbortError") {
          setSlots([]);
          setMessage(error.message);
        }
      })
      .finally(() => setLoadingSlots(false));

    return () => controller.abort();
  }, [consultantId, date, meetingTypeId, step]);

  const next = () => {
    if (step === 1) track("appointment_started");
    if (step === 2 && slot) track("appointment_slot_selected");
    setStep((value) => Math.min(value + 1, 3));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/appointments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        meetingTypeId,
        consultantId,
        startsAt: slot,
        name: form.get("name"),
        company: form.get("company"),
        email: form.get("email"),
        phone: form.get("phone"),
        reason: form.get("reason"),
        website: form.get("website"),
        idempotencyKey,
      }),
    });

    const body = (await response.json()) as { message?: string };
    if (response.ok) {
      setCompleted(true);
      track("appointment_completed");
    } else {
      setMessage(body.message ?? "No pudimos confirmar la cita. Intenta nuevamente.");
    }
    setSubmitting(false);
  };

  const canContinue = step === 0 || step === 1 || (step === 2 && Boolean(slot));

  if (completed) {
    return (
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[34rem] flex-col items-center justify-center px-6 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-cobalt text-white"><Check size={28} /></span>
        <p className="eyebrow mt-8">Solicitud confirmada</p>
        <h3 className="mt-4 max-w-lg text-3xl font-semibold tracking-[-0.04em] md:text-5xl">Tu conversación ya tiene un siguiente paso.</h3>
        <p className="mt-5 max-w-lg text-base leading-7 text-slate-600">Enviamos los datos de la cita y el enlace de gestión a tu correo.</p>
      </motion.div>
    );
  }

  return (
    <div className={`grid overflow-hidden rounded-[2rem] border border-line bg-white shadow-card ${compact ? "" : "lg:grid-cols-[0.38fr_0.62fr]"}`}>
      <aside className="relative overflow-hidden bg-[#0d347d] p-7 text-white md:p-10">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full border border-white/15" />
        <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border border-cyan-300/20" />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-200">Agenda SM</p>
        <h3 className="mt-4 text-3xl font-semibold tracking-[-0.045em]">Una sesión.<br />Un reto claro.</h3>
        <p className="mt-5 max-w-xs text-sm leading-6 text-blue-100">Disponibilidad en tiempo real y horarios en America/Mexico_City.</p>
        <ol className="relative mt-10 space-y-5">
          {["Tipo de reunión", "Consultor", "Fecha y hora", "Tus datos"].map((label, index) => (
            <li key={label} className={`flex items-center gap-3 text-sm transition-opacity ${step >= index ? "opacity-100" : "opacity-45"}`}>
              <span className={`grid h-8 w-8 place-items-center rounded-full border ${step > index ? "border-cyan-300 bg-cyan-300 text-cobalt" : step === index ? "border-white bg-white text-cobalt" : "border-white/40"}`}>
                {step > index ? <Check size={15} /> : index + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>
      </aside>

      <div className="flex min-h-[38rem] flex-col p-6 md:p-10">
        <div className="mb-8 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-cobalt">Paso {step + 1} de 4</span>
          <span className="text-xs text-slate-500">CDMX · UTC−6</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.25 }} className="flex-1">
            {step === 0 && (
              <fieldset>
                <legend className="text-2xl font-semibold tracking-[-0.035em]">¿Qué conversación necesitas?</legend>
                <div className="mt-7 grid gap-3">
                  {meetingTypes.map((item) => (
                    <label key={item.id} className={`cursor-pointer rounded-2xl border p-5 transition ${meetingTypeId === item.id ? "border-electric bg-blue-50/70 shadow-soft" : "border-line hover:border-blue-300"}`}>
                      <input className="sr-only" type="radio" name="meetingType" value={item.id} checked={meetingTypeId === item.id} onChange={() => setMeetingTypeId(item.id)} />
                      <span className="flex items-start justify-between gap-4">
                        <span>
                          <strong className="block text-base">{item.name}</strong>
                          <span className="mt-1.5 block text-sm leading-6 text-slate-600">{item.detail}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-cobalt"><Clock3 size={14} /> {item.duration} min</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <fieldset>
                <legend className="text-2xl font-semibold tracking-[-0.035em]">Elige con quién conversar</legend>
                <div className="mt-7 grid gap-3">
                  {consultants.map((item) => (
                    <label key={item.id} className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-5 transition ${consultantId === item.id ? "border-electric bg-blue-50/70 shadow-soft" : "border-line hover:border-blue-300"}`}>
                      <input className="sr-only" type="radio" name="consultant" value={item.id} checked={consultantId === item.id} onChange={() => setConsultantId(item.id)} />
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cobalt text-white"><UserRound size={20} /></span>
                      <span><strong className="block text-sm">{item.name}</strong><span className="mt-1 block text-xs text-slate-500">{item.role}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <div>
                <h4 className="text-2xl font-semibold tracking-[-0.035em]">Elige fecha y horario</h4>
                <label className="mt-7 block text-sm font-semibold text-slate-700">
                  Fecha
                  <span className="mt-2 flex items-center rounded-xl border border-line bg-white px-4">
                    <CalendarDays size={18} className="text-cobalt" />
                    <input className="w-full bg-transparent px-3 py-3.5 outline-none" type="date" min={today} value={date} onChange={(event) => setDate(event.target.value)} />
                  </span>
                </label>
                <div className="mt-6">
                  <span className="text-sm font-semibold text-slate-700">Horarios disponibles</span>
                  {loadingSlots ? (
                    <div className="mt-3 grid grid-cols-3 gap-2" aria-live="polite">{[0, 1, 2, 3, 4, 5].map((item) => <span key={item} className="h-11 animate-pulse rounded-xl bg-slate-100" />)}</div>
                  ) : slots.length ? (
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {slots.map((item) => (
                        <button key={item.startsAt} type="button" onClick={() => setSlot(item.startsAt)} className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${slot === item.startsAt ? "border-cobalt bg-cobalt text-white" : "border-line hover:border-blue-400"}`}>{item.label}</button>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 rounded-xl bg-mist p-4 text-sm leading-6 text-slate-600">{message || "No hay horarios disponibles para esta fecha. Prueba otro día."}</p>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <form id="booking-form" className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
                <h4 className="sm:col-span-2 text-2xl font-semibold tracking-[-0.035em]">Cuéntanos sobre ti</h4>
                <Field label="Nombre" name="name" autoComplete="name" required />
                <Field label="Empresa" name="company" autoComplete="organization" required />
                <Field label="Correo" name="email" type="email" autoComplete="email" required />
                <Field label="Teléfono" name="phone" type="tel" autoComplete="tel" required />
                <label className="sm:col-span-2 text-sm font-semibold text-slate-700">
                  Motivo de la reunión
                  <textarea name="reason" required minLength={10} rows={4} className="mt-2 w-full resize-none rounded-xl border border-line px-4 py-3 outline-none transition focus:border-electric" placeholder="Describe brevemente el reto u oportunidad." />
                </label>
                <input className="hidden" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />
                <div className="sm:col-span-2 rounded-xl bg-mist p-4 text-xs leading-5 text-slate-600">
                  {selectedMeeting.name} · {selectedMeeting.duration} min. Al confirmar aceptas el tratamiento de tus datos conforme al aviso de privacidad.
                </div>
                {message && <p className="sm:col-span-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-900" role="alert">{message}</p>}
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <button type="button" onClick={() => setStep((value) => Math.max(value - 1, 0))} disabled={step === 0} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 disabled:opacity-0"><ArrowLeft size={16} /> Atrás</button>
          {step < 3 ? (
            <button type="button" onClick={next} disabled={!canContinue} className="btn-primary disabled:cursor-not-allowed disabled:opacity-40">Continuar <ArrowRight size={16} /></button>
          ) : (
            <button type="submit" form="booking-form" disabled={submitting} className="btn-primary disabled:opacity-50">{submitting ? "Confirmando…" : "Confirmar cita"} <ArrowRight size={16} /></button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string }) {
  return (
    <label className="text-sm font-semibold text-slate-700">
      {label}
      <input name={name} type={type} className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none transition focus:border-electric" {...props} />
    </label>
  );
}
