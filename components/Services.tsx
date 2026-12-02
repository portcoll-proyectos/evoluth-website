import DomainCycle from "./DomainCycle";
import SectionMore from "./SectionMore";

export default function Services() {
  return (
    <section className="services" id="convergencia">
      <div className="container">
        <div className="services-heading">
          <h2 data-reveal>
            Cinco ejes, una sola{" "}
            <span className="services-accent">transformación digital.</span>
          </h2>
        </div>

        <DomainCycle />
        <SectionMore href="/transformacion">
          Más sobre la transformación digital
        </SectionMore>
      </div>
    </section>
  );
}
