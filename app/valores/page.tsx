import type { Metadata } from "next";
import ValuesDetail from "@/components/ValuesDetail";
import { PageCta, PageHero, PageShell } from "@/components/PageShell";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Valores y principios",
  description:
    "Los valores y principios organizacionales que Evoluth comparte con la Corporación Empresarial Eljuri.",
  alternates: { canonical: "/valores" },
};

export default function ValuesPage() {
  return (
    <PageShell>
      <PageHero
        kicker="Valores"
        title="Valores y principios"
        text={`Evoluth es parte de la ${site.group} y comparte los valores y principios de su Código de Ética y Buena Conducta.`}
      />
      <ValuesDetail />
      <PageCta
        title="Mira nuestros productos"
        text="Conoce en video las soluciones que desarrollamos."
        action="Ver productos"
        href="/productos"
      />
    </PageShell>
  );
}
