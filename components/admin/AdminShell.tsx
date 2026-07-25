"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, FileText, Factory, Gauge, LogOut, Settings, Sparkles, UsersRound, Wrench } from "lucide-react";

const items = [
  { href: "/admin", label: "Resumen", icon: Gauge },
  { href: "/admin/equipo", label: "Equipo", icon: UsersRound },
  { href: "/admin/soluciones", label: "Soluciones", icon: Wrench },
  { href: "/admin/industrias", label: "Industrias", icon: Factory },
  { href: "/admin/casos", label: "Casos", icon: FileText },
  { href: "/admin/insights", label: "Insights", icon: Sparkles },
  { href: "/admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/admin/solicitudes", label: "Solicitudes", icon: FileText },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

export function AdminShell({ children, email, role }: { children: React.ReactNode; email: string; role: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const signOut = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-mist lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="border-b border-line bg-white p-4 lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r lg:p-5">
        <Link href="/" className="block px-2"><Image src="/brand/sm-soluciones-logo.png" alt="SM Soluciones" width={135} height={82} className="h-12 w-auto object-contain object-left" /></Link>
        <nav className="mt-5 flex gap-2 overflow-x-auto lg:mt-10 lg:grid" aria-label="Administración">
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active ? "bg-[#eaf3ff] text-cobalt" : "text-slate-500 hover:bg-mist hover:text-ink"}`}><Icon size={17} />{label}</Link>;
          })}
        </nav>
        <div className="mt-7 border-t border-line pt-5 lg:absolute lg:bottom-5 lg:left-5 lg:right-5">
          <p className="truncate px-2 text-xs font-semibold">{email}</p>
          <p className="mt-1 px-2 text-[0.65rem] uppercase tracking-[0.12em] text-slate-400">{role}</p>
          <button type="button" onClick={signOut} className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-mist"><LogOut size={17} />Cerrar sesión</button>
        </div>
      </aside>
      <main className="min-w-0 p-5 lg:col-start-2 lg:p-10">{children}</main>
    </div>
  );
}
