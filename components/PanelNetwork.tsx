import type { CSSProperties } from "react";

/*
 * Red de nodos animada para el fondo de los paneles de productos.
 * Se genera con una semilla fija: el servidor y el navegador dibujan
 * exactamente la misma red, y cada producto tiene la suya.
 */

const SIZE = 400;
const NODES = 130;
const MAX_LINK = 64;

/* Generador pseudoaleatorio determinista (mulberry32). */
function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

function buildNetwork(seed: number) {
  const next = random(seed * 9973 + 17);
  const nodes = Array.from({ length: NODES }, () => ({
    x: round(next() * SIZE),
    y: round(next() * SIZE),
    hub: next() < 0.12,
    delay: round(next() * 4),
  }));

  const links: { a: number; b: number; flow: boolean; delay: number }[] = [];
  nodes.forEach((node, a) => {
    /* Cada nodo se une con sus tres vecinos más cercanos. */
    const near = nodes
      .map((other, b) => ({ b, d: Math.hypot(other.x - node.x, other.y - node.y) }))
      .filter(({ b, d }) => b !== a && d < MAX_LINK)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    near.forEach(({ b }) => {
      if (links.some((link) => link.a === b && link.b === a)) return;
      links.push({ a, b, flow: next() < 0.1, delay: round(next() * 5) });
    });
  });

  return { nodes, links };
}

export default function PanelNetwork({ seed }: { seed: number }) {
  const { nodes, links } = buildNetwork(seed);

  return (
    <svg
      className="panel-net"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {links.map((link, index) => {
        const a = nodes[link.a];
        const b = nodes[link.b];
        return (
          <line
            key={index}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            className={link.flow ? "is-flow" : undefined}
            pathLength={link.flow ? 1 : undefined}
            style={
              link.flow
                ? ({ "--delay": `${link.delay}s` } as CSSProperties)
                : undefined
            }
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      {nodes.map((node, index) => (
        <circle
          key={index}
          cx={node.x}
          cy={node.y}
          r={node.hub ? 2.6 : 1.3}
          className={node.hub ? "is-hub" : undefined}
          style={
            node.hub
              ? ({ "--delay": `${node.delay}s` } as CSSProperties)
              : undefined
          }
        />
      ))}
    </svg>
  );
}
