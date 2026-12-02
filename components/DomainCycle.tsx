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
import { services } from "@/lib/content";
import { scrollToElement } from "@/lib/scroll-to";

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
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  /* Entrada: el ciclo se dibuja al entrar en pantalla. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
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
        if (stage) window.setTimeout(() => scrollToElement(stage), 150);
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
    if (event.key === "Escape" && open) {
      setActive(-1);
    }
  };

  return (
    <div
      ref={stageRef}
      className={`domain-cycle${visible ? " is-visible" : ""}${
        open ? " is-open" : ""
      }`}
      onKeyDown={onKeyDown}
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
                <line
                  key={item.slug}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={`domain-spoke${
                    active === index ? " is-active" : ""
                  }`}
                  stroke={palette[index].fill}
                />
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
              <button
                key={item.slug}
                type="button"
                className={`domain-node${isActive ? " is-active" : ""}${
                  open && !isActive ? " is-dimmed" : ""
                }`}
                style={
                  {
                    left: pct(at.x),
                    top: pct(at.y),
                    "--node-fill": palette[index].fill,
                    "--node-ink": palette[index].ink,
                    "--stagger": `var(--stagger-${index})`,
                  } as CSSProperties
                }
                aria-expanded={isActive}
                aria-controls="domain-detail"
                onClick={() => select(index)}
              >
                <span className="domain-node-number">{index + 1}</span>
                <span className="domain-node-title">{item.title}</span>
                <Icon
                  className="domain-node-icon"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <p className="domain-hint" aria-hidden={open}>
          Pulsa un eje para ver qué incluye
        </p>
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
    </div>
  );
}
