import type { Metadata } from "next";
import ServicesExplorer from "@/components/ServicesExplorer";
import { PageCta, PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Servicios",
  description:
    "Madurez digital y convergencia de procesos, tecnología, datos e industria: los cinco ejes con los que Evoluth acompaña la transformación digital de tu empresa.",
  alternates: { canonical: "/servicios" },
  /* Página oculta por ahora: sin enlaces ni indexación. */
  robots: { index: false, follow: false },
};

export default function ServicesPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Servicios"
        title={
          <>
            Cinco ejes para tu{" "}
            <span className="hero-accent">transformación digital.</span>
          </>
        }
        text="Puedes empezar por uno o recorrerlos todos. Cada eje entrega resultados concretos y se conecta con los demás."
      />
      <ServicesExplorer />
      <PageCta
        title="¿No sabes por cuál empezar?"
        text="En una primera reunión revisamos tu situación y te decimos qué eje atender primero."
      />
    </PageShell>
  );
}
