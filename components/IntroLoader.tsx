"use client";

import { useEffect, useRef, useState } from "react";
import { getLenis } from "@/lib/lenis";
import BrandLogo from "./BrandLogo";

/*
 * Pantalla de entrada: logo de la Corporación Empresarial Eljuri junto al de
 * Evoluth, sobre una red que sigue al cursor. Aparece en cada carga completa
 * de la página (entrar o recargar); al navegar entre secciones del sitio no
 * se repite.
 *
 * El logo de la Corporación (la E con el pentágono, fondo transparente) se
 * usa como máscara para verse en blanco sobre el fondo oscuro.
 */
const ELJURI_MARK: string | null = "/brand/eljuri-mark.png";

const MIN_TIME = 2600;
const MAX_WAIT = 6000;
const EXIT_TIME = 950;

type Phase = "loading" | "leaving" | "done";

/*
 * Corre antes del primer pintado: marca que la entrada está activa y, en
 * celulares o equipos modestos, activa el modo liviano (data-power="low"):
 * menos puntos en el globo y redes de productos sin animar.
 */
export const introBootScript = `(function(){var d=document.documentElement;d.setAttribute("data-intro","on");try{var n=navigator,low=matchMedia("(pointer: coarse)").matches||innerWidth<768||(n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=4;if(low)d.setAttribute("data-power","low")}catch(e){}})();`;

