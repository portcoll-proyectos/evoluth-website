"use client";

import { forwardRef, useEffect, useRef, type CSSProperties } from "react";
import { X } from "lucide-react";
import type { VideoItem } from "@/lib/content";

/*
 * Portada de marca que ocupa el lugar del video mientras no exista el
 * archivo. Cada índice cambia el ángulo y el tono para que las portadas no
 * se vean idénticas.
 */
export function VideoPlaceholder({
  title,
  index,
}: {
  title: string;
  index: number;
}) {
  return (
    <div
      className="video-placeholder"
      style={{ "--vp-angle": `${(index * 47) % 360}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <svg className="video-placeholder-net" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        {NET_LINKS.map(([a, b], i) => (
          <line
            key={i}
            x1={NET_NODES[(a + index * 3) % NET_NODES.length][0]}
            y1={NET_NODES[(a + index * 3) % NET_NODES.length][1]}
            x2={NET_NODES[(b + index * 3) % NET_NODES.length][0]}
            y2={NET_NODES[(b + index * 3) % NET_NODES.length][1]}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {NET_NODES.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 2.6 : 1.6} />
        ))}
      </svg>
      <span className="video-placeholder-title">{title}</span>
      <span className="video-placeholder-note">Video en preparación</span>
    </div>
  );
}

const NET_NODES: [number, number][] = [
  [30, 40], [92, 22], [160, 58], [228, 30], [300, 52], [372, 26],
  [58, 120], [130, 104], [204, 132], [270, 110], [344, 136],
  [24, 206], [100, 188], [176, 220], [248, 196], [322, 226], [384, 196],
  [64, 280], [142, 266], [220, 288], [296, 270], [366, 284],
];

const NET_LINKS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [1, 7], [2, 7], [2, 8],
  [3, 9], [4, 9], [4, 10], [5, 10], [6, 7], [7, 8], [8, 9], [9, 10],
  [6, 11], [6, 12], [7, 12], [8, 13], [9, 14], [10, 15], [10, 16],
  [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [11, 17], [12, 18],
  [13, 19], [14, 19], [15, 20], [16, 21], [17, 18], [18, 19], [19, 20],
  [20, 21],
];

/* Video de fondo: silenciado, en línea y sin controles; lo maneja el padre. */
export const InlineVideo = forwardRef<
  HTMLVideoElement,
  { item: VideoItem; loop?: boolean; onEnded?: () => void }
>(function InlineVideo({ item, loop = false, onEnded }, ref) {
  return (
    <video
      ref={ref}
      className="inline-video"
      src={item.preview ?? item.src}
      poster={item.poster}
      muted
      playsInline
      loop={loop}
      preload="metadata"
      onEnded={onEnded}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
});

/* Reproductor completo con sonido y controles nativos, en un <dialog>. */
export function VideoDialog({
  item,
  onClose,
}: {
  item: VideoItem | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  return (
    <dialog
      ref={dialogRef}
      className="video-dialog"
      data-lenis-prevent
      aria-label={item ? item.title : "Video"}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {item && (
        <div className="video-dialog-inner">
          <div className="video-dialog-bar">
            <p>{item.title}</p>
            <button
              type="button"
              className="video-dialog-close"
              onClick={onClose}
              aria-label="Cerrar video"
            >
              <X size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          {item.src ? (
            <video
              key={item.slug}
              className="video-dialog-video"
              src={item.src}
              poster={item.poster}
              controls
              autoPlay
              playsInline
            />
          ) : (
            <div className="video-dialog-video">
              <VideoPlaceholder title={item.title} index={0} />
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
