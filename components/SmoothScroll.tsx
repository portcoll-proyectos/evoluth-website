"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis, setLenis } from "@/lib/lenis";

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = -84;

/*
 * Destinos que son secciones completas (#contacto, #conocenos...). Los
 * enlaces internos de menús (#servicio-..., #producto-...) los atienden sus
 * propios componentes.
 */
function sectionFromHash(hash: string): HTMLElement | null {
  if (!/^#[\w-]+$/.test(hash)) return null;
  const target = document.getElementById(hash.slice(1));
  return target?.tagName === "SECTION" ? target : null;
}

/*
 * Lleva a la sección. Antes recalcula las alturas (los bloques fijados con
 * ScrollTrigger alargan la página) y al terminar corrige si algo se movió.
 */
function scrollToSection(target: HTMLElement, smooth = true) {
  const lenis = getLenis();
  ScrollTrigger.refresh();
  if (!lenis) {
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
    return;
  }
  lenis.resize();
  /* Lenis ya respeta el scroll-margin-top de la sección (alto del header). */
  const settle = () => {
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    if (Math.abs(target.getBoundingClientRect().top - margin) > 4) {
      lenis.scrollTo(target, { immediate: true, force: true });
    }
  };
  if (smooth) {
    lenis.scrollTo(target, { duration: 1.1, force: true, onComplete: settle });
  } else {
    lenis.scrollTo(target, { immediate: true, force: true });
    window.setTimeout(settle, 120);
  }
}

/*
 * Si el clic viene del menú móvil, la página sigue bloqueada hasta que el
 * menú se cierra: se espera a eso antes de desplazar.
 */
function afterMenuCloses(run: () => void) {
  const html = document.documentElement;
  if (!html.classList.contains("menu-open")) {
    run();
    return;
  }
  const observer = new MutationObserver(() => {
    if (html.classList.contains("menu-open")) return;
    observer.disconnect();
    window.clearTimeout(fallback);
    requestAnimationFrame(run);
  });
  observer.observe(html, { attributes: true, attributeFilter: ["class"] });
  const fallback = window.setTimeout(() => observer.disconnect(), 2000);
}

/* Vuelve al comienzo de la página. */
function scrollToTop() {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(0, { duration: 1.1, force: true });
  else window.scrollTo({ top: 0, behavior: "smooth" });
}

export default function SmoothScroll() {
  const pathname = usePathname();
  const startAtTop = useRef(false);

  /* Lenis conserva la posición entre páginas: al cambiar de página por un
     enlace, se vuelve arriba. */
  useEffect(() => {
    if (!startAtTop.current) return;
    startAtTop.current = false;
    if (window.location.hash) return;
    getLenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  /*
   * Enlaces a una sección de esta misma página (y al inicio estando en él):
   * se atienden antes que el Link de Next para que funcionen cada vez,
   * aunque la URL ya tenga ese hash.
   */
  useEffect(() => {
    const onClickCapture = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.classList.contains("skip-link")) return;
      const href = anchor.getAttribute("href") ?? "";

      /* Logo e "Inicio" estando ya en el inicio: vuelve al comienzo. */
      if (href === "/" && window.location.pathname === "/") {
        event.preventDefault();
        if (window.location.hash) window.history.replaceState(null, "", "/");
        afterMenuCloses(scrollToTop);
        return;
      }

      /* Enlace a otra página sin #: la nueva página empieza arriba. */
      if (href.startsWith("/") && !href.includes("#") && href !== window.location.pathname) {
        startAtTop.current = true;
      }

      let hash: string | null = null;
      if (href.startsWith("#")) hash = href;
      else if (href.startsWith(`${window.location.pathname}#`)) hash = href.slice(window.location.pathname.length);
      if (!hash) return;
      const target = sectionFromHash(hash);
      if (!target) return;

      event.preventDefault();
      if (window.location.hash === hash) window.history.replaceState(null, "", hash);
      else window.history.pushState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));

      afterMenuCloses(() => scrollToSection(target));
    };
    document.addEventListener("click", onClickCapture, true);
    return () => document.removeEventListener("click", onClickCapture, true);
  }, []);

  /*
   * Al llegar desde otra página (o al recargar) con #seccion en la URL, se
   * baja a ella cuando la página ya tiene sus alturas finales.
   */
  useEffect(() => {
    const hash = window.location.hash;
    if (!sectionFromHash(hash)) return;
    let cancelled = false;
    const timers: number[] = [];
    const go = () => {
      if (cancelled) return;
      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      void fontsReady.then(() => {
        timers.push(
          window.setTimeout(() => {
            const target = sectionFromHash(window.location.hash);
            if (!cancelled && target) scrollToSection(target, false);
          }, 250)
        );
      });
    };
    const html = document.documentElement;
    if (html.hasAttribute("data-intro")) {
      /* Primero termina la pantalla de entrada. */
      const observer = new MutationObserver(() => {
        if (html.hasAttribute("data-intro")) return;
        observer.disconnect();
        go();
      });
      observer.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
      return () => {
        cancelled = true;
        observer.disconnect();
        timers.forEach(clearTimeout);
      };
    }
    go();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [pathname]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      setLenis(null);
      return;
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });

    setLenis(lenis);

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        "a[href]"
      );
      if (!anchor || anchor.target === "_blank") return;
      if (anchor.classList.contains("skip-link")) return;

      const href = anchor.getAttribute("href");
      if (!href) return;

      let hash: string | null = null;
      if (href.startsWith("#")) {
        hash = href;
      } else if (
        href.startsWith("/#") &&
        window.location.pathname === "/"
      ) {
        hash = href.slice(1);
      }

      if (!hash) return;
      if (hash === "#" || hash === "#top") {
        event.preventDefault();
        lenis.scrollTo(0, { duration: 1.1 });
        window.history.pushState(null, "", hash === "#top" ? "#top" : "/");
        return;
      }

      let target: Element | null = null;
      try {
        target = document.querySelector(hash);
      } catch {
        return;
      }
      if (!target) return;

      event.preventDefault();
      lenis.scrollTo(target, { offset: HEADER_OFFSET, duration: 1.1 });
      window.history.pushState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    };

    document.addEventListener("click", onClick);

    const refresh = () => ScrollTrigger.refresh();
    const onLoad = () => refresh();

    document.fonts?.ready.then(refresh).catch(() => undefined);
    window.addEventListener("load", onLoad);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", onLoad);
      lenis.off("scroll", onScroll);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}
