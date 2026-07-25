import "server-only";
import { Resend } from "resend";

type ConfirmationInput = {
  to: string;
  name: string;
  startsAt: string;
  consultantName: string;
  meetUrl?: string | null;
  managementUrl: string;
};

export async function sendAppointmentConfirmation(input: ConfirmationInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Resend configuration is incomplete.");

  const date = new Intl.DateTimeFormat("es-MX", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "America/Mexico_City",
  }).format(new Date(input.startsAt));

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from,
    to: input.to,
    subject: "Tu sesión con SM Soluciones está confirmada",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#071b3a">
        <p style="color:#103c8f;font-weight:700">SM SOLUCIONES</p>
        <h1 style="font-size:28px;line-height:1.2">Tu sesión está confirmada.</h1>
        <p>Hola ${escapeHtml(input.name)},</p>
        <p>Te esperamos el <strong>${escapeHtml(date)}</strong> con ${escapeHtml(input.consultantName)}.</p>
        ${input.meetUrl ? `<p><a href="${encodeURI(input.meetUrl)}">Entrar a Google Meet</a></p>` : ""}
        <p><a href="${encodeURI(input.managementUrl)}">Reprogramar o cancelar la cita</a></p>
      </div>
    `,
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[character] ?? character);
}
