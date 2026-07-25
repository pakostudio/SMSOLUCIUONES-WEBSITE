"use client";

import { ArrowRight, LockKeyhole } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function AdminLogin() {
  const router = useRouter();
  const search = useSearchParams();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
    });
    const body = (await response.json()) as { message?: string };
    if (response.ok) {
      router.replace(search.get("next") || "/admin");
      router.refresh();
    } else {
      setMessage(body.message ?? "No fue posible iniciar sesión.");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={submit} className="w-full max-w-md rounded-[2rem] border border-line bg-white p-7 shadow-card md:p-9">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf3ff] text-cobalt"><LockKeyhole size={20} /></span>
      <p className="eyebrow mt-8">Administración</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.045em]">Acceso protegido</h1>
      <p className="mt-3 text-sm leading-6 text-slate-500">Usa una cuenta autorizada en Supabase Auth.</p>
      <label className="mt-7 block text-sm font-semibold">Correo<input name="email" type="email" autoComplete="email" required className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-electric" /></label>
      <label className="mt-4 block text-sm font-semibold">Contraseña<input name="password" type="password" autoComplete="current-password" required minLength={8} className="mt-2 w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-electric" /></label>
      {message && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{message}</p>}
      <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Verificando…" : "Entrar al panel"} <ArrowRight size={16} /></button>
    </form>
  );
}
