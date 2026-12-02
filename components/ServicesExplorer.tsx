"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { services } from "@/lib/content";
import { serviceIcons } from "./serviceIcons";

/*
 * Índice lateral fijo con los cinco servicios. Al hacer scroll se marca el
 * servicio que está a la vista; al pulsar uno, la página se desplaza hasta él.
 */
export default function ServicesExplorer() {
  const [active, setActive] = useState(services[0].slug);

  useEffect(() => {
    const blocks = services
      .map((service) => document.getElementById(service.slug))
      .filter((block): block is HTMLElement => Boolean(block));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    blocks.forEach((block) => observer.observe(block));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="svc-explorer page-sheet" aria-label="Detalle de servicios">
      <div className="container svc-explorer-grid">
        <nav className="svc-index" aria-label="Servicios">
          <ul>
            {services.map((service) => {
              const Icon = serviceIcons[service.icon];
              const isActive = active === service.slug;
              return (
                <li key={service.slug}>
                  <a
                    href={`#${service.slug}`}
                    className={`svc-index-link${isActive ? " is-active" : ""}`}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <span className="svc-index-icon" aria-hidden="true">
                      <Icon size={18} strokeWidth={1.8} />
                    </span>
                    {service.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="svc-blocks">
          {services.map((service) => {
            const Icon = serviceIcons[service.icon];
            return (
              <article
                key={service.slug}
                id={service.slug}
                className={`svc-block${active === service.slug ? " is-active" : ""}`}
                aria-labelledby={`${service.slug}-title`}
              >
                <div className="svc-block-head">
                  <span className="svc-block-icon" aria-hidden="true">
                    <Icon size={26} strokeWidth={1.6} />
                  </span>
                  <h2 id={`${service.slug}-title`}>{service.title}</h2>
                </div>
                <p className="svc-block-summary">{service.summary}</p>

                <div className="svc-block-body">
                  <div>
                    <h3>Qué entregamos</h3>
                    <ul className="svc-deliverables">
                      {service.deliverables.map((item) => (
                        <li key={item}>
                          <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="svc-outcome">
                    <h3>Resultado</h3>
                    <p>{service.outcome}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
