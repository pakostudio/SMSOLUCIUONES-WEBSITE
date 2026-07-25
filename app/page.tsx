import { MarketingPage } from "@/components/marketing/MarketingPage";

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "SM Soluciones",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sm-soluciones.mx",
    email: "ventas@sm-soluciones.mx",
    telephone: "+52 55 2955 4186",
    foundingDate: "1998",
    areaServed: "MX",
    slogan: "Diseñamos crecimiento. Construimos resultados.",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <MarketingPage />
    </>
  );
}
