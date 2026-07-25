import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE } from "@/lib/admin-auth";
import { createServiceClient, hasSupabaseConfig } from "@/lib/supabase/server";

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8).max(200) });

export async function POST(request: Request) {
  if (!hasSupabaseConfig()) return NextResponse.json({ message: "Supabase Auth aún no está configurado." }, { status: 503 });
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Credenciales no válidas." }, { status: 400 });

  const allowlist = (process.env.ADMIN_EMAIL_ALLOWLIST ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
  if (allowlist.length && !allowlist.includes(parsed.data.email.toLowerCase())) {
    return NextResponse.json({ message: "Esta cuenta no tiene acceso al panel." }, { status: 403 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.session) return NextResponse.json({ message: "Correo o contraseña incorrectos." }, { status: 401 });

  const { data: profile } = await supabase.from("admin_profiles").select("is_active").eq("user_id", data.user.id).eq("is_active", true).maybeSingle();
  if (!profile) return NextResponse.json({ message: "El usuario no tiene un perfil administrativo activo." }, { status: 403 });

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.min(data.session.expires_in, 3600),
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
