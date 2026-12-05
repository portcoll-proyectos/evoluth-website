import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./sections.css";
import "./pages.css";
import "./intro.css";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollAnimations from "@/components/ScrollAnimations";
import OffscreenPause from "@/components/OffscreenPause";
import IntroLoader, { introBootScript } from "@/components/IntroLoader";

const montserrat = localFont({
  src: [
    {
      path: "./fonts/Montserrat-Variable.woff2",
      weight: "300 800",
      style: "normal",
    },
    {
      path: "./fonts/Montserrat-Italic-Variable.woff2",
      weight: "400 600",
      style: "italic",
    },
  ],
  variable: "--font-montserrat",
  display: "swap",
  preload: true,
  fallback: ["Segoe UI", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://evoluth.com.ec";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Evoluth · Transformación digital con control",
    template: "%s · Evoluth",
  },
  description:
    "Consultora de transformación digital de la Corporación Empresarial Eljuri. Procesos, tecnología, datos y alianzas, con la seguridad y el cumplimiento incluidos desde el inicio.",
  keywords: [
    "consultoría en transformación digital Ecuador",
    "Corporación Empresarial Eljuri",
    "madurez digital",
    "transformación digital",
    "convergencia de procesos",
    "automatización de procesos",
    "convergencia tecnológica",
    "ciberseguridad",
    "gobierno de datos",
    "analítica de datos",
    "convergencia industrial",
  ],
  applicationName: "Evoluth",
  authors: [{ name: "Evoluth" }],
  creator: "Evoluth",
  publisher: "Evoluth",
  formatDetection: { email: false, address: false, telephone: false },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_EC",
    url: "/",
    siteName: "Evoluth",
    title: "Evoluth · Transformación digital con control",
    description:
      "Consultora de transformación digital de la Corporación Empresarial Eljuri. Procesos, tecnología, datos y alianzas, con la seguridad y el cumplimiento incluidos desde el inicio.",
    images: [
      {
        url: "/og/evoluth-og.png",
        width: 1200,
        height: 630,
        alt: "Evoluth · Transformación digital con control",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Evoluth · Transformación digital con control",
    description:
      "Consultora de transformación digital de la Corporación Empresarial Eljuri. Procesos, tecnología, datos y alianzas, con la seguridad y el cumplimiento incluidos desde el inicio.",
    images: ["/og/evoluth-og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: "#050a0f",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-EC" className={montserrat.variable} suppressHydrationWarning>
      <body>
        {/* Decide antes del primer pintado si se muestra la entrada y con qué tema. */}
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
        <IntroLoader />
        <SmoothScroll />
        <ScrollAnimations />
        <OffscreenPause />
        {children}
      </body>
    </html>
  );
}
