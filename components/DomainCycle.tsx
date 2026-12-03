"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Play,
  Building2,
  Cloud,
  Database,
  Handshake,
  ShieldCheck,
  Target,
  TrendingUp,
  UsersRound,
  Workflow,
  X,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services, type VideoItem } from "@/lib/content";
import { VideoDialog } from "./VideoMedia";
import { scrollToElement } from "@/lib/scroll-to";
import { getLenis } from "@/lib/lenis";

gsap.registerPlugin(ScrollTrigger);

const icons = {
  brain: BrainCircuit,
  workflow: Workflow,
  cloud: Cloud,
  database: Database,
  handshake: Handshake,
};

/* Color de cada dominio: `fill` para formas, `ink` para texto sobre blanco. */
/*
 * Tonos de la marca (azul corporativo y verde azulado). `ink` cumple 4,5:1
 * con texto blanco y se usa para el número y el dominio activo.
 */
const palette = [
  { fill: "#12405E", ink: "#12405E", soft: "#E6EEF4" },
  { fill: "#1E7A74", ink: "#1E7A74", soft: "#E3F4F2" },
  { fill: "#2D6E91", ink: "#255E7C", soft: "#E4EFF5" },
  { fill: "#3BA7A0", ink: "#1E7A74", soft: "#E3F4F2" },
  { fill: "#5B7F95", ink: "#46667A", soft: "#EAF0F3" },
];

/*
 * Cruz alrededor del centro: arriba/abajo más cerca (entre el centro y los
 * dominios), izquierda/derecha más lejos para no tocar el círculo central.
 */
const pillars = [
  { label: "Estrategia y liderazgo", icon: Target, angle: -90, radius: 108 },
  { label: "Gobernanza y seguridad", icon: ShieldCheck, angle: 8, radius: 146 },
  { label: "Valor y sostenibilidad", icon: TrendingUp, angle: 90, radius: 112 },
  { label: "Cultura y personas", icon: UsersRound, angle: 172, radius: 146 },
]

/* Geometría en un lienzo de 600 × 600. */
const SIZE = 600;
const C = SIZE / 2;
const RING = 206;
const NODE = 64;
const CENTER = 72;
const GAP = 22;

const toRad = (deg: number) => (deg * Math.PI) / 180;
const nodeAngle = (index: number) => -90 + index * 72;
/* Redondeo fijo: servidor y navegador deben generar el mismo HTML. */
const round = (value: number) => Math.round(value * 100) / 100;
const point = (angle: number, radius: number) => ({
  x: round(C + radius * Math.cos(toRad(angle))),
  y: round(C + radius * Math.sin(toRad(angle))),
});
const pct = (value: number) => `${round((value / SIZE) * 100)}%`;

function arcPath(from: number, to: number) {
  const start = point(from, RING);
  const end = point(to, RING);
  return `M ${start.x} ${start.y} A ${RING} ${RING} 0 0 1 ${end.x} ${end.y}`;
}

