import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation/appointments";
import { createServiceClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { enforceRateLimit, requestFingerprint } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Revisa los datos del formulario." }, { status: 400 });
  if (!hasSupabaseConfig()) return NextResponse.json({ message: "El contacto aún no está configurado." }, { status: 503 });

  try {
    const supabase = createServiceClient();
    const fingerprint = requestFingerprint(request);
    const allowed = await enforceRateLimit(supabase, fingerprint, "contact", 5, 3600);
    if (!allowed) return NextResponse.json({ message: "Alcanzaste el límite temporal de envíos." }, { status: 429 });

    const { website: _, ...contact } = parsed.data;
    const { error } = await supabase.from("contact_requests").insert({
      ...contact,
      ip_hash: fingerprint,
      status: "new",
    });
    if (error) throw error;
    return NextResponse.json({ message: "Recibimos tu mensaje." }, { status: 201 });
  } catch (error) {
    console.error("contact_failed", { error: error instanceof Error ? error.message : "unknown" });
    return NextResponse.json({ message: "No pudimos guardar el mensaje." }, { status: 500 });
  }
}
