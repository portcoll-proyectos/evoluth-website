import type { CSSProperties } from "react";

export type GraphicKind =
  | "personas"
  | "disciplina"
  | "excelencia"
  | "respeto"
  | "cliente"
  | "marca";

const d = (n: number) => ({ "--d": n }) as CSSProperties;

/*
 * Ilustraciones de línea para cada valor y principio. La animación se
 * dispara cuando un ancestro tiene la clase `vg-play`; el estado final es
 * el estilo base, así que sin animación (movimiento reducido) se ve completo.
 */
export default function ValueGraphic({ kind }: { kind: GraphicKind }) {
  return (
    <svg
      className={`vg vg-${kind}`}
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
    >
      {kind === "personas" && (
        <>
          <line className="vg-base" x1="16" y1="104" x2="144" y2="104" />
          <rect className="vg-step" style={d(0)} x="28" y="78" width="30" height="26" rx="3" />
          <rect className="vg-step" style={d(1)} x="65" y="56" width="30" height="48" rx="3" />
          <rect className="vg-step" style={d(2)} x="102" y="30" width="30" height="74" rx="3" />
          <circle className="vg-climber" cx="43" cy="66" r="7" />
        </>
      )}

      {kind === "disciplina" && (
        <>
          <line className="vg-track" x1="14" y1="86" x2="146" y2="86" pathLength={1} />
          {[0, 1, 2, 3, 4].map((i) => {
            const x = 16 + i * 27;
            return (
              <g key={i} style={d(i)}>
                <line className="vg-tick" x1={x + 10} y1="80" x2={x + 10} y2="92" />
                <rect className="vg-box" x={x} y="38" width="20" height="20" rx="4" />
                <path
                  className="vg-check"
                  d={`M${x + 5} ${48} l4 4 l7 -8`}
                  pathLength={1}
                />
              </g>
            );
          })}
        </>
      )}

      {kind === "excelencia" && (
        <>
          <circle className="vg-ring" style={d(0)} cx="74" cy="62" r="44" pathLength={1} />
          <circle className="vg-ring" style={d(1)} cx="74" cy="62" r="29" pathLength={1} />
          <circle className="vg-ring" style={d(2)} cx="74" cy="62" r="14" pathLength={1} />
          <circle className="vg-bull" cx="74" cy="62" r="5" />
          <path className="vg-arrow" d="M150 10 L79 57" pathLength={1} />
          <path className="vg-arrow-head" d="M136 8 L150 10 L146 24" />
        </>
      )}

      {kind === "respeto" && (
        <>
          <circle className="vg-blob vg-blob-a" cx="62" cy="50" r="27" />
          <circle className="vg-blob vg-blob-b" cx="98" cy="50" r="27" />
          <circle className="vg-blob vg-blob-c" cx="80" cy="80" r="27" />
        </>
      )}

      {kind === "cliente" && (
        <>
          <circle className="vg-orbit" cx="80" cy="60" r="44" pathLength={1} />
          <circle className="vg-person" cx="80" cy="50" r="9" />
          <path className="vg-person" d="M63 80 q17 -22 34 0" />
          <g className="vg-satellites">
            <circle className="vg-dot" cx="80" cy="16" r="6" />
            <circle className="vg-dot" cx="118.1" cy="82" r="6" />
            <circle className="vg-dot" cx="41.9" cy="82" r="6" />
          </g>
        </>
      )}

      {kind === "marca" && (
        <>
          <circle className="vg-ripple" style={d(0)} cx="80" cy="62" r="40" />
          <circle className="vg-ripple" style={d(1)} cx="80" cy="62" r="40" />
          <circle className="vg-ripple" style={d(2)} cx="80" cy="62" r="40" />
          <path
            className="vg-shield"
            d="M80 28 L106 38 V58 C106 76 94 86 80 92 C66 86 54 76 54 58 V38 Z"
            pathLength={1}
          />
          <path className="vg-shield-mark" d="M70 60 l7 7 l14 -16" pathLength={1} />
        </>
      )}
    </svg>
  );
}
