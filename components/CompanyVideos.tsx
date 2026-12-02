"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Maximize2, Pause, Play } from "lucide-react";
import { companyVideos, type VideoItem } from "@/lib/content";
import { InlineVideo, VideoDialog, VideoPlaceholder } from "./VideoMedia";
import SectionMore from "./SectionMore";
import { scrollToElement } from "@/lib/scroll-to";
import { useHashTarget } from "@/lib/use-hash-target";

gsap.registerPlugin(ScrollTrigger);

/* Duración de cada capítulo cuando todavía no hay archivo de video. */
const PLACEHOLDER_SECONDS = 7;

export default function CompanyVideos({
  showHead = true,
}: {
  showHead?: boolean;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const elapsed = useRef(0);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [dialogItem, setDialogItem] = useState<VideoItem | null>(null);

  const count = companyVideos.length;
  const playing = inView && !paused && !dialogItem;

  const goTo = useCallback((index: number) => {
    elapsed.current = 0;
    barRefs.current.forEach((bar, i) => {
      if (bar) bar.style.transform = `scaleX(${i < index ? 1 : 0})`;
    });
    setActive(index);
  }, []);

  const next = useCallback(() => {
    goTo((active + 1) % count);
  }, [active, count, goTo]);

  /* Enlaces #video-<slug> (submenú del header) abren ese capítulo. */
  const openFromHash = useCallback(
    (slug: string) => {
      const index = companyVideos.findIndex((video) => video.slug === slug);
      if (index < 0) return;
      goTo(index);
      const section = sectionRef.current;
      if (section) window.setTimeout(() => scrollToElement(section), 150);
    },
    [goTo]
  );
  useHashTarget("video-", openFromHash);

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

  /* Reproducción del capítulo activo y barra de progreso. */
  useEffect(() => {
    const item = companyVideos[active];
    const video = videoRefs.current[active];

    videoRefs.current.forEach((other, i) => {
      if (other && i !== active) {
        other.pause();
        other.currentTime = 0;
      }
    });

    if (!playing) {
      video?.pause();
      return;
    }

    if (item.src && video) {
      void video.play().catch(() => setPaused(true));
    }

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const bar = barRefs.current[active];
      let progress = 0;
      if (item.src && video) {
        progress = video.duration ? video.currentTime / video.duration : 0;
      } else {
        elapsed.current += (now - last) / 1000;
        progress = elapsed.current / PLACEHOLDER_SECONDS;
        if (progress >= 1) {
          next();
          return;
        }
      }
      last = now;
      if (bar) bar.style.transform = `scaleX(${Math.min(1, progress)})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      video?.pause();
    };
  }, [active, playing, next]);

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

  const current = companyVideos[active];

  return (
    <section
      className="company"
      id="conocenos"
      aria-labelledby={showHead ? "conocenos-title" : undefined}
      aria-label={showHead ? undefined : "Videos de presentación"}
      ref={sectionRef}
    >
      <div className="container">
        {showHead ? (
        <div className="company-head">
          <h2 id="conocenos-title" data-reveal>
            Conoce Evoluth
          </h2>
          <p data-reveal>
            Tres videos cortos sobre quiénes somos, cómo trabajamos y el equipo
            detrás de cada proyecto.
          </p>
        </div>
        ) : null}

        <div className="company-player">
          <div className="company-stage" ref={stageRef}>
            {companyVideos.map((item, index) => (
              <div
                key={item.slug}
                className={`company-slide${index === active ? " is-active" : ""}`}
              >
                {item.src ? (
                  <InlineVideo
                    item={item}
                    ref={(node) => {
                      videoRefs.current[index] = node;
                    }}
                    onEnded={next}
                  />
                ) : (
                  <VideoPlaceholder title={item.title} index={index} />
                )}
              </div>
            ))}

            <div className="company-overlay">
              <div className="company-caption">
                <p className="company-caption-title" key={current.slug}>
                  {current.title}
                </p>
              </div>
              <div className="company-controls">
                <button
                  type="button"
                  className="company-control"
                  onClick={() => setPaused((value) => !value)}
                  aria-label={paused ? "Reproducir" : "Pausar"}
                >
                  {paused ? (
                    <Play size={18} strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <Pause size={18} strokeWidth={1.8} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  className="company-control company-control-wide"
                  onClick={() => setDialogItem(current)}
                >
                  <Maximize2 size={16} strokeWidth={1.8} aria-hidden="true" />
                  Ver con sonido
                </button>
              </div>
            </div>
          </div>

          <ol className="company-chapters" data-reveal-group>
            {companyVideos.map((item, index) => (
              <li key={item.slug} data-reveal-item>
                <button
                  type="button"
                  className={`company-chapter${
                    index === active ? " is-active" : ""
                  }`}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => {
                    goTo(index);
                    setPaused(false);
                  }}
                >
                  <span className="company-chapter-track" aria-hidden="true">
                    <span
                      className="company-chapter-bar"
                      ref={(node) => {
                        barRefs.current[index] = node;
                      }}
                    />
                  </span>
                  <span className="company-chapter-title">{item.title}</span>
                  <span className="company-chapter-summary">
                    {item.summary}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        {showHead ? (
          <SectionMore href="/conocenos">Más sobre Evoluth</SectionMore>
        ) : null}
      </div>

      <VideoDialog item={dialogItem} onClose={() => setDialogItem(null)} />
    </section>
  );
}
