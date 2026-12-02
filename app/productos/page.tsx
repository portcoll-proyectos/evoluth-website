import type { Metadata } from "next";
import Products from "@/components/Products";
import { PageCta, PageHero, PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Productos",
  description: "Los productos de Evoluth, cada uno con su video de presentación.",
  alternates: { canonical: "/productos" },
};

export default function ProductsPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Productos"
        title="Nuestros productos"
        text="Elige uno para verlo en acción."
      />
      <Products showHead={false} className="page-sheet" />
      <PageCta
        title="¿Quieres verlo con tu equipo?"
        text="Agenda una reunión y te mostramos el producto que más se ajusta a tu empresa."
        action="Agenda una demostración"
      />
    </PageShell>
  );
}
