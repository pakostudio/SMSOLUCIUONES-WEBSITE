import "server-only";
import { createDecipheriv } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

type AnySchemaSupabaseClient = SupabaseClient<any, any, any>;

type GoogleConnection = {
  calendar_id: string;
  secret_ciphertext: string;
  secret_iv: string;
  secret_tag: string;
};

type CalendarEventInput = {
  appointmentId: string;
  consultantId: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  attendeeEmail: string;
  attendeeName: string;
};

type BusyRange = { start: string; end: string };

function decryptRefreshToken(connection: GoogleConnection) {
  const encodedKey = process.env.INTEGRATION_ENCRYPTION_KEY;
  if (!encodedKey) throw new Error("Integration encryption key is missing.");
  const key = Buffer.from(encodedKey, "base64");
  if (key.byteLength !== 32) throw new Error("Integration encryption key must be 32 bytes.");

  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(connection.secret_iv, "base64"));
  decipher.setAuthTag(Buffer.from(connection.secret_tag, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(connection.secret_ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

async function getConnection(supabase: AnySchemaSupabaseClient, consultantId: string) {
  const { data, error } = await supabase
    .from("integration_tokens")
    .select("calendar_id, secret_ciphertext, secret_iv, secret_tag")
    .eq("consultant_id", consultantId)
    .eq("provider", "google")
    .eq("is_active", true)
    .single<GoogleConnection>();

  if (error || !data) throw new Error("Google Calendar is not connected for this consultant.");
  return data;
}

async function accessToken(connection: GoogleConnection) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("Google OAuth configuration is incomplete.");

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: decryptRefreshToken(connection),
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Google access token refresh failed.");
  const body = (await response.json()) as { access_token: string };
  return body.access_token;
}

export async function getGoogleBusyRanges(
  supabase: AnySchemaSupabaseClient,
  consultantId: string,
  timeMin: string,
  timeMax: string,
): Promise<BusyRange[]> {
  const connection = await getConnection(supabase, consultantId);
  const token = await accessToken(connection);
  const response = await fetch("https://www.googleapis.com/calendar/v3/freeBusy", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      timeMin,
      timeMax,
      timeZone: "America/Mexico_City",
      items: [{ id: connection.calendar_id }],
    }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Google Calendar availability check failed.");
  const body = (await response.json()) as { calendars?: Record<string, { busy?: BusyRange[] }> };
  return body.calendars?.[connection.calendar_id]?.busy ?? [];
}

export async function createGoogleCalendarEvent(supabase: AnySchemaSupabaseClient, input: CalendarEventInput) {
  const connection = await getConnection(supabase, input.consultantId);
  const token = await accessToken(connection);
  const endpoint = new URL(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(connection.calendar_id)}/events`);
  endpoint.searchParams.set("conferenceDataVersion", "1");
  endpoint.searchParams.set("sendUpdates", "all");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      summary: input.title,
      description: input.description,
      start: { dateTime: input.startsAt, timeZone: "America/Mexico_City" },
      end: { dateTime: input.endsAt, timeZone: "America/Mexico_City" },
      attendees: [{ email: input.attendeeEmail, displayName: input.attendeeName }],
      conferenceData: {
        createRequest: {
          requestId: input.appointmentId,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      extendedProperties: { private: { smAppointmentId: input.appointmentId } },
    }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("Google Calendar event creation failed.");
  return (await response.json()) as { id: string; htmlLink?: string; hangoutLink?: string };
}

export async function updateGoogleCalendarEvent(
  supabase: AnySchemaSupabaseClient,
  consultantId: string,
  eventId: string,
  startsAt: string,
  endsAt: string,
) {
  const connection = await getConnection(supabase, consultantId);
  const token = await accessToken(connection);
  const endpoint = new URL(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(connection.calendar_id)}/events/${encodeURIComponent(eventId)}`);
  endpoint.searchParams.set("sendUpdates", "all");
  const response = await fetch(endpoint, {
    method: "PATCH",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      start: { dateTime: startsAt, timeZone: "America/Mexico_City" },
      end: { dateTime: endsAt, timeZone: "America/Mexico_City" },
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Google Calendar event update failed.");
}

export async function deleteGoogleCalendarEvent(
  supabase: AnySchemaSupabaseClient,
  consultantId: string,
  eventId: string,
) {
  const connection = await getConnection(supabase, consultantId);
  const token = await accessToken(connection);
  const endpoint = new URL(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(connection.calendar_id)}/events/${encodeURIComponent(eventId)}`);
  endpoint.searchParams.set("sendUpdates", "all");
  const response = await fetch(endpoint, {
    method: "DELETE",
    headers: { authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok && response.status !== 404 && response.status !== 410) throw new Error("Google Calendar event cancellation failed.");
}
