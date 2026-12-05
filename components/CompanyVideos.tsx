"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";
import { companyVideo } from "@/lib/content";
import { InlineVideo, VideoDialog } from "./VideoMedia";
import SectionMore from "./SectionMore";

gsap.registerPlugin(ScrollTrigger);

/*
 * Conoce Evoluth: un solo video institucional. En la página corre en bucle
 * un fragmento sin sonido; el botón principal abre el video completo con
 * sonido en un diálogo.
 */
export default function CompanyVideos({
  showHead = true,
}: {
  showHead?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState(false);

  const playing = inView && !paused && !open;

  /* Con movimiento reducido no hay reproducción automática. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPaused(true);
    }
  }, []);

  /* Solo se reproduce cuando la sección está a la vista. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) void video.play().catch(() => setPaused(true));
    else video.pause();
  }, [playing]);

  /* Entrada: el escenario se abre desde un marco más pequeño al hacer scroll. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { clipPath: "inset(7% 9% 7% 9% round 32px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 20px)",
          ease: "none",
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top 92%",
            end: "top 30%",
            scrub: 0.6,
          },
        },
      );
    }, sectionRef);
    return () => context.revert();
  }, []);

  return (
    <section
      className="company"
      id="conocenos"
      aria-labelledby={showHead ? "conocenos-title" : undefined}
      aria-label={showHead ? undefined : "Video de presentación"}
      ref={sectionRef}
    >
      <div className="container">
        {showHead ? (
          <div className="company-head">
            <h2 id="conocenos-title" data-reveal>
              Conoce Evoluth
            </h2>
            <p data-reveal>{companyVideo.summary}</p>
          </div>
        ) : null}

        <div className="company-stage" ref={stageRef}>
          <InlineVideo item={companyVideo} loop ref={videoRef} />

          <div className="company-overlay">
            <div className="company-caption">
              <p className="company-caption-title">{companyVideo.title}</p>
              <p className="company-caption-meta">{companyVideo.duration}</p>
            </div>
            <div className="company-controls">
              <button
                type="button"
                className="company-control"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? "Reproducir fragmento" : "Pausar fragmento"}
              >
                {paused ? (
                  <Play size={18} strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  <Pause size={18} strokeWidth={1.8} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                className="company-control company-control-wide company-control-primary"
                onClick={() => setOpen(true)}
              >
                <Play size={16} strokeWidth={2} aria-hidden="true" />
                Ver video completo
              </button>
            </div>
          </div>
        </div>

        {showHead ? (
          <SectionMore href="/conocenos">Más sobre Evoluth</SectionMore>
        ) : null}
      </div>

      <VideoDialog
        item={open ? companyVideo : null}
        onClose={() => setOpen(false)}
      />
    </section>
  );
}
