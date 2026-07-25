import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createGoogleCalendarEvent, getGoogleBusyRanges } from "@/lib/calendar/google";
import { sendAppointmentConfirmation } from "@/lib/email/appointments";
import { enforceRateLimit, requestFingerprint } from "@/lib/rate-limit";
import { createServiceClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { appointmentSchema } from "@/lib/validation/appointments";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = appointmentSchema.extend({ idempotencyKey: appointmentSchema.shape.meetingTypeId.optional() }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Revisa los datos de la cita." }, { status: 400 });
  if (!hasSupabaseConfig()) return NextResponse.json({ message: "La agenda aún no está conectada. Escríbenos a ventas@sm-soluciones.mx." }, { status: 503 });

  const supabase = createServiceClient();
  const fingerprint = requestFingerprint(request);

  try {
    const allowed = await enforceRateLimit(supabase, fingerprint, "appointment", 6, 3600);
    if (!allowed) return NextResponse.json({ message: "Alcanzaste el límite temporal de intentos." }, { status: 429 });

    const { data: meetingType, error: meetingError } = await supabase
      .from("meeting_types")
      .select("name, duration_minutes")
      .eq("id", parsed.data.meetingTypeId)
      .eq("is_active", true)
      .single<{ name: string; duration_minutes: number }>();
    if (meetingError || !meetingType) return NextResponse.json({ message: "El tipo de reunión no está disponible." }, { status: 409 });

    const { data: consultant, error: consultantError } = await supabase
      .from("consultants")
      .select("display_name")
      .eq("id", parsed.data.consultantId)
      .eq("is_active", true)
      .single<{ display_name: string }>();
    if (consultantError || !consultant) return NextResponse.json({ message: "El consultor no está disponible." }, { status: 409 });

    const startsAt = new Date(parsed.data.startsAt);
    const endsAt = new Date(startsAt.getTime() + meetingType.duration_minutes * 60_000);
    if (startsAt.getTime() < Date.now() + 15 * 60_000) return NextResponse.json({ message: "El horario seleccionado ya no está disponible." }, { status: 409 });

    const busy = await getGoogleBusyRanges(supabase, parsed.data.consultantId, startsAt.toISOString(), endsAt.toISOString());
    if (busy.length) return NextResponse.json({ message: "Ese horario acaba de ocuparse. Elige otro." }, { status: 409 });

    const managementToken = randomBytes(32).toString("base64url");
    const secret = process.env.APPOINTMENT_TOKEN_SECRET;
    if (!secret) throw new Error("Appointment token secret is missing.");
    const tokenHash = createHash("sha256").update(`${secret}:${managementToken}`).digest("hex");

    const { website: _, ...appointment } = parsed.data;
    const { data: created, error: createError } = await supabase.rpc("create_appointment_atomic", {
      p_meeting_type_id: appointment.meetingTypeId,
      p_consultant_id: appointment.consultantId,
      p_starts_at: startsAt.toISOString(),
      p_ends_at: endsAt.toISOString(),
      p_contact_name: appointment.name,
      p_company: appointment.company,
      p_email: appointment.email,
      p_phone: appointment.phone,
      p_reason: appointment.reason,
      p_management_token_hash: tokenHash,
      p_ip_hash: fingerprint,
      p_idempotency_key: appointment.idempotencyKey ?? crypto.randomUUID(),
    });

    if (createError) {
      const conflict = createError.code === "23P01" || createError.message.includes("already reserved");
      return NextResponse.json({ message: conflict ? "Ese horario acaba de ocuparse. Elige otro." : "No pudimos reservar el horario." }, { status: conflict ? 409 : 500 });
    }

    const appointmentId = String(created);
    try {
      const calendar = await createGoogleCalendarEvent(supabase, {
        appointmentId,
        consultantId: appointment.consultantId,
        title: `${meetingType.name} · ${appointment.company}`,
        description: `Motivo: ${appointment.reason}`,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        attendeeEmail: appointment.email,
        attendeeName: appointment.name,
      });

      const { error: updateError } = await supabase.from("appointments").update({
        status: "confirmed",
        google_event_id: calendar.id,
        google_event_url: calendar.htmlLink ?? null,
        meet_url: calendar.hangoutLink ?? null,
        synced_at: new Date().toISOString(),
      }).eq("id", appointmentId);
      if (updateError) throw updateError;

      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
      try {
        await sendAppointmentConfirmation({
          to: appointment.email,
          name: appointment.name,
          startsAt: startsAt.toISOString(),
          consultantName: consultant.display_name,
          meetUrl: calendar.hangoutLink,
          managementUrl: `${baseUrl}/citas/${managementToken}`,
        });
      } catch (emailError) {
        console.error("appointment_email_failed", { appointmentId, error: emailError instanceof Error ? emailError.message : "unknown" });
      }

      return NextResponse.json({ id: appointmentId, status: "confirmed" }, { status: 201 });
    } catch (calendarError) {
      await supabase.from("appointments").update({ status: "pending_sync" }).eq("id", appointmentId);
      console.error("appointment_calendar_failed", { appointmentId, error: calendarError instanceof Error ? calendarError.message : "unknown" });
      return NextResponse.json({ message: "El horario quedó apartado, pero falta confirmar el calendario. Nuestro equipo te contactará." }, { status: 503 });
    }
  } catch (error) {
    console.error("appointment_failed", { error: error instanceof Error ? error.message : "unknown" });
    return NextResponse.json({ message: "No pudimos completar la cita." }, { status: 500 });
  }
}
