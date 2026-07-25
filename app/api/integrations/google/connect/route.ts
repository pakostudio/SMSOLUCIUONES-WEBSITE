import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { createOAuthState } from "@/lib/integration-crypto";

export async function GET(request: Request) {
  const admin = await getAdmin().catch(() => null);
  if (!admin || !["owner", "editor"].includes(admin.role)) return NextResponse.json({ message: "No autorizado." }, { status: 401 });
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !redirectUri) return NextResponse.json({ message: "Google OAuth no está configurado." }, { status: 503 });
  const consultantId = new URL(request.url).searchParams.get("consultantId");
  if (!consultantId || !/^[0-9a-f-]{36}$/i.test(consultantId)) return NextResponse.json({ message: "Consultor no válido." }, { status: 400 });

  const state = createOAuthState({ consultantId, adminId: admin.user.id });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    scope: "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.readonly",
    state,
  }).toString();
  return NextResponse.redirect(url);
}
