import { CalendarDays, FileText, Inbox, Layers3, UsersRound } from "lucide-react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdmin } from "@/lib/admin-auth";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAdmin().catch(() => null);
  if (!admin) redirect("/admin/login");
  const supabase = createServiceClient();
  const tables = ["team_members", "services", "insights", "appointments", "contact_requests"] as const;
  const counts = await Promise.all(tables.map((table) => supabase.from(table).select("*", { count: "exact", head: true })));
  const cards = [
    ["Equipo", counts[0].count ?? 0, UsersRound],
    ["Soluciones", counts[1].count ?? 0, Layers3],
    ["Insights", counts[2].count ?? 0, FileText],
    ["Citas", counts[3].count ?? 0, CalendarDays],
    ["Solicitudes", counts[4].count ?? 0, Inbox],
  ] as const;

  return (
    <AdminShell email={admin.user.email ?? "Administrador"} role={admin.role}>
      <p className="eyebrow">Panel administrativo</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">Resumen operativo</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">Contenido, agenda y solicitudes en una sola vista protegida.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, count, Icon]) => <article key={label} className="rounded-2xl border border-line bg-white p-5 shadow-soft"><Icon size={19} className="text-electric" /><strong className="mt-8 block text-4xl tracking-[-0.05em]">{count}</strong><span className="mt-1 block text-xs text-slate-500">{label}</span></article>)}
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-line bg-white p-6"><h2 className="font-semibold">Checklist de publicación</h2><ul className="mt-5 space-y-3 text-sm text-slate-600"><li>• Validar fotografías y biografías del equipo</li><li>• Documentar marcas y referencias</li><li>• Aprobar datos y KPIs de casos</li><li>• Conectar calendarios de consultores</li></ul></article>
        <article className="rounded-2xl border border-line bg-white p-6"><h2 className="font-semibold">Seguridad activa</h2><ul className="mt-5 space-y-3 text-sm text-slate-600"><li>• Acceso con Supabase Auth</li><li>• RLS en contenido y datos sensibles</li><li>• Agenda con exclusión de solapamientos</li><li>• Rate limit e historial de estado</li></ul></article>
      </div>
    </AdminShell>
  );
}
