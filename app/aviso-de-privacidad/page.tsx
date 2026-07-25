import Link from "next/link";

export default function PrivacyPage() {
  return <LegalPage title="Aviso de privacidad"><p>Este documento es una estructura provisional y debe ser revisado por el responsable legal de SM Soluciones antes de publicación.</p><h2>Datos tratados</h2><p>Los formularios pueden recopilar nombre, empresa, correo, teléfono y motivo de contacto o reunión. Estos datos se utilizan para responder solicitudes y gestionar citas.</p><h2>Derechos y contacto</h2><p>Para ejercer derechos de acceso, rectificación, cancelación u oposición, escribe a ventas@sm-soluciones.mx. La identidad y domicilio del responsable, las transferencias y los plazos de conservación deberán completarse con información legal validada.</p></LegalPage>;
}

function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return <main className="min-h-screen bg-mist py-16"><article className="container-shell max-w-3xl"><Link href="/" className="text-sm font-semibold text-cobalt">← Volver al inicio</Link><h1 className="mt-12 text-5xl font-semibold tracking-[-0.055em]">{title}</h1><div className="mt-8 space-y-6 rounded-2xl border border-line bg-white p-7 text-sm leading-7 text-slate-600 shadow-soft [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink">{children}</div></article></main>;
}
