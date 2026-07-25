import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { encryptIntegrationSecret, verifyOAuthState } from "@/lib/integration-crypto";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const fail = (reason: string) => NextResponse.redirect(`${baseUrl}/admin/configuracion?google=error&reason=${encodeURIComponent(reason)}`);
  const admin = await getAdmin().catch(() => null);
  if (!admin) return fail("Sesión no autorizada");
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) return fail("Respuesta OAuth incompleta");

  try {
    const payload = verifyOAuthState(state);
    if (payload.adminId !== admin.user.id) throw new Error("OAuth user mismatch.");
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;
    if (!clientId || !clientSecret || !redirectUri) throw new Error("Google OAuth configuration is incomplete.");

    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) throw new Error("Google token exchange failed.");
    const token = (await tokenResponse.json()) as { refresh_token?: string };
    if (!token.refresh_token) throw new Error("Google did not return a refresh token.");

    const encrypted = encryptIntegrationSecret(token.refresh_token);
    const supabase = createServiceClient();
    const { error } = await supabase.from("integration_tokens").upsert({
      consultant_id: payload.consultantId,
      provider: "google",
      calendar_id: "primary",
      ...encrypted,
      is_active: true,
    }, { onConflict: "consultant_id,provider" });
    if (error) throw error;
    await supabase.from("activity_logs").insert({ actor_id: admin.user.id, action: "connect", entity_type: "integration_tokens", entity_id: payload.consultantId, metadata: { provider: "google" } });
    return NextResponse.redirect(`${baseUrl}/admin/configuracion?google=connected`);
  } catch (error) {
    console.error("google_oauth_callback_failed", { error: error instanceof Error ? error.message : "unknown" });
    return fail("No fue posible conectar Google Calendar");
  }
}
