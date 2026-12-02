import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { corporatePrinciples, corporateValues, site } from "@/lib/content";

function CheckList({ label, items }: { label: string; items: { title: string }[] }) {
  return (
    <div className="values-row">
      <h3 className="values-row-label">{label}</h3>
      <ul className="values-checks" data-reveal-group>
        {items.map((item) => (
          <li key={item.title} data-reveal-item>
            <Check size={16} strokeWidth={2.2} aria-hidden="true" />
            {item.title}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function CorporateValues() {
  return (
    <section className="values" id="valores" aria-labelledby="valores-title">
      <div className="container">
        <div className="values-card" data-reveal>
          <div className="values-lead">
            <h2 id="valores-title">Valores y principios</h2>
            <Link href="/valores" className="values-cta">
              Conoce nuestros valores
              <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>

          <div className="values-detail">
            <div className="values-brand">
              <Image
                src="/brand/evoluth-wordmark-negative.png"
                alt="Evoluth"
                width={512}
                height={102}
                sizes="160px"
                className="values-logo"
              />
              <p>
                Parte de la {site.group}
              </p>
            </div>

            <CheckList label="Valores" items={corporateValues} />
            <CheckList label="Principios" items={corporatePrinciples} />
          </div>
        </div>
      </div>
    </section>
  );
}
