import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-mist py-16">
      <article className="container-shell max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-cobalt">← Volver al inicio</Link>
        <h1 className="mt-12 text-5xl font-semibold tracking-[-0.055em]">Términos de uso</h1>
        <div className="mt-8 space-y-6 rounded-2xl border border-line bg-white p-7 text-sm leading-7 text-slate-600 shadow-soft">
          <p>Contenido provisional sujeto a revisión legal antes de producción.</p>
          <h2 className="text-lg font-semibold text-ink">Información del sitio</h2>
          <p>El contenido es informativo y no constituye por sí mismo asesoría legal, fiscal, financiera o una relación profesional.</p>
          <h2 className="text-lg font-semibold text-ink">Propiedad y disponibilidad</h2>
          <p>Las condiciones de propiedad intelectual, limitación de responsabilidad, jurisdicción y mecanismos de contacto deben completarse con información validada por SM Soluciones.</p>
        </div>
      </article>
    </main>
  );
}
