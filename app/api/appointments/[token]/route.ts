import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteGoogleCalendarEvent, getGoogleBusyRanges, updateGoogleCalendarEvent } from "@/lib/calendar/google";
import { enforceRateLimit, requestFingerprint } from "@/lib/rate-limit";
import { createServiceClient, hasSupabaseConfig } from "@/lib/supabase/server";

const changeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("cancel"), reason: z.string().trim().max(500).optional() }),
  z.object({ action: z.literal("reschedule"), startsAt: z.string().datetime({ offset: true }) }),
]);

function tokenHash(token: string) {
  const secret = process.env.APPOINTMENT_TOKEN_SECRET;
  if (!secret) throw new Error("Appointment token secret is missing.");
  return createHash("sha256").update(`${secret}:${token}`).digest("hex");
}

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!hasSupabaseConfig()) return NextResponse.json({ message: "Agenda no configurada." }, { status: 503 });
  const { token } = await params;
  if (token.length < 32 || token.length > 100) return NextResponse.json({ message: "Enlace no válido." }, { status: 404 });
  const supabase = createServiceClient();
  const allowed = await enforceRateLimit(supabase, requestFingerprint(request), "appointment_manage", 20, 3600);
  if (!allowed) return NextResponse.json({ message: "Demasiados intentos." }, { status: 429 });

  const { data, error } = await supabase
    .from("appointments")
    .select("id,starts_at,ends_at,status,consultant_id,meeting_type_id,consultants(display_name),meeting_types(name,duration_minutes)")
    .eq("management_token_hash", tokenHash(token))
    .single();
  if (error || !data) return NextResponse.json({ message: "La cita no existe o el enlace expiró." }, { status: 404 });
  return NextResponse.json({ appointment: data }, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ token: string }> }) {
  if (!hasSupabaseConfig()) return NextResponse.json({ message: "Agenda no configurada." }, { status: 503 });
  const parsed = changeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Solicitud no válida." }, { status: 400 });
  const { token } = await params;
  const supabase = createServiceClient();
  const allowed = await enforceRateLimit(supabase, requestFingerprint(request), "appointment_change", 8, 3600);
  if (!allowed) return NextResponse.json({ message: "Demasiados intentos." }, { status: 429 });

  const { data: appointment, error } = await supabase
    .from("appointments")
    .select("id,starts_at,ends_at,status,consultant_id,meeting_type_id,google_event_id,meeting_types(duration_minutes)")
    .eq("management_token_hash", tokenHash(token))
    .single();
  if (error || !appointment) return NextResponse.json({ message: "La cita no existe o el enlace expiró." }, { status: 404 });
  if (appointment.status === "cancelled") return NextResponse.json({ message: "La cita ya fue cancelada." }, { status: 409 });

  if (parsed.data.action === "cancel") {
    const { error: cancelError } = await supabase.from("appointments").update({
      status: "cancelled",
      cancellation_reason: parsed.data.reason || "Cancelada por el cliente",
    }).eq("id", appointment.id);
    if (cancelError) return NextResponse.json({ message: "No pudimos cancelar la cita." }, { status: 500 });
    if (appointment.google_event_id) {
      try {
        await deleteGoogleCalendarEvent(supabase, appointment.consultant_id, appointment.google_event_id);
      } catch (calendarError) {
        console.error("calendar_cancel_failed", { appointmentId: appointment.id, error: calendarError instanceof Error ? calendarError.message : "unknown" });
      }
    }
    return NextResponse.json({ status: "cancelled" });
  }

  const startsAt = new Date(parsed.data.startsAt);
  const meetingType = appointment.meeting_types as unknown as { duration_minutes: number };
  const endsAt = new Date(startsAt.getTime() + meetingType.duration_minutes * 60_000);
  if (startsAt.getTime() < Date.now() + 15 * 60_000) return NextResponse.json({ message: "El nuevo horario debe ser futuro." }, { status: 409 });
  const busy = await getGoogleBusyRanges(supabase, appointment.consultant_id, startsAt.toISOString(), endsAt.toISOString());
  if (busy.length) return NextResponse.json({ message: "El nuevo horario ya no está disponible." }, { status: 409 });

  const { error: updateError } = await supabase.rpc("reschedule_appointment_atomic", {
    p_appointment_id: appointment.id,
    p_starts_at: startsAt.toISOString(),
    p_ends_at: endsAt.toISOString(),
  });
  if (updateError) return NextResponse.json({ message: "El nuevo horario ya no está disponible." }, { status: 409 });

  if (appointment.google_event_id) {
    try {
      await updateGoogleCalendarEvent(supabase, appointment.consultant_id, appointment.google_event_id, startsAt.toISOString(), endsAt.toISOString());
      await supabase.from("appointments").update({ status: "confirmed", synced_at: new Date().toISOString() }).eq("id", appointment.id);
    } catch (calendarError) {
      await supabase.from("appointments").update({ status: "pending_sync" }).eq("id", appointment.id);
      return NextResponse.json({ message: "Guardamos el cambio, pero la sincronización del calendario está pendiente." }, { status: 503 });
    }
  }
  return NextResponse.json({ status: "confirmed", startsAt: startsAt.toISOString() });
}
