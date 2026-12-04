"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  BrainCircuit,
  CarFront,
  Cloud,
  Gauge,
  Headset,
  LockKeyhole,
  Package,
  Play,
  ShieldCheck,
  UserSearch,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { products, type VideoItem } from "@/lib/content";
import { InlineVideo, VideoDialog, VideoPlaceholder } from "./VideoMedia";
import SectionMore from "./SectionMore";
import PanelNetwork from "./PanelNetwork";
import { scrollToElement } from "@/lib/scroll-to";
import { useHashTarget } from "@/lib/use-hash-target";

/* Ícono de cada producto en su franja. */
const productIcons: Record<string, LucideIcon> = {
  "e-process": Workflow,
  "e-agent": Headset,
  "e-query": CarFront,
  "e-compliance": ShieldCheck,
  "e-risk": Gauge,
  "e-shield-control": LockKeyhole,
  "e-list": UserSearch,
  "ia-local": BrainCircuit,
  infraestructura: Cloud,
};

/* Tonos de marca que se alternan entre franjas. */
const tones = [
  "#12405E",
  "#1E7A74",
  "#255E7C",
  "#17605C",
  "#2D6E91",
  "#1F5560",
  "#284B6B",
  "#3B5A6E",
  "#1A6B70",
];

/*
 * Paneles en fila: el abierto muestra su video enmarcado y, debajo, el
 * texto; los demás son franjas de color con ícono y nombre en vertical.
 * En móvil la fila pasa a ser una columna.
 */
export default function Products({
  showHead = true,
  className = "",
}: {
  showHead?: boolean;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const hoverTimer = useRef<number | undefined>(undefined);
  const finePointer = useRef(false);

  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [dialogItem, setDialogItem] = useState<VideoItem | null>(null);

  /* Enlaces #producto-<n> (submenú del header) abren ese producto. */
  const openFromHash = useCallback((slug: string) => {
    const index = products.findIndex((product) => product.slug === slug);
    if (index < 0) return;
    setActive(index);
    const section = sectionRef.current;
    if (section) window.setTimeout(() => scrollToElement(section), 150);
  }, []);
  useHashTarget("", openFromHash);

  useEffect(() => {
    finePointer.current = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.3 }
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      window.clearTimeout(hoverTimer.current);
    };
  }, []);

  /* Solo se reproduce el video del panel abierto, y solo a la vista. */
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === active && inView && !reduced && !dialogItem) {
        void video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    });
  }, [active, inView, dialogItem]);

  /* Al pasar el ratón se abre tras una breve pausa, para no abrir paneles
     solo por cruzarlos camino a otro. */
  const hoverOpen = (index: number) => {
    if (!finePointer.current) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActive(index), 140);
  };

  return (
    <section
      className={`products ${className}`.trim()}
      id="productos"
      aria-labelledby={showHead ? "productos-title" : undefined}
      aria-label={showHead ? undefined : "Productos"}
      ref={sectionRef}
    >
      <div className="container">
        {showHead ? (
        <div className="products-head">
          <h2 id="productos-title" data-reveal>
            Nuestros productos
          </h2>
        </div>
        ) : null}

        <ul
          className="products-rail"
          data-reveal-group
          onMouseLeave={() => window.clearTimeout(hoverTimer.current)}
        >
          {products.map((item, index) => {
            const isActive = index === active;
            const infoId = `producto-${item.slug}`;
            const Icon = productIcons[item.slug] ?? Package;
            return (
              <li
                key={item.slug}
                className={`product-panel${isActive ? " is-active" : ""}`}
                style={{ "--tone": tones[index % tones.length] } as CSSProperties}
                data-reveal-item
                onMouseEnter={() => hoverOpen(index)}
              >
                <PanelNetwork seed={index + 1} />

                <div className="product-media">
                  {item.src ? (
                    <InlineVideo
                      item={item}
                      loop
                      ref={(node) => {
                        videoRefs.current[index] = node;
                      }}
                    />
                  ) : (
                    <VideoPlaceholder title={item.title} index={index + 3} />
                  )}
                </div>

                <button
                  type="button"
                  className="product-trigger"
                  aria-expanded={isActive}
                  aria-controls={infoId}
                  onClick={() => setActive(index)}
                >
                  <Icon
                    className="product-trigger-icon"
                    size={22}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span className="product-trigger-label">{item.title}</span>
                </button>

                <div
                  className="product-info"
                  id={infoId}
                  inert={!isActive}
                >
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  {item.src && (
                    <button
                      type="button"
                      className="product-watch"
                      onClick={() => setDialogItem(item)}
                    >
                      <Play size={15} strokeWidth={2} aria-hidden="true" />
                      Ver video
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {showHead ? (
          <SectionMore href="/productos">Ver todos los productos</SectionMore>
        ) : null}
      </div>

      <VideoDialog item={dialogItem} onClose={() => setDialogItem(null)} />
    </section>
  );
}
