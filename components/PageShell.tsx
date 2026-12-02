import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import SiteHeader from "./SiteHeader";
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
      <div className="container">
        <p className="hero-kicker">{kicker}</p>
        <h1 id="page-hero-title" className="page-hero-title">
          {title}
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
