import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createServiceClient, hasSupabaseConfig } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const authorization = request.headers.get("authorization");
  if (!process.env.CRON_SECRET || authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ message: "No autorizado." }, { status: 401 });
  }
  if (!hasSupabaseConfig() || !process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return NextResponse.json({ message: "Recordatorios no configurados." }, { status: 503 });
  }

  const supabase = createServiceClient();
  const now = Date.now();
  const in25Hours = new Date(now + 25 * 60 * 60_000).toISOString();
  const { data, error } = await supabase
    .from("appointments")
    .select("id,starts_at,email,contact_name,meet_url,reminder_24h_sent_at,reminder_1h_sent_at")
    .eq("status", "confirmed")
    .gt("starts_at", new Date(now).toISOString())
    .lt("starts_at", in25Hours);
  if (error) return NextResponse.json({ message: "No fue posible consultar recordatorios." }, { status: 500 });

  const resend = new Resend(process.env.RESEND_API_KEY);
  let sent = 0;
  for (const appointment of data ?? []) {
    const minutes = (new Date(appointment.starts_at).getTime() - now) / 60_000;
    const kind = minutes <= 75 && !appointment.reminder_1h_sent_at ? "1h" : minutes <= 25 * 60 && !appointment.reminder_24h_sent_at ? "24h" : null;
    if (!kind) continue;
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: appointment.email,
      subject: `Recordatorio: tu sesión con SM Soluciones es ${kind === "1h" ? "en una hora" : "mañana"}`,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#071b3a"><p>Hola ${escapeHtml(appointment.contact_name)},</p><p>Te recordamos tu sesión del ${new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(appointment.starts_at))}.</p>${appointment.meet_url ? `<p><a href="${encodeURI(appointment.meet_url)}">Entrar a Google Meet</a></p>` : ""}</div>`,
    });
    await supabase.from("appointments").update({ [kind === "1h" ? "reminder_1h_sent_at" : "reminder_24h_sent_at"]: new Date().toISOString() }).eq("id", appointment.id);
    sent += 1;
  }
  return NextResponse.json({ sent });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] ?? character);
}
