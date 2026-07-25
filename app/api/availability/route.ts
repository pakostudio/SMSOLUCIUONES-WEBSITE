import { NextResponse } from "next/server";
import { z } from "zod";
import { getGoogleBusyRanges } from "@/lib/calendar/google";
import { createServiceClient, hasSupabaseConfig } from "@/lib/supabase/server";
import { enforceRateLimit, requestFingerprint } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  consultantId: z.string().uuid(),
  meetingTypeId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeZone: z.literal("America/Mexico_City"),
});

type Slot = { starts_at: string; ends_at: string; label: string };

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) {
    return NextResponse.json({ message: "Los datos para consultar disponibilidad no son válidos." }, { status: 400 });
  }

  if (!hasSupabaseConfig()) {
    if (process.env.NODE_ENV === "development") {
      return NextResponse.json({
        preview: true,
        slots: ["09:00", "10:30", "12:00", "16:00"].map((label) => ({
          label,
          startsAt: `${parsed.data.date}T${label}:00-06:00`,
        })),
      });
    }
    return NextResponse.json({ message: "La agenda está en configuración. Escríbenos a ventas@sm-soluciones.mx." }, { status: 503 });
  }

  try {
    const supabase = createServiceClient();
    const allowed = await enforceRateLimit(supabase, requestFingerprint(request), "availability", 40, 300);
    if (!allowed) return NextResponse.json({ message: "Demasiadas consultas. Intenta de nuevo en unos minutos." }, { status: 429 });

    const { data, error } = await supabase.rpc("get_available_slots", {
      p_consultant_id: parsed.data.consultantId,
      p_meeting_type_id: parsed.data.meetingTypeId,
      p_date: parsed.data.date,
      p_timezone: parsed.data.timeZone,
    });
    if (error) throw error;

    const slots = (data ?? []) as Slot[];
    if (!slots.length) return NextResponse.json({ slots: [] });

    const busy = await getGoogleBusyRanges(
      supabase,
      parsed.data.consultantId,
      slots[0].starts_at,
      slots.at(-1)!.ends_at,
    );

    const available = slots.filter((slot) => {
      const start = new Date(slot.starts_at).getTime();
      const end = new Date(slot.ends_at).getTime();
      return !busy.some((range) => start < new Date(range.end).getTime() && end > new Date(range.start).getTime());
    });

    return NextResponse.json({
      slots: available.map((slot) => ({ startsAt: slot.starts_at, label: slot.label })),
    });
  } catch (error) {
    console.error("availability_failed", { error: error instanceof Error ? error.message : "unknown" });
    return NextResponse.json({ message: "No pudimos consultar la agenda en este momento." }, { status: 503 });
  }
}
