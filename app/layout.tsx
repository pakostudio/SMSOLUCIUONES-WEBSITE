import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Analytics } from "@/components/ui/Analytics";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sm-soluciones.mx";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SM Soluciones | Diseñamos crecimiento. Construimos resultados.",
    template: "%s | SM Soluciones",
  },
  description:
    "Estrategia, ejecución y acompañamiento directivo para transformar empresas y convertir oportunidades en resultados medibles.",
  keywords: ["consultoría empresarial", "estrategia", "operaciones", "nearshoring", "México"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: "/",
    siteName: "SM Soluciones",
    title: "Diseñamos crecimiento. Construimos resultados.",
    description: "Estrategia y ejecución para transformar empresas.",
    images: [{ url: "/images/hero-transformation.png", width: 1792, height: 1024, alt: "Transformación empresarial representada por una estructura de vidrio y azul" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SM Soluciones",
    description: "Diseñamos crecimiento. Construimos resultados.",
    images: ["/images/hero-transformation.png"],
  },
  icons: { icon: "/brand/sm-soluciones-logo.png", apple: "/brand/sm-soluciones-logo.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body>
        <a className="skip-link" href="#contenido">Saltar al contenido</a>
        <SmoothScroll>{children}</SmoothScroll>
        <Analytics />
      </body>
    </html>
  );
}
