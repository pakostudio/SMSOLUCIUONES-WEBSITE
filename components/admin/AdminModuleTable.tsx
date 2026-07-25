"use client";

import { Download, Eye, EyeOff, Trash2, Upload, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Item = { id: string; label: string; status?: string; meta?: string; createdAt?: string };

export function AdminModuleTable({ module, title, items, supportsPublishing = true }: { module: string; title: string; items: Item[]; supportsPublishing?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const action = async (operation: string, id: string) => {
    if (operation === "delete" && !window.confirm("¿Eliminar este registro? Esta acción no se puede deshacer.")) return;
    if (operation === "cancel" && !window.confirm("¿Cancelar esta cita? El cambio quedará en el historial.")) return;
    setBusy(id + operation);
    setMessage("");
    const response = await fetch(`/api/admin/content/${module}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ operation, id }),
    });
    const body = (await response.json()) as { message?: string };
    setMessage(body.message ?? (response.ok ? "Cambio guardado." : "No fue posible guardar."));
    setBusy("");
    if (response.ok) router.refresh();
  };

  return (
    <section>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="eyebrow">Content Studio</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em]">{title}</h1><p className="mt-3 text-sm text-slate-500">{items.length} registros · cambios auditables</p></div>
        <div className="flex flex-wrap gap-2">
          {module === "agenda" && <a className="btn-secondary" href="/api/admin/export/appointments"><Download size={16} /> Exportar CSV</a>}
          {module === "configuracion" && <a className="btn-primary" href="/api/integrations/google/connect?consultantId=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa">Conectar Google Calendar</a>}
          {!["agenda", "solicitudes", "configuracion"].includes(module) && (
            <label className="btn-secondary cursor-pointer">
              <Upload size={16} /> Subir imagen
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={() => setMessage("Selecciona una imagen desde el editor de un registro para asociarla correctamente.")} />
            </label>
          )}
        </div>
      </div>
      {message && <p className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-cobalt" role="status">{message}</p>}
      <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-line bg-[#f9fbfd] px-5 py-3 text-[0.67rem] font-bold uppercase tracking-[0.13em] text-slate-400"><span>Contenido</span><span>Acciones</span></div>
        {items.length ? items.map((item) => (
          <div key={item.id} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line px-5 py-4 last:border-0">
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{item.label}</p><p className="mt-1 text-xs text-slate-400">{item.meta || item.status || "Registro"}</p></div>
            <div className="flex items-center gap-1">
              {supportsPublishing && item.status && (
                <button type="button" disabled={busy !== ""} onClick={() => action(item.status === "published" ? "unpublish" : "publish", item.id)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-blue-50 hover:text-cobalt" title={item.status === "published" ? "Despublicar" : "Publicar"}>
                  {item.status === "published" ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              )}
              <button type="button" disabled={busy !== ""} onClick={() => action(module === "agenda" ? "cancel" : "delete", item.id)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" title={module === "agenda" ? "Cancelar cita" : "Eliminar"}>
                {module === "agenda" ? <XCircle size={16} /> : <Trash2 size={16} />}
              </button>
            </div>
          </div>
        )) : <p className="p-8 text-center text-sm text-slate-500">No hay registros todavía.</p>}
      </div>
    </section>
  );
}
