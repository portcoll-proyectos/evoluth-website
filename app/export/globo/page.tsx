import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GlobeExporter from "@/components/GlobeExporter";

export const metadata: Metadata = {
  title: "Exportar globo",
  robots: { index: false, follow: false },
};

/* Herramienta interna: solo existe con `npm run dev`. */
export default function ExportGlobePage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <GlobeExporter />;
}
