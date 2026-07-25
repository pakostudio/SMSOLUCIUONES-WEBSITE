"use client";

import { CalendarDays, Check, Clock3, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics/events";

type Appointment = {
  starts_at: string;
  ends_at: string;
  status: string;
  consultant_id: string;
  meeting_type_id: string;
  consultants: { display_name: string } | { display_name: string }[];
  meeting_types: { name: string; duration_minutes: number } | { name: string; duration_minutes: number }[];
};

type Slot = { startsAt: string; label: string };

export function ManageAppointment({ token }: { token: string }) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [message, setMessage] = useState("Consultando tu cita…");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const response = await fetch(`/api/appointments/${token}`, { cache: "no-store" });
    const body = (await response.json()) as { appointment?: Appointment; message?: string };
    setAppointment(body.appointment ?? null);
    setMessage(body.message ?? "");
  };

  useEffect(() => {
    void load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!date || !appointment) return;
    const params = new URLSearchParams({
      consultantId: appointment.consultant_id,
      meetingTypeId: appointment.meeting_type_id,
      date,
      timeZone: "America/Mexico_City",
    });
    fetch(`/api/availability?${params}`)
      .then((response) => response.json())
      .then((body: { slots?: Slot[]; message?: string }) => {
        setSlots(body.slots ?? []);
        setMessage(body.message ?? "");
      });
  }, [appointment, date]);

  const cancel = async () => {
    if (!window.confirm("¿Confirmas que deseas cancelar la cita?")) return;
    setBusy(true);
    const response = await fetch(`/api/appointments/${token}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "cancel" }),
    });
    const body = (await response.json()) as { message?: string };
    setMessage(body.message ?? (response.ok ? "Tu cita fue cancelada." : "No pudimos cancelar la cita."));
    if (response.ok) {
      track("appointment_cancelled");
      await load();
    }
    setBusy(false);
  };

  const reschedule = async (startsAt: string) => {
    setBusy(true);
    const response = await fetch(`/api/appointments/${token}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "reschedule", startsAt }),
    });
    const body = (await response.json()) as { message?: string };
    setMessage(body.message ?? (response.ok ? "Tu cita fue reprogramada." : "No pudimos cambiar el horario."));
    if (response.ok) {
      setSlots([]);
      setDate("");
      await load();
    }
    setBusy(false);
  };

  if (!appointment) return <div className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-slate-600 shadow-soft">{message}</div>;
  const consultant = Array.isArray(appointment.consultants) ? appointment.consultants[0] : appointment.consultants;
  const meeting = Array.isArray(appointment.meeting_types) ? appointment.meeting_types[0] : appointment.meeting_types;
  const cancelled = appointment.status === "cancelled";

  return (
    <div className="overflow-hidden rounded-[2rem] border border-line bg-white shadow-card">
      <div className="bg-[#0d347d] p-7 text-white md:p-9"><p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-200">Gestiona tu cita</p><h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em]">{cancelled ? "Cita cancelada" : meeting?.name}</h1></div>
      <div className="p-7 md:p-9">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-mist p-4"><span className="flex items-center gap-2 text-xs font-bold text-cobalt"><CalendarDays size={15} /> Fecha</span><p className="mt-2 text-sm">{new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(appointment.starts_at))}</p></div>
          <div className="rounded-xl bg-mist p-4"><span className="flex items-center gap-2 text-xs font-bold text-cobalt"><Clock3 size={15} /> Consultor</span><p className="mt-2 text-sm">{consultant?.display_name}</p></div>
        </div>
        {message && <p className="mt-5 rounded-xl bg-blue-50 p-4 text-sm text-cobalt" role="status">{message}</p>}
        {!cancelled && (
          <>
            <div className="mt-8 border-t border-line pt-7">
              <h2 className="font-semibold">Reprogramar</h2>
              <input type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDate(event.target.value)} className="mt-4 rounded-xl border border-line px-4 py-3" />
              {slots.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{slots.map((slot) => <button disabled={busy} onClick={() => reschedule(slot.startsAt)} key={slot.startsAt} className="rounded-xl border border-line px-3 py-3 text-sm font-semibold hover:border-cobalt hover:text-cobalt">{slot.label}</button>)}</div>}
            </div>
            <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
              <span className="inline-flex items-center gap-2 text-xs text-slate-500"><Check size={14} /> Horario CDMX</span>
              <button disabled={busy} onClick={cancel} className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"><XCircle size={16} /> Cancelar cita</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
