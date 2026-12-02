"use client";

import { useEffect, useRef } from "react";
import { corporatePrinciples, corporateValues } from "@/lib/content";
import ValueGraphic from "./ValueGraphic";
import { slugify } from "@/lib/slugify";

/* Cada tarjeta reproduce su gráfico la primera vez que entra en pantalla. */
function usePlayOnView() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("vg-play");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.45 }
    );
    root.querySelectorAll(".vd-card").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);
  return ref;
}

export default function ValuesDetail() {
  const ref = usePlayOnView();

  return (
    <section className="page-sheet vd" aria-label="Valores y principios">
      <div className="container" ref={ref}>
        <div className="vd-group">
          <h2 className="vd-title" data-reveal>
            Valores
          </h2>
          <ul className="vd-grid" data-reveal-group>
            {corporateValues.map((value) => (
              <li
                key={value.title}
                id={slugify(value.title)}
                className="vd-card"
                data-reveal-item
              >
                <ValueGraphic kind={value.graphic} />
                <h3>{value.title}</h3>
                <p>{value.body}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="vd-group">
          <h2 className="vd-title" data-reveal>
            Principios organizacionales
          </h2>
          <ul className="vd-grid vd-grid-principles" data-reveal-group>
            {corporatePrinciples.map((principle) => (
              <li
                key={principle.title}
                id={slugify(principle.title)}
                className="vd-card vd-card-dark"
                data-reveal-item
              >
                <ValueGraphic kind={principle.graphic} />
                <h3>{principle.title}</h3>
                <p>{principle.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
