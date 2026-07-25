"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDot,
  Mail,
  Menu,
  Phone,
  Quote,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookingApp } from "@/components/booking/BookingApp";
import { industries, insights, services, team, transformationSteps } from "@/lib/content";
import { track } from "@/lib/analytics/events";

const nav = [
  ["Nosotros", "#nosotros"],
  ["Soluciones", "#soluciones"],
  ["Industrias", "#industrias"],
  ["Experiencia", "#casos"],
  ["Equipo", "#equipo"],
  ["Insights", "#insights"],
  ["Contacto", "#contacto"],
];

export function MarketingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const methodRef = useRef<HTMLElement>(null);
  const teamRailRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [industry, setIndustry] = useState("Todas");
  const [selectedTeam, setSelectedTeam] = useState<(typeof team)[number] | null>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const heroCopyY = useTransform(scrollYProgress, [0, 1], [0, -35]);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let reverted = false;
    let cleanup = () => {};

    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsapModule, triggerModule]) => {
      if (reverted) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      const context = gsap.context(() => {
        gsap.from("[data-hero-reveal]", {
          y: 34,
          opacity: 0,
          duration: 1.05,
          stagger: 0.1,
          ease: "power3.out",
        });
        gsap.from("[data-float-card]", {
          y: 20,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          delay: 0.55,
          ease: "power3.out",
        });
        transformationSteps.forEach((_, index) => {
          ScrollTrigger.create({
            trigger: `[data-method-step="${index}"]`,
            start: "top 58%",
            end: "bottom 44%",
            onEnter: () => setActiveStep(index),
            onEnterBack: () => setActiveStep(index),
          });
        });
      });
      cleanup = () => context.revert();
    });

    return () => {
      reverted = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    track("page_viewed");
  }, []);

  const scrollTeam = (direction: number) => {
    teamRailRef.current?.scrollBy({ left: direction * 360, behavior: "smooth" });
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-5">
        <div className="mx-auto flex h-[4.7rem] max-w-[1540px] items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-4 shadow-[0_12px_42px_rgba(7,27,58,0.08)] backdrop-blur-xl md:px-6">
          <Link href="/" aria-label="SM Soluciones, inicio" className="relative z-10 shrink-0">
            <Image src="/brand/sm-soluciones-logo.png" width={130} height={82} alt="SM Soluciones" className="h-12 w-auto object-contain object-left" priority />
          </Link>
          <nav aria-label="Navegación principal" className="hidden items-center gap-5 xl:flex">
            {nav.map(([label, href]) => (
              <a key={href} href={href} className="text-[0.76rem] font-semibold text-slate-600 transition hover:text-cobalt">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#agenda" className="hidden rounded-full bg-cobalt px-5 py-3 text-xs font-bold text-white shadow-soft transition hover:-translate-y-0.5 sm:inline-flex">Agendar sesión</a>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-line xl:hidden" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen} aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}>
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} aria-label="Navegación móvil" className="mx-auto mt-2 max-w-[1540px] rounded-2xl border border-line bg-white p-3 shadow-card xl:hidden">
              {nav.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold hover:bg-mist">{label}<ChevronRight size={16} /></a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="contenido">
        <section ref={heroRef} className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#f7f9fc] pt-28">
          <div className="subtle-grid absolute inset-0 opacity-40" aria-hidden="true" />
          <motion.div style={{ y: heroImageY }} className="absolute inset-y-0 right-0 w-full lg:w-[63%]">
            <Image src="/images/hero-transformation.png" alt="Escultura abstracta que representa crecimiento y transformación empresarial" fill sizes="(max-width: 1024px) 100vw, 63vw" className="object-cover object-[67%_center] opacity-70 lg:opacity-100" priority />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f7f9fc] via-[#f7f9fc]/78 to-transparent lg:via-[#f7f9fc]/28" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#f7f9fc] via-transparent to-[#f7f9fc]/35" />
          </motion.div>
          <motion.div style={{ y: heroCopyY }} className="container-shell relative z-10 grid items-center lg:grid-cols-[0.57fr_0.43fr]">
            <div className="py-20 lg:py-24">
              <p data-hero-reveal className="eyebrow">Estrategia que se implementa</p>
              <h1 data-hero-reveal className="display-title">Diseñamos <span className="text-gradient">crecimiento.</span> Construimos resultados.</h1>
              <p data-hero-reveal className="mt-7 max-w-xl text-base leading-7 text-slate-600 md:text-lg md:leading-8">Estrategia, ejecución y acompañamiento directivo para transformar empresas y convertir oportunidades en resultados medibles.</p>
              <div data-hero-reveal className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a href="#agenda" onClick={() => track("hero_cta_clicked", { cta: "primary" })} className="btn-primary">Agenda una sesión estratégica <ArrowUpRight size={17} /></a>
                <a href="#soluciones" onClick={() => track("hero_cta_clicked", { cta: "secondary" })} className="btn-secondary">Conoce nuestras soluciones</a>
              </div>
            </div>
            <div className="relative hidden min-h-[650px] lg:block" aria-hidden="true">
              {[
                ["Crecimiento", "top-[17%] right-[8%]"],
                ["Rentabilidad", "top-[38%] left-[12%]"],
                ["Estrategia", "top-[51%] right-[2%]"],
                ["Ejecución", "bottom-[19%] left-[18%]"],
                ["Valor sostenible", "bottom-[11%] right-[8%]"],
              ].map(([label, position], index) => (
                <div data-float-card key={label} className={`glass absolute ${position} flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-cobalt`}>
                  <span className={`h-2 w-2 rounded-full ${index % 2 ? "bg-sky" : "bg-electric"}`} />{label}
                </div>
              ))}
            </div>
          </motion.div>
          <a href="#nosotros" aria-label="Continuar a quiénes somos" className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[0.64rem] font-bold uppercase tracking-[0.18em] text-cobalt">
            Explora <span className="grid h-9 w-9 place-items-center rounded-full border border-cobalt/20 bg-white/70"><ArrowDown size={15} /></span>
          </a>
        </section>

        <section id="nosotros" className="section-pad overflow-hidden bg-white">
          <div className="container-shell">
            <div className="grid gap-14 lg:grid-cols-[0.58fr_0.42fr] lg:items-end">
              <div>
                <p className="eyebrow">Quiénes somos</p>
                <h2 className="section-title">No somos consultores. <span className="text-gradient">Somos parte de tu consejo.</span></h2>
              </div>
              <p className="max-w-xl text-base leading-8 text-slate-600">SM Soluciones fue fundada en 1998 por Juan Sánchez-Mejorada y reúne a ejecutivos de alto desempeño enfocados en introducir, desarrollar, implementar y operar empresas y proyectos en México.</p>
            </div>

            <div className="mt-20 grid gap-5 lg:grid-cols-[0.4fr_0.6fr]">
              <div className="relative overflow-hidden rounded-[2rem] bg-[#ecf4ff] p-8 md:p-10">
                <span className="absolute -right-8 -top-10 font-sans text-[11rem] font-semibold leading-none text-white/70">98</span>
                <div className="relative">
                  <span className="text-sm font-bold text-cobalt">Desde</span>
                  <strong className="mt-2 block text-7xl font-semibold tracking-[-0.07em] text-cobalt md:text-8xl">1998</strong>
                  <p className="mt-7 max-w-sm text-base leading-7 text-slate-600">Experiencia ejecutiva aplicada a decisiones reales, equipos reales y operaciones reales.</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["01", "Experiencia ejecutiva", "Perspectiva construida desde la dirección y la operación."],
                  ["02", "Acompañamiento estratégico", "Criterio independiente cerca de quienes toman decisiones."],
                  ["03", "Implementación", "Participamos en el trabajo que convierte el plan en capacidad."],
                  ["04", "Resultados medibles", "Acuerdos claros, seguimiento visible y corrección oportuna."],
                ].map(([number, title, copy]) => (
                  <motion.article key={number} whileHover={{ y: -5 }} className="rounded-[1.6rem] border border-line bg-white p-6 shadow-soft">
                    <span className="text-xs font-bold tracking-[0.18em] text-electric">{number}</span>
                    <h3 className="mt-8 text-lg font-semibold tracking-[-0.025em]">{title}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{copy}</p>
                  </motion.article>
                ))}
              </div>
            </div>

            <div className="mt-20 rounded-[2rem] border border-line bg-mist p-7 md:p-10">
              <div className="grid gap-8 md:grid-cols-[0.28fr_0.72fr]">
                <div>
                  <p className="eyebrow">Trayectoria</p>
                  <p className="mt-5 text-sm leading-6 text-slate-500">Una línea de tiempo editorial. Los hitos de clientes se incorporarán sólo con documentación aprobada.</p>
                </div>
                <div className="relative grid gap-6 md:grid-cols-3">
                  <span className="absolute left-2 right-2 top-[7px] hidden h-px bg-blue-200 md:block" />
                  {[
                    ["1998", "Fundación", "Inicio de una práctica centrada en desarrollo, implementación y operación."],
                    ["Evolución", "Experiencia multidisciplinaria", "Integración de perspectivas directivas, financieras, legales y operativas."],
                    ["Hoy", "Consejo + ejecución", "Acompañamiento cercano para convertir oportunidades en valor sostenible."],
                  ].map(([year, title, copy]) => (
                    <div key={year} className="relative">
                      <CircleDot size={15} className="relative z-10 mb-5 text-electric" fill="#f4f7fb" />
                      <span className="text-xs font-bold uppercase tracking-[0.15em] text-cobalt">{year}</span>
                      <h3 className="mt-2 font-semibold">{title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section ref={methodRef} className="relative bg-[#f7f9fc]">
          <div className="subtle-grid absolute inset-0 opacity-50" aria-hidden="true" />
          <div className="container-shell relative grid gap-14 py-24 lg:grid-cols-[0.44fr_0.56fr] lg:py-32">
            <div className="h-fit lg:sticky lg:top-32">
              <p className="eyebrow">Cómo transformamos empresas</p>
              <h2 className="section-title">Del reto a una <span className="text-gradient">capacidad que permanece.</span></h2>
              <div className="mt-10 hidden lg:block">
                <div className="h-1 overflow-hidden rounded-full bg-blue-100">
                  <motion.div className="h-full origin-left rounded-full bg-electric" animate={{ width: `${((activeStep + 1) / transformationSteps.length) * 100}%` }} />
                </div>
                <div className="mt-3 flex justify-between text-[0.68rem] font-bold uppercase tracking-[0.12em] text-slate-400"><span>Diagnóstico</span><span>Resultados</span></div>
              </div>
            </div>
            <div className="space-y-5">
              {transformationSteps.map((item, index) => (
                <article data-method-step={index} key={item.name} className={`min-h-[42vh] rounded-[2rem] border p-7 transition-all duration-500 md:p-10 lg:min-h-[48vh] ${activeStep === index ? "border-blue-200 bg-white shadow-card" : "border-transparent bg-white/45 opacity-65"}`}>
                  <div className="flex items-start justify-between gap-6">
                    <span className={`grid h-14 w-14 place-items-center rounded-full text-sm font-bold transition ${activeStep === index ? "bg-cobalt text-white" : "bg-blue-50 text-cobalt"}`}>0{index + 1}</span>
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{Math.round(((index + 1) / transformationSteps.length) * 100)}%</span>
                  </div>
                  <h3 className="mt-16 text-3xl font-semibold tracking-[-0.045em] md:text-5xl">{item.name}</h3>
                  <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">{item.copy}</p>
                  <div className="mt-10 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-cobalt"><span className="h-px w-9 bg-electric" /> Etapa {index + 1}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="soluciones" className="section-pad bg-white">
          <div className="container-shell">
            <div className="grid gap-8 lg:grid-cols-[0.6fr_0.4fr] lg:items-end">
              <div><p className="eyebrow">Soluciones</p><h2 className="section-title">Capacidades conectadas para <span className="text-gradient">retos complejos.</span></h2></div>
              <p className="max-w-lg text-base leading-8 text-slate-600">Diseñamos la intervención alrededor del negocio, no alrededor de un catálogo rígido.</p>
            </div>
            <div className="mt-16 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {services.map(({ title, description, icon: Icon }, index) => (
                <motion.article key={title} whileHover={{ y: -7 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className={`group relative min-h-[17rem] overflow-hidden rounded-[1.75rem] border border-line p-7 ${index === 0 || index === 6 ? "bg-[#edf5ff]" : "bg-white"} shadow-[0_10px_34px_rgba(7,27,58,0.045)]`}>
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-cobalt shadow-soft"><Icon size={21} /></span>
                    <span className="text-xs font-bold text-slate-300">0{index + 1}</span>
                  </div>
                  <h3 className="mt-9 text-xl font-semibold tracking-[-0.03em]">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
                  <button type="button" onClick={() => track("service_viewed", { service: title })} className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-cobalt">Ver solución <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></button>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <section id="industrias" className="section-pad bg-mist">
          <div className="container-shell">
            <div className="max-w-3xl">
              <p className="eyebrow">Industrias y experiencia</p>
              <h2 className="section-title">Leemos el negocio desde <span className="text-gradient">más de una perspectiva.</span></h2>
            </div>
            <div className="mt-12 flex gap-2 overflow-x-auto pb-3 hide-scrollbar" role="tablist" aria-label="Filtrar industrias">
              {industries.map((item) => (
                <button key={item} type="button" role="tab" aria-selected={industry === item} onClick={() => setIndustry(item)} className={`whitespace-nowrap rounded-full border px-4 py-2.5 text-xs font-bold transition ${industry === item ? "border-cobalt bg-cobalt text-white" : "border-blue-100 bg-white text-slate-600 hover:border-blue-300"}`}>{item}</button>
              ))}
            </div>
            <motion.div layout className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {industries.slice(1).filter((item) => industry === "Todas" || item === industry).map((item, index) => (
                <motion.article layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} key={item} className="group flex min-h-[12rem] flex-col justify-between rounded-[1.5rem] border border-white bg-white p-6 shadow-soft">
                  <span className="text-xs font-bold text-electric">{String(index + 1).padStart(2, "0")}</span>
                  <div className="flex items-end justify-between gap-4"><h3 className="text-lg font-semibold tracking-[-0.025em]">{item}</h3><ArrowUpRight size={18} className="text-slate-300 transition group-hover:text-cobalt" /></div>
                </motion.article>
              ))}
            </motion.div>
            <p className="mt-6 flex items-start gap-2 text-xs leading-5 text-slate-500"><Check size={14} className="mt-0.5 shrink-0 text-electric" /> Las marcas y referencias se integrarán únicamente al recibir la presentación fuente y validar su contexto de uso. Esta versión no afirma relaciones comerciales no documentadas.</p>
          </div>
        </section>

        <section id="casos" className="section-pad bg-white">
          <div className="container-shell">
            <div className="grid gap-8 lg:grid-cols-[0.62fr_0.38fr] lg:items-end">
              <div><p className="eyebrow">Casos y resultados</p><h2 className="section-title">La evidencia importa más que <span className="text-gradient">la promesa.</span></h2></div>
              <p className="text-sm leading-7 text-slate-600">Estructura lista para publicar sólo cuando cliente, resultado y KPIs cuenten con validación documental.</p>
            </div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {["Transformación operativa", "Expansión de negocio", "Estructura para escalar"].map((title, index) => (
                <article key={title} className="overflow-hidden rounded-[1.75rem] border border-dashed border-blue-200 bg-[#fbfdff]">
                  <div className="relative grid aspect-[16/10] place-items-center bg-gradient-to-br from-blue-50 to-white">
                    <BarChart3 className="text-blue-200" size={46} />
                    <span className="absolute left-4 top-4 rounded-full bg-amber-100 px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.12em] text-amber-900">Placeholder · no publicado</span>
                  </div>
                  <div className="p-6">
                    <span className="text-xs font-bold text-electric">Caso 0{index + 1}</span>
                    <h3 className="mt-3 text-xl font-semibold tracking-[-0.03em]">{title}</h3>
                    <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                      <div><dt className="text-slate-400">Cliente</dt><dd className="mt-1 font-semibold">Pendiente de validar</dd></div>
                      <div><dt className="text-slate-400">KPIs</dt><dd className="mt-1 font-semibold">Sin datos inventados</dd></div>
                    </dl>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="equipo" className="section-pad overflow-hidden bg-[#f7f9fc]">
          <div className="container-shell">
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div><p className="eyebrow">Equipo</p><h2 className="section-title">Experiencia que se sienta <span className="text-gradient">a la mesa.</span></h2></div>
              <div className="flex gap-2">
                <button type="button" onClick={() => scrollTeam(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white" aria-label="Ver perfiles anteriores"><ArrowLeft size={18} /></button>
                <button type="button" onClick={() => scrollTeam(1)} className="grid h-12 w-12 place-items-center rounded-full border border-line bg-white" aria-label="Ver perfiles siguientes"><ArrowRight size={18} /></button>
              </div>
            </div>
          </div>
          <div ref={teamRailRef} className="mt-14 flex snap-x gap-4 overflow-x-auto px-[var(--page-pad)] pb-8 hide-scrollbar">
            {team.map((member, index) => {
              const initials = member.name.split(" ").slice(0, 2).map((word) => word[0]).join("");
              return (
                <motion.button whileHover={{ y: -6 }} key={member.name} type="button" onClick={() => { setSelectedTeam(member); track("team_member_opened", { member: member.name }); }} className="group w-[19rem] shrink-0 snap-start overflow-hidden rounded-[1.75rem] border border-line bg-white text-left shadow-soft md:w-[23rem]">
                  <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-gradient-to-br from-[#eaf3ff] to-white">
                    <span className="text-6xl font-semibold tracking-[-0.07em] text-blue-200">{initials}</span>
                    <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.13em] text-cobalt">Foto pendiente</span>
                    <span className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-cobalt text-white transition-transform group-hover:rotate-45"><ArrowUpRight size={17} /></span>
                  </div>
                  <div className="p-6">
                    <span className="text-xs font-bold text-electric">0{index + 1} · Perfil por validar</span>
                    <h3 className="mt-3 text-xl font-semibold leading-tight tracking-[-0.03em]">{member.name}</h3>
                    <p className="mt-2 text-sm text-slate-500">{member.specialty}</p>
                    <p className="mt-5 border-t border-line pt-5 text-sm italic leading-6 text-slate-600">“{member.quote}”</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        <section id="insights" className="section-pad bg-white">
          <div className="container-shell">
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <div><p className="eyebrow">Insights</p><h2 className="section-title">Ideas para decidir <span className="text-gradient">antes y mejor.</span></h2></div>
              <Link href="/insights" className="btn-secondary">Explorar publicaciones <ArrowUpRight size={16} /></Link>
            </div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {insights.map((item, index) => (
                <article key={item.title} className="group rounded-[1.75rem] border border-line bg-white p-6 shadow-soft">
                  <div className={`relative aspect-[16/9] overflow-hidden rounded-2xl ${index === 0 ? "bg-[#e7f1ff]" : index === 1 ? "bg-[#eef7fb]" : "bg-[#f1f0ff]"}`}>
                    <span className="absolute -bottom-8 -right-2 text-[8rem] font-semibold leading-none text-white/65">0{index + 1}</span>
                    <Sparkles className="absolute left-5 top-5 text-cobalt/40" />
                  </div>
                  <div className="mt-6 flex items-center justify-between text-[0.67rem] font-bold uppercase tracking-[0.13em]"><span className="text-electric">{item.category}</span><span className="text-amber-700">Borrador</span></div>
                  <h3 className="mt-4 text-xl font-semibold leading-7 tracking-[-0.03em]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{item.excerpt}</p>
                  <p className="mt-5 text-[0.68rem] text-slate-400">{item.status}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="agenda" className="section-pad relative overflow-hidden bg-mist">
          <div className="container-shell relative">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="eyebrow">Contacto y agenda</p>
              <h2 className="section-title mx-auto">Hablemos del reto que <span className="text-gradient">debe moverse ahora.</span></h2>
              <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-slate-600">Selecciona el tipo de conversación, consultor y horario. La disponibilidad se confirma antes de reservar.</p>
            </div>
            <BookingApp />
          </div>
        </section>
      </main>

      <footer id="contacto" className="bg-white pt-20">
        <div className="container-shell">
          <div className="rounded-[2.25rem] bg-[#eaf3ff] p-7 md:p-12">
            <div className="grid gap-12 lg:grid-cols-[0.48fr_0.52fr]">
              <div>
                <Image src="/brand/sm-soluciones-logo.png" width={180} height={110} alt="SM Soluciones" className="h-16 w-auto object-contain object-left" />
                <h2 className="mt-8 max-w-xl text-4xl font-semibold tracking-[-0.05em] md:text-6xl">El siguiente resultado empieza con una conversación.</h2>
                <a href="#agenda" className="btn-primary mt-8">Agenda una sesión <ArrowUpRight size={17} /></a>
              </div>
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-cobalt">Contacto</p>
                  <a className="mt-5 flex items-center gap-3 text-sm font-semibold" href="mailto:ventas@sm-soluciones.mx"><Mail size={17} className="text-electric" /> ventas@sm-soluciones.mx</a>
                  <a className="mt-4 flex items-center gap-3 text-sm font-semibold" href="tel:+525529554186"><Phone size={17} className="text-electric" /> 55 29 55 41 86</a>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-cobalt">Explora</p>
                  <div className="mt-5 grid gap-3 text-sm text-slate-600">
                    {nav.slice(0, 6).map(([label, href]) => <a key={href} href={href} className="hover:text-cobalt">{label}</a>)}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-4 py-7 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} SM Soluciones. Todos los derechos reservados.</p>
            <div className="flex flex-wrap gap-5"><Link href="/aviso-de-privacidad">Aviso de privacidad</Link><Link href="/terminos">Términos</Link><span>LinkedIn · enlace pendiente</span></div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {selectedTeam && (
          <motion.div className="fixed inset-0 z-[70] flex items-end justify-end bg-cobalt/20 p-3 backdrop-blur-sm md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={`Perfil de ${selectedTeam.name}`} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTeam(null); }}>
            <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[2rem] bg-white p-7 shadow-card md:p-10">
              <div className="flex items-start justify-between gap-6">
                <div><span className="text-xs font-bold uppercase tracking-[0.15em] text-electric">Perfil por validar</span><h2 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.045em]">{selectedTeam.name}</h2><p className="mt-2 text-sm text-slate-500">{selectedTeam.specialty}</p></div>
                <button type="button" onClick={() => setSelectedTeam(null)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist" aria-label="Cerrar perfil"><X size={18} /></button>
              </div>
              <div className="mt-8 rounded-2xl bg-[#edf5ff] p-6"><Quote className="text-electric" size={21} /><p className="mt-4 text-lg leading-8 text-cobalt">“{selectedTeam.quote}”</p></div>
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {["Biografía", "Experiencia", "Sectores", "Logros"].map((label) => (
                  <div key={label}><h3 className="text-sm font-bold">{label}</h3><p className="mt-2 text-sm leading-6 text-slate-500">Información pendiente de revisión y aprobación por el integrante.</p></div>
                ))}
              </div>
              <p className="mt-8 border-t border-line pt-5 text-xs leading-5 text-slate-400">No se publican fotografías, logros ni vínculos profesionales hasta recibir los materiales reales y su autorización.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
