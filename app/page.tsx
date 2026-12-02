import SiteHeader from "@/components/SiteHeader";
import Hero from "@/components/Hero";
import Frameworks from "@/components/Frameworks";
import Services from "@/components/Services";
import Products from "@/components/Products";
import CorporateValues from "@/components/CorporateValues";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <CorporateValues />
        {/* Conócenos (<CompanyVideos />) oculto por ahora. */}
        <Services />
        <Frameworks />
        <Products />
        {/* Servicios (<HomeServices />) oculto por ahora. */}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
