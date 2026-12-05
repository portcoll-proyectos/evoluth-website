"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import AstralShell from "./AstralShell";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const context = gsap.context(() => {
      gsap.to(copyRef.current, {
        yPercent: -5,
        opacity: 0.5,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section className="hero" id="inicio" ref={sectionRef}>
      <div className="hero-grid" aria-hidden="true" />

      <div className="hero-astral" aria-hidden="true">
        <AstralShell
          colors={["#4FB8B2", "#C8F8F4"]}
          backgroundColor="transparent"
          nodes={2200}
          connections={4}
          reach={0.21}
          clustering={0.88}
          chords={0.35}
          radius={0.38}
          originX={0.7}
          originY={0.46}
          lineOpacity={0.6}
          nodeSize={0.8}
          depthFade={0.9}
          spin={0.6}
          tilt={16}
          hoverRadius={0.1}
          hoverBoost={0.75}
          pulseSpeed={1.2}
          seed={9}
          dpr={1.5}
        />
      </div>

      <div className="container hero-inner">
        <div className="hero-layout">
          <div className="hero-copy" ref={copyRef}>
            <p className="hero-kicker">
              Una empresa de la Corporación Empresarial Eljuri
            </p>

            <h1 className="hero-title">
              <span className="hero-line">
                <span>Impulsamos</span>
              </span>
              <span className="hero-line">
                <span>tu empresa hacia</span>
              </span>
              <span className="hero-line">
                <span>una nueva era de</span>
              </span>
              <span className="hero-line">
                <span className="hero-accent">transformación digital.</span>
              </span>
            </h1>


            <div className="hero-actions">
              <Link href="#contacto" className="btn btn-primary btn-lg">
                Agenda un diagnóstico
                <ArrowUpRight size={17} strokeWidth={2} aria-hidden="true" />
              </Link>
              <Link href="#conocenos" className="btn btn-ghost btn-lg">
                Conoce Evoluth
                <ArrowDown size={17} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
