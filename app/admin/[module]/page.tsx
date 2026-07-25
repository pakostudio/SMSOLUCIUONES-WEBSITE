import { redirect, notFound } from "next/navigation";
import { AdminModuleTable } from "@/components/admin/AdminModuleTable";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdmin } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const modules = {
  equipo: { title: "Equipo", table: "team_members", id: "id", label: "name", meta: "specialty", order: "created_at", publishing: true },
  soluciones: { title: "Soluciones", table: "services", id: "id", label: "title", meta: "slug", order: "created_at", publishing: true },
  industrias: { title: "Industrias", table: "industries", id: "id", label: "name", meta: "slug", order: "created_at", publishing: true },
  casos: { title: "Casos", table: "case_studies", id: "id", label: "client_name", meta: "slug", order: "created_at", publishing: true },
  insights: { title: "Insights", table: "insights", id: "id", label: "title", meta: "category", order: "created_at", publishing: true },
  agenda: { title: "Agenda", table: "appointments", id: "id", label: "contact_name", meta: "starts_at", order: "starts_at", publishing: false },
  solicitudes: { title: "Solicitudes", table: "contact_requests", id: "id", label: "name", meta: "email", order: "created_at", publishing: false },
  configuracion: { title: "Configuración", table: "site_settings", id: "key", label: "key", meta: "updated_at", order: "updated_at", publishing: false },
} as const;

export default async function AdminModulePage({ params }: { params: Promise<{ module: string }> }) {
  const admin = await getAdmin().catch(() => null);
  if (!admin) redirect("/admin/login");
  const { module } = await params;
  const config = modules[module as keyof typeof modules];
  if (!config) notFound();

  const supabase = createServiceClient();
  const statusField = config.publishing ? ", status" : "";
  const { data } = await supabase.from(config.table).select(`${config.id}, ${config.label}, ${config.meta}${statusField}`).order(config.order, { ascending: false }).limit(100);
  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  const items = rows.map((item) => ({
    id: String(item[config.id]),
    label: String(item[config.label] ?? "Sin título"),
    meta: String(item[config.meta] ?? ""),
    status: config.publishing ? String(item.status ?? "draft") : undefined,
  }));

  return (
    <AdminShell email={admin.user.email ?? "Administrador"} role={admin.role}>
      <AdminModuleTable module={module} title={config.title} items={items} supportsPublishing={config.publishing} />
    </AdminShell>
  );
}