export default function DomainCycle() {
  const [active, setActive] = useState(-1);
  const [visible, setVisible] = useState(false);
  const [scrubbed, setScrubbed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  /*
   * Entrada atada al scroll: el diagrama queda fijo mientras se arma en
   * orden. Primero el centro, luego los cuatro pilares en rueda (como un
   * reloj, desde arriba) y al final los cinco ejes, cada uno con el arco
   * que lo une al siguiente. Al subir, la secuencia retrocede.
   */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wheel = stage.querySelector<HTMLElement>(".domain-wheel");
    if (!wheel) return;

    const context = gsap.context(() => {
      const q = gsap.utils.selector(stage);
      const header = () =>
        document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 78;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: stage,
          /* Centrado en el espacio libre bajo el header; si no cabe, arriba. */
          start: () => {
            const free = window.innerHeight - header();
            return stage.offsetHeight > free
              ? `top ${header()}px`
              : `center ${header() + free / 2}px`;
          },
          end: () => `+=${Math.round(window.innerHeight * 1.6)}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          refreshPriority: 1,
          invalidateOnRefresh: true,
        },
      });

      /* 1. Tu empresa */
      tl.fromTo(q(".domain-orbit"), { opacity: 0 }, { opacity: 0.7, duration: 1 }, 0);
      tl.fromTo(
        q(".domain-core"),
        { autoAlpha: 0, scale: 0.4 },
        { autoAlpha: 1, scale: 1, duration: 1, ease: "back.out(1.8)" },
        0
      );

      /* 2. Pilares: saltan uno a uno desde el centro, girando como rueda. */
      q(".domain-pillar").forEach((element, index) => {
        const at = point(pillars[index].angle, pillars[index].radius);
        const pull = () => wheel.offsetWidth / SIZE;
        tl.fromTo(
          element,
          {
            autoAlpha: 0,
            scale: 0.4,
            rotate: -40,
            x: () => (C - at.x) * pull() * 0.75,
            y: () => (C - at.y) * pull() * 0.75,
          },
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "back.out(2.2)",
          },
          1.3 + index * 0.8
        );
      });

      /* 3. Ejes en orden; tras cada uno se dibuja el arco hacia el siguiente. */
      const slots = q(".domain-slot");
      const arcs = q(".domain-arc");
      const spokes = q(".domain-spoke-g");
      const nodeStart = (index: number) => 4.9 + index * 1;
      /* La punta de flecha se pone cuando el arco termina de dibujarse. */
      gsap.set(arcs, {
        strokeDasharray: 1,
        strokeDashoffset: 1,
        attr: { "marker-end": "none" },
      });
      slots.forEach((slot, index) => {
        const at = nodeStart(index);
        tl.fromTo(
          slot,
          { autoAlpha: 0, scale: 0.5 },
          { autoAlpha: 1, scale: 1, duration: 0.8, ease: "back.out(1.7)" },
          at
        );
        const spoke = spokes.find(
          (element) => element.dataset.index === String(index)
        );
        if (spoke) {
          tl.fromTo(spoke, { opacity: 0 }, { opacity: 1, duration: 0.6 }, at + 0.2);
        }
        /* El último arco cierra el ciclo hacia el primer eje. */
        tl.to(arcs[index], { strokeDashoffset: 0, duration: 0.6 }, at + 0.6);
        tl.set(
          arcs[index],
          { attr: { "marker-end": `url(#domain-arrow-${index})` } },
          at + 1.15
        );
      });

      tl.fromTo(
        q(".domain-hint-slot"),
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.6 },
        nodeStart(services.length - 1) + 1.2
      );

      triggerRef.current = tl.scrollTrigger ?? null;
    }, stage);

    setVisible(true);
    setScrubbed(true);
    ScrollTrigger.refresh();

    return () => {
      triggerRef.current = null;
      context.revert();
    };
  }, []);

  /* Con movimiento reducido: el ciclo aparece con fundidos al entrar en pantalla. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  /* Enlaces #servicio-<slug> (hero y footer) abren el dominio. */
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (!hash.startsWith("servicio-")) return;
      const index = services.findIndex(
        (service) => service.slug === hash.replace("servicio-", "")
      );
      if (index >= 0) {
        setVisible(true);
        setActive(index);
        const stage = stageRef.current;
        if (stage) {
          window.setTimeout(() => {
            /* Con la secuencia atada al scroll, vamos a su final (todo visible). */
            if (!triggerRef.current) return scrollToElement(stage);
            /* Las fuentes cambian las alturas: se recalcula antes de medir. */
            const fontsReady = document.fonts?.ready ?? Promise.resolve();
            void fontsReady.then(() => {
              const trigger = triggerRef.current;
              if (!trigger) return;
              ScrollTrigger.refresh();
              const lenis = getLenis();
              /* Lenis debe medir de nuevo: el pin alarga la página. */
              lenis?.resize();
              if (lenis) lenis.scrollTo(trigger.end, { duration: 1.1 });
              else window.scrollTo({ top: trigger.end, behavior: "smooth" });
            });
          }, 150);
        }
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const open = active >= 0;
  const service = open ? services[active] : null;
  const color = open ? palette[active] : palette[0];

  const select = (index: number) =>
    setActive((current) => (current === index ? -1 : index));

  /* Video del eje: el hover muestra el resumen; el clic, el video. */
  const [video, setVideo] = useState<VideoItem | null>(null);
  const openVideo = (index: number) => {
    const item = services[index];
    setVideo({
      slug: `eje-${item.slug}`,
      title: item.title,
      summary: item.summary,
      src: item.video,
      poster: item.poster,
    });
  };

  /*
   * Escritorio con ratón: el panel se abre al pasar el cursor por un eje y
   * se cierra al salir de toda la zona del diagrama (no del círculo, porque
   * la rueda se desplaza al abrir y el círculo deja de estar bajo el cursor).
   */
  const hoverable = useRef(false);
  const activeRef = useRef(active);
  activeRef.current = active;
  const hoverTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const shiftedAt = useRef(0);

  useEffect(() => {
    const query = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 1024px)"
    );
    const update = () => {
      hoverable.current = query.matches;
    };
    update();
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
      window.clearTimeout(hoverTimer.current);
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  const hoverNode = (index: number) => {
    if (!hoverable.current) return;
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(hoverTimer.current);
    /* Mientras la rueda se desplaza, otro círculo puede pasar bajo el cursor. */
    if (performance.now() - shiftedAt.current < 500) return;
    hoverTimer.current = window.setTimeout(() => {
      if (activeRef.current < 0) shiftedAt.current = performance.now();
      setActive(index);
    }, 90);
  };

  const leaveNode = () => window.clearTimeout(hoverTimer.current);

  const leaveStage = () => {
    if (!hoverable.current) return;
    window.clearTimeout(hoverTimer.current);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setActive(-1), 350);
  };

  const enterStage = () => window.clearTimeout(closeTimer.current);
  const step = (delta: number) =>
    setActive((current) => (current + delta + services.length) % services.length);

  /* En móvil el detalle queda debajo: lo acercamos al abrir. */
  useEffect(() => {
    if (!open || !panelRef.current) return;
    if (window.matchMedia("(max-width: 1023px)").matches) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [open, active]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    /* Escape con el video abierto solo cierra el video. */
    if (event.key === "Escape" && open && !video) {
      setActive(-1);
    }
  };

  return (
    /* El contenedor externo es de React; GSAP fija (pin) solo el interno. */
    <div className="domain-cycle-host">
    <div
      ref={stageRef}
      className={`domain-cycle${visible ? " is-visible" : ""}${
        scrubbed ? " is-scrubbed" : ""
      }${open ? " is-open" : ""}`}
      onKeyDown={onKeyDown}
      onPointerEnter={enterStage}
      onPointerLeave={leaveStage}
      style={
        {
          "--domain-fill": color.fill,
          "--domain-ink": color.ink,
          "--domain-soft": color.soft,
        } as CSSProperties
      }
    >
      {services.map((item) => (
        <span
          key={item.slug}
          id={`servicio-${item.slug}`}
          className="domain-anchor"
          aria-hidden="true"
        />
      ))}

      <div className="domain-wheel-wrap">
        <div className="domain-wheel">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="domain-wheel-svg"
            aria-hidden="true"
          >
            <defs>
              {palette.map((tone, index) => (
                <marker
                  key={tone.fill}
                  id={`domain-arrow-${index}`}
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="2.4"
                  markerHeight="2.4"
                  orient="auto-start-reverse"
                >
                  <path d="M0 0 L10 5 L0 10 z" fill={tone.fill} />
                </marker>
              ))}
            </defs>

            <circle
              cx={C}
              cy={C}
              r={RING + 46}
              className="domain-orbit"
            />

            {services.map((item, index) => {
              const from = nodeAngle(index) + GAP;
              const to = nodeAngle(index + 1) - GAP;
              const dimmed = open && active !== index;
              return (
                <path
                  key={item.slug}
                  d={arcPath(from, to)}
                  className={`domain-arc${dimmed ? " is-dimmed" : ""}`}
                  stroke={palette[index].fill}
                  markerEnd={`url(#domain-arrow-${index})`}
                  pathLength={1}
                  style={
                    { "--stagger": `var(--stagger-${index})` } as CSSProperties
                  }
                />
              );
            })}

            {services.map((item, index) => {
              /* El radio de arriba quedaría bajo "Estrategia y liderazgo". */
              if (index === 0) return null;
              const angle = nodeAngle(index);
              const a = point(angle, CENTER + 8);
              const b = point(angle, RING - NODE - 6);
              return (
                <g key={item.slug} className="domain-spoke-g" data-index={index}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={`domain-spoke${
                    active === index ? " is-active" : ""
                  }`}
                  stroke={palette[index].fill}
                />
                </g>
              );
            })}
          </svg>

          <div className="domain-core">
            <Building2 strokeWidth={1.4} aria-hidden="true" />
            <strong>Tu empresa</strong>
          </div>

          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            const at = point(pillar.angle, pillar.radius);
            return (
              <div
                key={pillar.label}
                className="domain-pillar"
                style={{ left: pct(at.x), top: pct(at.y) }}
              >
                <Icon strokeWidth={1.6} aria-hidden="true" />
                <span>{pillar.label}</span>
              </div>
            );
          })}

          {services.map((item, index) => {
            const Icon = icons[item.icon];
            const at = point(nodeAngle(index), RING);
            const isActive = active === index;
            return (
              <div
                key={item.slug}
                className="domain-slot"
                style={{ left: pct(at.x), top: pct(at.y) }}
              >
              <button
                type="button"
                className={`domain-node${isActive ? " is-active" : ""}${
                  open && !isActive ? " is-dimmed" : ""
                }`}
                style={
                  {
                    "--node-fill": palette[index].fill,
                    "--node-ink": palette[index].ink,
                    "--stagger": `var(--stagger-${index})`,
                  } as CSSProperties
                }
                aria-expanded={isActive}
                aria-controls="domain-detail"
                onPointerEnter={() => hoverNode(index)}
                onPointerLeave={leaveNode}
                onClick={() => {
                  /* Con hover el panel ya está abierto: el clic abre el video. */
                  if (hoverable.current) {
                    setActive(index);
                    openVideo(index);
                  } else {
                    select(index);
                  }
                }}
              >
                <span className="domain-node-number">{index + 1}</span>
                <span className="domain-node-title">{item.title}</span>
                <Icon
                  className="domain-node-icon"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
              </div>
            );
          })}
        </div>

        <div className="domain-hint-slot">
          <p className="domain-hint" aria-hidden={open}>
            <span className="domain-hint-touch">
              Pulsa un eje para ver qué incluye
            </span>
            <span className="domain-hint-hover">
              Pasa el cursor por un eje para ver qué incluye y haz clic para
              ver su video
            </span>
          </p>
        </div>
      </div>

      <div
        ref={panelRef}
        id="domain-detail"
        className="domain-detail"
        role="region"
        aria-live="polite"
        aria-label={service ? service.title : "Detalle del eje"}
        inert={!open}
      >
        {service ? (
          <div className="domain-detail-card" key={service.slug}>
            <div className="domain-detail-top">
              <span className="domain-detail-badge">{active + 1}</span>
              <span className="domain-detail-kicker">
                Eje {service.number} de 05
              </span>
              <button
                type="button"
                className="domain-detail-close"
                onClick={() => setActive(-1)}
                aria-label="Cerrar detalle"
              >
                <X size={18} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>

            <h3 className="domain-detail-title">{service.title}</h3>
            <p className="domain-detail-summary">{service.summary}</p>

            <span className="domain-detail-label">Qué incluye</span>
            <ul className="domain-detail-list">
              {service.deliverables.map((deliverable, index) => (
                <li
                  key={deliverable}
                  style={{ "--i": index } as CSSProperties}
                >
                  <span aria-hidden="true" />
                  {deliverable}
                </li>
              ))}
            </ul>

            <div className="domain-detail-outcome">
              <span className="domain-detail-label">Qué cambia</span>
              <p>{service.outcome}</p>
            </div>

            <button
              type="button"
              className="btn btn-primary domain-detail-watch"
              onClick={() => openVideo(active)}
            >
              <Play size={16} strokeWidth={2} aria-hidden="true" />
              Ver video
            </button>

            <div className="domain-detail-foot">
              <Link className="text-link" href="#contacto">
                Hablemos de este eje
                <ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
              </Link>
              <div className="domain-detail-nav">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Eje anterior"
                >
                  <ArrowLeft size={18} strokeWidth={1.8} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Eje siguiente"
                >
                  <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <VideoDialog item={video} onClose={() => setVideo(null)} />
    </div>
    </div>
  );
}
