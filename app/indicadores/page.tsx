import type { Metadata } from "next";
import DeckViewer from "@/components/DeckViewer";
import { PageCta, PageHero, PageShell } from "@/components/PageShell";
import { indicatorsDeck } from "@/lib/content";

export const metadata: Metadata = {
  title: "Indicadores",
  description: "La presentación de Evoluth con sus principales indicadores.",
  alternates: { canonical: "/indicadores" },
};

export default function IndicatorsPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Indicadores"
        title="Evoluth en indicadores"
        text="La presentación de la empresa con sus principales indicadores."
      />
      <section className="page-sheet deck-section" aria-label="Presentación">
        <div className="container">
          <DeckViewer deck={indicatorsDeck} />
        </div>
      </section>
      <PageCta
        title="¿Quieres conversarlo con nuestro equipo?"
        text="Agenda una reunión y revisamos juntos cómo podemos ayudarte."
        action="Conversemos"
      />
    </PageShell>
  );
}
