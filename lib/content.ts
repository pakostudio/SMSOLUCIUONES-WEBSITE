import {
  ArrowUpRight,
  Building2,
  Factory,
  FileCheck2,
  Globe2,
  Landmark,
  Network,
  Pill,
  Scale,
  ShieldCheck,
  Store,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type Service = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export const services: Service[] = [
  { title: "Planeación estratégica", description: "Decisiones claras, prioridades ejecutables y métricas que mueven el negocio.", icon: Target },
  { title: "Estructura y liderazgo", description: "Organizaciones diseñadas para decidir mejor, alinear talento y crecer.", icon: UsersRound },
  { title: "Procesos operativos", description: "Operaciones simples, medibles y preparadas para sostener el crecimiento.", icon: Network },
  { title: "Expansión e integración", description: "Una ruta coordinada para integrar capacidades, territorios y equipos.", icon: ArrowUpRight },
  { title: "Nuevos negocios", description: "De la oportunidad a un modelo viable, operable y listo para el mercado.", icon: Building2 },
  { title: "Modelos de franquicia", description: "Estandarización, expansión y gobierno para redes consistentes.", icon: Store },
  { title: "Proyectos farmacéuticos", description: "Estructuración y ejecución especializada en entornos regulados.", icon: Pill },
  { title: "Nearshoring", description: "Entrada y operación en México con perspectiva empresarial integral.", icon: Globe2 },
  { title: "Servicios legales", description: "Certeza jurídica alineada con decisiones comerciales y operativas.", icon: Scale },
  { title: "Finanzas e impuestos", description: "Visibilidad financiera, control y cumplimiento para decidir con rigor.", icon: Landmark },
  { title: "Infraestructura", description: "Estructuración de proyectos complejos con disciplina de implementación.", icon: Factory },
  { title: "Comercio exterior", description: "Diseño de operaciones internacionales eficientes y cumplidas.", icon: FileCheck2 },
  { title: "Operaciones y talento", description: "Sistemas de trabajo y equipos que convierten estrategia en resultados.", icon: ShieldCheck },
];

export const industries = [
  "Todas",
  "Automotriz",
  "Industrial",
  "Restaurantes y franquicias",
  "Bebidas",
  "Retail",
  "Farmacéutica",
  "Hotelería",
  "Logística",
  "Infraestructura",
  "Energía",
  "Finanzas",
  "Sector público",
];

export const transformationSteps = [
  { name: "Diagnóstico", copy: "Convertimos señales dispersas en una lectura compartida del negocio: dónde está el valor, qué lo frena y qué debe cambiar primero." },
  { name: "Estrategia", copy: "Traducimos la ambición en decisiones, prioridades y una ruta de acción que el equipo puede ejecutar." },
  { name: "Implementación", copy: "Trabajamos dentro de la operación para activar personas, procesos y controles; no entregamos un documento y nos retiramos." },
  { name: "Escalamiento", copy: "Fortalecemos capacidades, gobierno y sistemas para crecer sin perder visibilidad ni consistencia." },
  { name: "Resultados", copy: "Medimos el avance con indicadores acordados y corregimos el rumbo hasta consolidar valor sostenible." },
];

export const team = [
  { name: "Juan Bosco Sánchez-Mejorada Fernández", specialty: "Dirección y estrategia", quote: "Experiencia ejecutiva al servicio de decisiones que sí se implementan." },
  { name: "Rick Brimacomb", specialty: "Crecimiento e inversión", quote: "Perspectiva empresarial para convertir oportunidades en valor." },
  { name: "Rafael Salem Alfaro", specialty: "Operaciones y liderazgo", quote: "Disciplina operativa para sostener transformaciones complejas." },
  { name: "Jay Alan Cazes Gryj", specialty: "Estrategia y expansión", quote: "Rutas claras para abrir mercados y escalar capacidades." },
  { name: "Julio Sánchez-Mejorada Fernández", specialty: "Desarrollo de negocio", quote: "Alineación entre la visión, el mercado y la ejecución." },
  { name: "Pilar Diego-Fernández A.", specialty: "Organización y talento", quote: "Estructuras que permiten decidir, colaborar y crecer mejor." },
  { name: "Pako Ayala", specialty: "Innovación y producto digital", quote: "Tecnología útil para hacer visible y accionable la estrategia." },
  { name: "Alberto Chacra", specialty: "Finanzas y gestión", quote: "Rigor financiero para tomar decisiones con perspectiva." },
  { name: "Mariol Arias", specialty: "Procesos y administración", quote: "Orden operativo que libera capacidad para crecer." },
  { name: "Manuel Moreno Vargas", specialty: "Operaciones y proyectos", quote: "Ejecución coordinada para llevar los planes al terreno." },
];

export const insights = [
  { category: "Estrategia", title: "La estrategia que no llega a la operación es sólo intención", excerpt: "Cinco conversaciones que alinean al consejo, la dirección y los equipos responsables de ejecutar.", status: "Contenido editorial pendiente de validación" },
  { category: "Inteligencia artificial", title: "IA con criterio de negocio: antes del piloto, el problema", excerpt: "Cómo identificar casos de uso que mejoran decisiones y procesos sin sumar complejidad innecesaria.", status: "Contenido editorial pendiente de validación" },
  { category: "Expansión", title: "Crecer en México: diseñar primero la capacidad de operar", excerpt: "Las preguntas estructurales que reducen fricción al entrar, integrar o escalar una operación.", status: "Contenido editorial pendiente de validación" },
];
