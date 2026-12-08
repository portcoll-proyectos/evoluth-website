"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
} from "lucide-react";
import type { Deck } from "@/lib/content";
import PanelNetwork from "./PanelNetwork";

/*
 * Visor de la presentación: cada diapositiva es una imagen exportada del
 * PowerPoint. Flechas, teclado, deslizar en móvil, miniaturas y pantalla
 * completa. Sin diapositivas, muestra una portada de marca.
 */
export default function DeckViewer({ deck }: { deck: Deck }) {
  if (deck.html) return <DeckFrame deck={deck} src={deck.html} />;
  return <DeckSlides deck={deck} />;
}

/*
 * Presentación web interactiva dentro de un marco 16:9. Ella misma maneja
 * sus diapositivas (flechas, teclado, menú); aquí solo se agregan pantalla
 * completa y la opción de abrirla aparte.
 */
function DeckFrame({ deck, src }: { deck: Deck; src: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    const stage = stageRef.current;
    if (!stage) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.requestFullscreen?.().catch(() => undefined);
  };

  return (
    <div className="deck">
      <div
        ref={stageRef}
        className={`deck-stage deck-stage-frame${fullscreen ? " is-fullscreen" : ""}`}
      >
        <iframe
          className="deck-frame"
          src={src}
          title={deck.title}
          allow="fullscreen"
          allowFullScreen
          loading="lazy"
        />
      </div>

      <div className="deck-bar">
        <p className="deck-hint">
          Haz clic en la presentación y usa las flechas del teclado para avanzar.
        </p>
        <div className="deck-actions">
          <a className="deck-action" href={src} target="_blank" rel="noopener">
            <ExternalLink size={16} strokeWidth={1.8} aria-hidden="true" />
            Abrir en otra pestaña
          </a>
          <button type="button" className="deck-action" onClick={toggleFullscreen}>
            {fullscreen ? (
              <Minimize2 size={16} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Maximize2 size={16} strokeWidth={1.8} aria-hidden="true" />
            )}
            {fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeckSlides({ deck }: { deck: Deck }) {
  const total = deck.slides.length;
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLOListElement>(null);
  const swipeStart = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => {
      if (!total) return;
      setIndex(Math.min(Math.max(next, 0), total - 1));
    },
    [total]
  );

  /* La miniatura activa queda a la vista dentro de su fila. */
  useEffect(() => {
    const thumb = thumbsRef.current?.children[index] as HTMLElement | undefined;
    thumb?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [index]);

  /* Precarga la siguiente diapositiva para que el cambio sea inmediato. */
  useEffect(() => {
    const next = deck.slides[index + 1];
    if (!next) return;
    const image = new window.Image();
    image.src = next;
  }, [index, deck.slides]);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    const stage = stageRef.current;
    if (!stage) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage.requestFullscreen?.().catch(() => undefined);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      go(0);
    } else if (event.key === "End") {
      event.preventDefault();
      go(total - 1);
    }
  };

  if (!total) {
    return (
      <div className="deck">
        <div className="deck-stage deck-empty">
          <PanelNetwork seed={11} />
          <div className="deck-empty-copy">
            <p className="deck-empty-title">{deck.title}</p>
            <p className="deck-empty-note">Presentación en preparación</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="deck">
      <div
        ref={stageRef}
        className={`deck-stage${fullscreen ? " is-fullscreen" : ""}`}
        role="region"
        aria-roledescription="presentación"
        aria-label={deck.title}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse") swipeStart.current = event.clientX;
        }}
        onPointerUp={(event) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (start === null) return;
          const delta = event.clientX - start;
          if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={deck.slides[index]}
          className="deck-slide"
          src={deck.slides[index]}
          alt={`Diapositiva ${index + 1} de ${total}`}
          draggable={false}
        />

        <button
          type="button"
          className="deck-arrow deck-arrow-prev"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="Diapositiva anterior"
        >
          <ChevronLeft size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="deck-arrow deck-arrow-next"
          onClick={() => go(index + 1)}
          disabled={index === total - 1}
          aria-label="Diapositiva siguiente"
        >
          <ChevronRight size={22} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>

      <div className="deck-bar">
        <p className="deck-count" aria-live="polite">
          {index + 1} <span>/ {total}</span>
        </p>
        <div className="deck-actions">
          {deck.pdf ? (
            <a className="deck-action" href={deck.pdf} download>
              <Download size={16} strokeWidth={1.8} aria-hidden="true" />
              Descargar PDF
            </a>
          ) : null}
          <button type="button" className="deck-action" onClick={toggleFullscreen}>
            {fullscreen ? (
              <Minimize2 size={16} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Maximize2 size={16} strokeWidth={1.8} aria-hidden="true" />
            )}
            {fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          </button>
        </div>
      </div>

      <ol className="deck-thumbs" ref={thumbsRef} aria-label="Diapositivas">
        {deck.slides.map((slide, slideIndex) => (
          <li key={slide}>
            <button
              type="button"
              className={`deck-thumb${slideIndex === index ? " is-active" : ""}`}
              onClick={() => go(slideIndex)}
              aria-label={`Ir a la diapositiva ${slideIndex + 1}`}
              aria-current={slideIndex === index ? "true" : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slide} alt="" loading="lazy" draggable={false} />
              <span>{slideIndex + 1}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
