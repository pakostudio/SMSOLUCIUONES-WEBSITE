import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { insights } from "@/lib/content";

export const metadata: Metadata = { title: "Insights", description: "Ideas sobre estrategia, inteligencia artificial, expansión, operaciones e innovación." };

export default function InsightsPage() {
  return (
    <main className="min-h-screen bg-mist py-10">
      <div className="container-shell">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-cobalt"><ArrowLeft size={16} /> Volver al inicio</Link>
        <div className="section-pad">
          <p className="eyebrow">Insights</p>
          <h1 className="section-title">Ideas para decidir <span className="text-gradient">antes y mejor.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600">El archivo está listo para contenido administrable. Las piezas mostradas continúan como borradores editoriales hasta su aprobación.</p>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {insights.map((item) => <article key={item.title} className="rounded-2xl border border-line bg-white p-6 shadow-soft"><Sparkles className="text-electric" /><p className="mt-8 text-xs font-bold uppercase tracking-[0.14em] text-cobalt">{item.category} · Borrador</p><h2 className="mt-4 text-2xl font-semibold tracking-[-0.035em]">{item.title}</h2><p className="mt-4 text-sm leading-6 text-slate-600">{item.excerpt}</p></article>)}
          </div>
        </div>
      </div>
    </main>
  );
}
