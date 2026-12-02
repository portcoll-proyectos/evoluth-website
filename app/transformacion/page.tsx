import type { Metadata } from "next";
import DomainCycle from "@/components/DomainCycle";
import Frameworks from "@/components/Frameworks";
import { PageCta, PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Transformación digital",
  description:
    "Los cinco ejes de convergencia digital con los que Evoluth acompaña a las empresas: madurez digital, procesos, tecnología, datos e industria.",
  alternates: { canonical: "/transformacion" },
};

export default function TransformationPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Transformación"
        title={
          <>
            Cinco ejes, una sola{" "}
            <span className="hero-accent">transformación digital.</span>
          </>
        }
        text="Cada eje resuelve una parte del cambio y todos giran alrededor de tu empresa. Pulsa uno para ver qué incluye."
      />

      <section className="page-sheet tf" aria-label="Ejes de convergencia digital">
        <div className="container">
          <DomainCycle />
        </div>
      </section>

      <Frameworks />

      <PageCta
        title="¿Por qué eje empezamos?"
        text="En una primera reunión revisamos tu situación y te proponemos una ruta."
      />
    </PageShell>
  );
}
