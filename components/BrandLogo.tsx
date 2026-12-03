"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Logo de Evoluth con la red animada (firma oficial).
 * Primero se pinta el fotograma fijo (ligero); cuando la página terminó de
 * cargar y el logo está a la vista, se cambia por la versión animada.
 * Con movimiento reducido se queda fijo.
 *
 * tone: "negative" para fondos oscuros, "positive" para fondos claros.
 */
type Props = {
  tone: "negative" | "positive";
  className?: string;
  alt?: string;
  /* Carga la animación de inmediato (por ejemplo, en el loader). */
  eager?: boolean;
};

export const BRAND_LOGO_SIZE = { width: 419, height: 150 };

export default function BrandLogo({ tone, className, alt = "Evoluth", eager = false }: Props) {
  const staticSrc = `/brand/evoluth-logo-static-${tone}.webp`;
  const animSrc = `/brand/evoluth-logo-anim-${tone}.webp`;
  const [animated, setAnimated] = useState(eager);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (animated) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = ref.current;
    if (!img) return;

    let visible = false;
    let loaded = document.readyState === "complete";
    const swap = () => {
      if (visible && loaded) setAnimated(true);
    };
    const onLoad = () => {
      loaded = true;
      swap();
    };
    window.addEventListener("load", onLoad);

    /* Las variantes ocultas (display: none u opacidad 0) no se descargan
       hasta que se vuelven visibles. */
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && getComputedStyle(img).opacity !== "0";
      swap();
    });
    observer.observe(img);

    /* El header alterna variantes por opacidad: se revisa al hacer scroll. */
    const onScroll = () => {
      if (getComputedStyle(img).opacity !== "0" && img.getBoundingClientRect().width > 0) {
        visible = true;
        swap();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("load", onLoad);
      window.removeEventListener("scroll", onScroll);
    };
  }, [animated]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={animated ? animSrc : staticSrc}
      alt={alt}
      width={BRAND_LOGO_SIZE.width}
      height={BRAND_LOGO_SIZE.height}
      className={className}
      decoding="async"
      draggable={false}
    />
  );
}
