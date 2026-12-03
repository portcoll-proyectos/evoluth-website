import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import SiteHeader from "./SiteHeader";
import AstralShell from "./AstralShell";
import Footer from "./Footer";

/* Estructura común de las subpáginas: encabezado oscuro, contenido y cierre. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}

export function PageHero({
  kicker,
  title,
  text,
}: {
  kicker: string;
  title: ReactNode;
  text?: ReactNode;
}) {
  return (
    <section className="page-hero" aria-labelledby="page-hero-title">
      {/* Fondo: la red del inicio vista como un horizonte que gira despacio. */}
      <div className="hero-grid" aria-hidden="true" />
      <div className="page-hero-astral" aria-hidden="true">
        <AstralShell
          colors={["#4FB8B2", "#C8F8F4"]}
          backgroundColor="transparent"
          nodes={1500}
          connections={4}
          reach={0.2}
          clustering={0.88}
          chords={0.3}
          radius={0.95}
          originX={0.74}
          originY={-0.32}
          lineOpacity={0.55}
          nodeSize={0.8}
          depthFade={0.9}
          spin={0.35}
          tilt={22}
          draggable={false}
          hoverRadius={0.12}
          hoverBoost={0.7}
          pulseSpeed={1}
          seed={21}
          dpr={1.5}
        />
      </div>

      <div className="container page-hero-inner">
        <p className="hero-kicker page-hero-kicker">{kicker}</p>
        <h1 id="page-hero-title" className="page-hero-title">
          <span className="page-hero-rise">{title}</span>
        </h1>
        {text ? <p className="page-hero-text">{text}</p> : null}
      </div>
    </section>
  );
}

export function PageCta({
  title,
  text,
  action = "Agenda un diagnóstico",
  href = "/#contacto",
}: {
  title: string;
  text: string;
  action?: string;
  href?: string;
}) {
  return (
    <section className="page-cta" aria-labelledby="page-cta-title">
      <div className="container">
        <div className="page-cta-card" data-reveal>
          <h2 id="page-cta-title">{title}</h2>
          <p>{text}</p>
          <Link href={href} className="values-cta">
            {action}
            <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
