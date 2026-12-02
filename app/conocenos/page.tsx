import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import CompanyVideos from "@/components/CompanyVideos";
import { PageCta, PageHero, PageShell } from "@/components/PageShell";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Conócenos",
  description:
    "Quiénes somos, cómo trabajamos y el equipo detrás de Evoluth, la consultora de transformación digital de la Corporación Empresarial Eljuri.",
  alternates: { canonical: "/conocenos" },
  /* Página oculta por ahora: sin enlaces ni indexación. */
  robots: { index: false, follow: false },
};

const explore = [
  {
    href: "/valores",
    title: "Valores y principios",
    text: "Lo que guía la forma en que trabajamos.",
  },
  {
    href: "/transformacion",
    title: "Transformación digital",
    text: "Los cinco ejes y cómo se conectan.",
  },
  {
    href: "/servicios",
    title: "Servicios",
    text: "Qué entregamos en cada eje.",
  },
  {
    href: "/productos",
    title: "Productos",
    text: "Mira cada producto en acción.",
  },
];

export default function AboutPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Conócenos"
        title={
          <>
            La consultora de{" "}
            <span className="hero-accent">transformación digital</span> del
            grupo Eljuri.
          </>
        }
        text="Tres videos cortos sobre quiénes somos, cómo trabajamos y el equipo detrás de cada proyecto."
      />
      <div className="page-hero-follow">
        <CompanyVideos showHead={false} />
      </div>

      <section
        className="page-sheet about"
        id="datos"
        aria-labelledby="about-title"
      >
        <div className="container">
          <h2 id="about-title" className="vd-title" data-reveal>
            Evoluth en datos
          </h2>
          <dl className="about-facts" data-reveal-group>
            <div data-reveal-item>
              <dt>2019</dt>
              <dd>Año desde el que el equipo trabaja junto.</dd>
            </div>
            <div data-reveal-item>
              <dt>7</dt>
              <dd>Proyectos en los que ha trabajado el equipo.</dd>
            </div>
            <div data-reveal-item>
              <dt>Eljuri</dt>
              <dd>Somos una empresa de la {site.group}.</dd>
            </div>
          </dl>

          <h2 className="vd-title about-explore-title" data-reveal>
            Sigue explorando
          </h2>
          <ul className="about-explore" data-reveal-group>
            {explore.map((item) => (
              <li key={item.href} data-reveal-item>
                <Link href={item.href} className="about-link">
                  <span>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </span>
                  <ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PageCta
        title="Conversemos"
        text="Cuéntanos qué está pasando en tu empresa y acordamos el siguiente paso."
      />
    </PageShell>
  );
}
