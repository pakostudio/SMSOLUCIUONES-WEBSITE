import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/server";

const resources = {
  equipo: { table: "team_members", publishable: true },
  soluciones: { table: "services", publishable: true },
  industrias: { table: "industries", publishable: true },
  casos: { table: "case_studies", publishable: true },
  insights: { table: "insights", publishable: true },
  agenda: { table: "appointments", publishable: false },
  solicitudes: { table: "contact_requests", publishable: false },
  configuracion: { table: "site_settings", publishable: false },
} as const;

const actionSchema = z.object({
  operation: z.enum(["create", "update", "publish", "unpublish", "delete", "cancel"]),
  id: z.string().min(1).max(200).optional(),
  values: z.record(z.unknown()).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ resource: string }> }) {
  const admin = await getAdmin().catch(() => null);
  if (!admin) return NextResponse.json({ message: "Sesión no autorizada." }, { status: 401 });
  if (admin.role === "viewer") return NextResponse.json({ message: "Tu rol es de sólo lectura." }, { status: 403 });

  const { resource } = await params;
  const config = resources[resource as keyof typeof resources];
  if (!config) return NextResponse.json({ message: "Módulo no válido." }, { status: 404 });
  const parsed = actionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Acción no válida." }, { status: 400 });

  const { operation, id, values } = parsed.data;
  if (["publish", "unpublish"].includes(operation) && !config.publishable) return NextResponse.json({ message: "Este módulo no se publica." }, { status: 400 });
  if (["delete", "publish", "unpublish", "cancel", "update"].includes(operation) && !id) return NextResponse.json({ message: "Falta el identificador." }, { status: 400 });
  if (operation === "delete" && admin.role === "scheduler") return NextResponse.json({ message: "Tu rol no permite eliminar." }, { status: 403 });

  const supabase = createServiceClient();
  let mutation;
  if (operation === "publish") mutation = supabase.from(config.table).update({ status: "published", published_at: new Date().toISOString() }).eq("id", id!);
  else if (operation === "unpublish") mutation = supabase.from(config.table).update({ status: "draft", published_at: null }).eq("id", id!);
  else if (operation === "cancel" && config.table === "appointments") mutation = supabase.from(config.table).update({ status: "cancelled", cancellation_reason: "Cancelada desde administración" }).eq("id", id!);
  else if (operation === "delete") mutation = supabase.from(config.table).delete().eq(config.table === "site_settings" ? "key" : "id", id!);
  else if (operation === "create") mutation = supabase.from(config.table).insert(sanitizeValues(values ?? {}));
  else mutation = supabase.from(config.table).update(sanitizeValues(values ?? {})).eq(config.table === "site_settings" ? "key" : "id", id!);

  const { error } = await mutation;
  if (error) return NextResponse.json({ message: error.message }, { status: 409 });

  await supabase.from("activity_logs").insert({
    actor_id: admin.user.id,
    action: operation,
    entity_type: config.table,
    entity_id: id ?? null,
    metadata: { resource },
  });
  return NextResponse.json({ message: "Cambio guardado." });
}

function sanitizeValues(values: Record<string, unknown>) {
  const forbidden = new Set(["id", "created_at", "updated_at", "management_token_hash", "ip_hash", "google_event_id"]);
  return Object.fromEntries(Object.entries(values).filter(([key]) => !forbidden.has(key)));
}