export default function IntroLoader() {
  const [phase, setPhase] = useState<Phase>("loading");
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const skipRef = useRef<() => void>(() => undefined);

  /* Ciclo de carga: progreso real (load) con un tiempo mínimo de lucimiento. */
  useEffect(() => {
    const html = document.documentElement;
    if (html.getAttribute("data-intro") !== "on") {
      setPhase("done");
      return;
    }


    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minTime = reduced ? 700 : MIN_TIME;
    const start = performance.now();
    let loaded = document.readyState === "complete";
    let shown = 0;
    let raf = 0;
    let leaving = false;
    const timers: number[] = [];

    html.classList.add("intro-active");
    const lockScroll = () => getLenis()?.stop();
    lockScroll();
    timers.push(window.setTimeout(lockScroll, 60));

    const onLoad = () => {
      loaded = true;
    };
    window.addEventListener("load", onLoad);

    const leave = () => {
      if (leaving) return;
      leaving = true;
      cancelAnimationFrame(raf);
      setPhase("leaving");
      /* La página arranca sus entradas mientras se levanta la cortina. */
      timers.push(
        window.setTimeout(() => {
          html.classList.remove("intro-active");
          getLenis()?.start();
        }, reduced ? 0 : 420)
      );
      timers.push(
        window.setTimeout(() => {
          html.removeAttribute("data-intro");
          setPhase("done");
        }, reduced ? 300 : EXIT_TIME)
      );
    };
    skipRef.current = leave;

    const tick = (now: number) => {
      const elapsed = now - start;
      const timeShare = Math.min(elapsed / minTime, 1);
      /* Sin el evento load, el progreso se queda en 90 % hasta el tope. */
      const ceiling = loaded || elapsed > MAX_WAIT ? 100 : 90;
      const target = Math.min(ceiling, timeShare * 100);
      shown += (target - shown) * 0.12;
      if (target - shown < 0.4) shown = target;
      const value = Math.round(shown);
      if (countRef.current) countRef.current.textContent = String(value);
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown / 100})`;
      if (value >= 100) {
        timers.push(window.setTimeout(leave, reduced ? 0 : 260));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("keydown", onKey);
      html.classList.remove("intro-active");
      getLenis()?.start();
    };
  }, []);

  /* Red de fondo en canvas + seguimiento del cursor (inclinación y foco). */
  useEffect(() => {
    if (phase === "done") return;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let raf = 0;

    type Dot = { x: number; y: number; vx: number; vy: number; r: number };
    let dots: Dot[] = [];

    const resize = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (width * height) / 14000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.6,
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    /* Cursor: destino y posición suavizada. Sin ratón, deriva sola. */
    const pointer = { x: width / 2, y: height / 2, tx: width / 2, ty: height / 2, active: false };

    const onMove = (event: PointerEvent) => {
      pointer.tx = event.clientX;
      pointer.ty = event.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    if (finePointer && !reduced) {
      window.addEventListener("pointermove", onMove);
      document.addEventListener("pointerleave", onLeave);
    }

    const LINK = 130;
    const REACH = 190;

    const draw = (time: number) => {
      if (!pointer.active) {
        pointer.tx = width / 2 + Math.cos(time / 2400) * width * 0.18;
        pointer.ty = height / 2 + Math.sin(time / 1900) * height * 0.16;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      const nx = pointer.x / width - 0.5;
      const ny = pointer.y / height - 0.5;
      root.style.setProperty("--intro-mx", `${(pointer.x / width) * 100}%`);
      root.style.setProperty("--intro-my", `${(pointer.y / height) * 100}%`);
      root.style.setProperty("--intro-rx", `${(-ny * 14).toFixed(2)}deg`);
      root.style.setProperty("--intro-ry", `${(nx * 18).toFixed(2)}deg`);

      const line = "120, 230, 230";
      const node = "155, 234, 234";

      ctx.clearRect(0, 0, width, height);

      for (const dot of dots) {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < -20) dot.x = width + 20;
        if (dot.x > width + 20) dot.x = -20;
        if (dot.y < -20) dot.y = height + 20;
        if (dot.y > height + 20) dot.y = -20;

        /* Los nodos cercanos al cursor se acercan un poco: "lo siguen". */
        const dx = pointer.x - dot.x;
        const dy = pointer.y - dot.y;
        const dist = Math.hypot(dx, dy);
        if (dist < REACH && dist > 1) {
          const pull = (1 - dist / REACH) * 0.6;
          dot.x += (dx / dist) * pull;
          dot.y += (dy / dist) * pull;
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < dots.length; i += 1) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j += 1) {
          const b = dots[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK) continue;
          ctx.strokeStyle = `rgba(${line}, ${(1 - d / LINK) * 0.26})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const dc = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (dc < REACH) {
          ctx.strokeStyle = `rgba(59, 167, 160, ${(1 - dc / REACH) * 0.75})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
        const glow = dc < REACH ? 1 - dc / REACH : 0;
        ctx.fillStyle = `rgba(${node}, ${0.45 + glow * 0.55})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r + glow * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [phase === "done"]); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === "done") return null;

  const showEljuriSlot = ELJURI_MARK !== null || process.env.NODE_ENV !== "production";

  return (
    <div
      ref={rootRef}
      className={`intro${phase === "leaving" ? " is-leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Cargando Evoluth"
      suppressHydrationWarning
    >
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />
      <div className="intro-spot" aria-hidden="true" />

      <div className="intro-stage">
        <div className={`intro-logos${showEljuriSlot ? "" : " is-solo"}`}>
          {showEljuriSlot ? (
            <>
              <div className="intro-logo intro-logo-eljuri">
                {ELJURI_MARK ? (
                  <span
                    className="intro-eljuri-mark"
                    role="img"
                    aria-label="Corporación Empresarial Eljuri"
                    style={{
                      WebkitMaskImage: `url(${ELJURI_MARK})`,
                      maskImage: `url(${ELJURI_MARK})`,
                    }}
                  />
                ) : (
                  <span className="intro-placeholder">Logo Eljuri</span>
                )}
              </div>
              <span className="intro-divider" aria-hidden="true">
                <span />
              </span>
            </>
          ) : null}

          <div className="intro-logo intro-logo-evoluth">
            <span className="intro-word">
              <BrandLogo tone="negative" eager />
            </span>
          </div>
        </div>

        <p className="intro-caption">Una empresa de la Corporación Empresarial Eljuri</p>

        <div className="intro-progress" aria-hidden="true">
          <span className="intro-bar">
            <span ref={barRef} />
          </span>
          <span className="intro-count">
            <span ref={countRef}>0</span>%
          </span>
        </div>
      </div>

      <div className="intro-tools">
        <button type="button" className="intro-tool intro-skip" onClick={() => skipRef.current()}>
          Saltar
        </button>
      </div>
    </div>
  );
}
