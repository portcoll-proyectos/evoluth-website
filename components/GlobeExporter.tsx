"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  createAstralScene,
  type AstralScene,
  type AstralSceneOptions,
} from "@/lib/astral-scene";

/* Mismos parámetros que el hero (components/Hero.tsx). */
const HERO_OPTIONS: AstralSceneOptions = {
  colors: ["#4FB8B2", "#C8F8F4"],
  nodes: 2200,
  connections: 4,
  reach: 0.21,
  clustering: 0.88,
  chords: 0.35,
  lineOpacity: 0.6,
  nodeSize: 0.8,
  depthFade: 0.9,
  spin: 0.6,
  tilt: 16,
  pulseSpeed: 1.2,
  seed: 9,
};

/* Segundos que tarda el hero en dar una vuelta completa. */
const ONE_TURN = (Math.PI * 2) / (0.6 * 0.32);

type Settings = {
  width: number;
  height: number;
  fps: number;
  seconds: number;
  background: string;
  radius: number;
  originX: number;
  originY: number;
  nodeSize: number;
};

const INITIAL: Settings = {
  width: 1920,
  height: 1080,
  fps: 30,
  seconds: Math.round(ONE_TURN * 100) / 100,
  background: "transparent",
  radius: 0.42,
  originX: 0.5,
  originY: 0.5,
  nodeSize: 0.8,
};

type DirectoryHandle = {
  getFileHandle: (
    name: string,
    options: { create: boolean }
  ) => Promise<{
    createWritable: () => Promise<{
      write: (data: Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
};

export default function GlobeExporter() {
  const renderRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<AstralScene | null>(null);
  const cancelRef = useRef(false);
  const playRef = useRef(0);

  const [settings, setSettings] = useState<Settings>(INITIAL);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const totalFrames = Math.max(1, Math.round(settings.seconds * settings.fps));

  function paintPreview() {
    const source = renderRef.current;
    const preview = previewRef.current;
    if (!source || !preview) return;
    const ctx = preview.getContext("2d");
    if (!ctx) return;
    const maxWidth = 960;
    const scale = Math.min(1, maxWidth / source.width);
    preview.width = Math.round(source.width * scale);
    preview.height = Math.round(source.height * scale);
    ctx.clearRect(0, 0, preview.width, preview.height);
    ctx.drawImage(source, 0, 0, preview.width, preview.height);
  }

  function renderAt(seconds: number) {
    sceneRef.current?.renderFrame(seconds, settings.seconds);
    paintPreview();
  }

  /* Crea la escena cada vez que cambia algo que afecta al cuadro. */
  useEffect(() => {
    const canvas = renderRef.current;
    if (!canvas) return;
    const scene = createAstralScene(canvas, {
      ...HERO_OPTIONS,
      backgroundColor: settings.background,
      radius: settings.radius,
      originX: settings.originX,
      originY: settings.originY,
      nodeSize: settings.nodeSize,
      interactive: false,
      draggable: false,
      clickPulse: false,
      dpr: 1,
    });
    sceneRef.current = scene;
    scene.renderFrame(time, settings.seconds);
    paintPreview();

    /* Gancho para render automatizado (scripts que manejan el navegador). */
    const automation = window as unknown as Record<string, unknown>;
    automation.__globeExport = {
      fps: settings.fps,
      seconds: settings.seconds,
      frames: Math.max(1, Math.round(settings.seconds * settings.fps)),
      renderFrame(index: number) {
        scene.renderFrame(index / settings.fps, settings.seconds);
        return canvas.toDataURL("image/png");
      },
    };

    return () => {
      delete automation.__globeExport;
      scene.destroy();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  useEffect(() => {
    if (!playing) return;
    const started = performance.now() - time * 1000;
    const tick = (now: number) => {
      const t = ((now - started) / 1000) % settings.seconds;
      setTime(t);
      renderAt(t);
      playRef.current = requestAnimationFrame(tick);
    };
    playRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(playRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, settings]);

  async function exportFrames() {
    const picker = (
      window as unknown as {
        showDirectoryPicker?: (o: { mode: string }) => Promise<DirectoryHandle>;
      }
    ).showDirectoryPicker;
    if (!picker) {
      setProgress("Este navegador no permite guardar carpetas. Usa Chrome o Edge.");
      return;
    }
    let directory: DirectoryHandle;
    try {
      directory = await picker({ mode: "readwrite" });
    } catch {
      return;
    }

    setPlaying(false);
    setExporting(true);
    cancelRef.current = false;
    const canvas = renderRef.current!;
    const digits = String(totalFrames).length < 5 ? 5 : String(totalFrames).length;

    try {
      for (let index = 0; index < totalFrames; index += 1) {
        if (cancelRef.current) {
          setProgress(`Cancelado en el cuadro ${index} de ${totalFrames}.`);
          return;
        }
        sceneRef.current?.renderFrame(index / settings.fps, settings.seconds);
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("toBlob vacío"))),
            "image/png"
          )
        );
        const name = `globo_${String(index).padStart(digits, "0")}.png`;
        const file = await directory.getFileHandle(name, { create: true });
        const writable = await file.createWritable();
        await writable.write(blob);
        await writable.close();
        if (index % 10 === 0 || index === totalFrames - 1) {
          paintPreview();
          setProgress(`Cuadro ${index + 1} de ${totalFrames}`);
        }
      }
      setProgress(
        `Listo: ${totalFrames} PNG a ${settings.fps} fps (${settings.seconds}s, bucle perfecto).`
      );
    } catch (error) {
      setProgress(`Error: ${(error as Error).message}`);
    } finally {
      setExporting(false);
    }
  }

  function field<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  const numberInput = (
    key: keyof Settings,
    label: string,
    step: number,
    min: number,
    max?: number
  ) => (
    <label style={styles.label}>
      {label}
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={settings[key] as number}
        disabled={exporting}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (Number.isFinite(value) && value >= min) field(key, value as never);
        }}
        style={styles.input}
      />
    </label>
  );

  const transparent = settings.background === "transparent";

  return (
    <div style={styles.page}>
      <div style={styles.hidden} aria-hidden="true">
        <canvas
          ref={renderRef}
          style={{
            display: "block",
            width: settings.width,
            height: settings.height,
          }}
        />
      </div>

      <aside style={styles.panel}>
        <h1 style={styles.title}>Exportar globo del hero</h1>
        <p style={styles.note}>
          Genera una secuencia PNG cuadro a cuadro. Con fondo transparente se
          puede montar sobre cualquier vídeo. El último cuadro empalma con el
          primero.
        </p>

        <div style={styles.grid}>
          {numberInput("width", "Ancho (px)", 1, 16)}
          {numberInput("height", "Alto (px)", 1, 16)}
          {numberInput("fps", "FPS", 1, 1, 120)}
          {numberInput("seconds", "Duración (s)", 0.01, 1)}
        </div>
        <p style={styles.hint}>
          Una vuelta a la velocidad del sitio dura {ONE_TURN.toFixed(2)}s. Con
          otra duración el giro se ajusta para cerrar el bucle.
        </p>

        <label style={styles.label}>
          Fondo
          <select
            value={transparent ? "transparent" : "color"}
            disabled={exporting}
            onChange={(event) =>
              field(
                "background",
                event.target.value === "transparent" ? "transparent" : "#050A0F"
              )
            }
            style={styles.input}
          >
            <option value="transparent">Transparente (alfa)</option>
            <option value="color">Color sólido</option>
          </select>
        </label>
        {!transparent && (
          <label style={styles.label}>
            Color de fondo
            <input
              type="color"
              value={settings.background}
              disabled={exporting}
              onChange={(event) => field("background", event.target.value)}
              style={{ ...styles.input, height: 36, padding: 2 }}
            />
          </label>
        )}

        <div style={styles.grid}>
          {numberInput("radius", "Radio", 0.01, 0.05, 1.5)}
          {numberInput("nodeSize", "Tamaño nodo", 0.05, 0.1, 4)}
          {numberInput("originX", "Centro X", 0.01, -1, 2)}
          {numberInput("originY", "Centro Y", 0.01, -1, 2)}
        </div>
        <p style={styles.hint}>
          Centro 0.5 / 0.5 = en medio. En la web está en 0.7 / 0.52. Si
          exportas en 4K, sube el radio y el tamaño de nodo para que se vea
          proporcionado (las líneas tienen grosor fijo).
        </p>

        <label style={styles.label}>
          Tiempo: {time.toFixed(2)}s
          <input
            type="range"
            min={0}
            max={settings.seconds}
            step={1 / settings.fps}
            value={time}
            disabled={exporting}
            onChange={(event) => {
              setPlaying(false);
              const t = Number(event.target.value);
              setTime(t);
              renderAt(t);
            }}
          />
        </label>

        <div style={styles.row}>
          <button
            type="button"
            style={styles.secondary}
            disabled={exporting}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? "Pausa" : "Reproducir"}
          </button>
          {exporting ? (
            <button
              type="button"
              style={styles.primary}
              onClick={() => (cancelRef.current = true)}
            >
              Cancelar
            </button>
          ) : (
            <button type="button" style={styles.primary} onClick={exportFrames}>
              Exportar {totalFrames} PNG…
            </button>
          )}
        </div>
        {progress && <p style={styles.progress}>{progress}</p>}
      </aside>

      <main style={styles.stage}>
        <canvas
          ref={previewRef}
          style={{
            ...styles.preview,
            backgroundImage: transparent
              ? "repeating-conic-gradient(#1b2229 0% 25%, #11171c 0% 50%)"
              : undefined,
            backgroundSize: "24px 24px",
          }}
        />
        <p style={styles.hint}>
          Salida: {settings.width}×{settings.height}, {totalFrames} cuadros.
          Vista previa reducida.
        </p>
      </main>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    display: "flex",
    gap: 24,
    padding: 24,
    background: "#050A0F",
    color: "#E8F1F4",
    fontFamily: "var(--font-montserrat), Segoe UI, sans-serif",
    fontSize: 14,
    overflow: "auto",
    flexWrap: "wrap",
  },
  hidden: {
    position: "fixed",
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    overflow: "hidden",
    pointerEvents: "none",
  },
  panel: {
    flex: "0 0 320px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  title: { fontSize: 20, fontWeight: 700, margin: 0 },
  note: { margin: 0, color: "#A9BAC2", lineHeight: 1.5 },
  hint: { margin: 0, color: "#7F939C", fontSize: 12, lineHeight: 1.5 },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
  },
  label: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12 },
  input: {
    background: "#0D1720",
    color: "#E8F1F4",
    border: "1px solid #24343F",
    borderRadius: 6,
    padding: "8px 10px",
    font: "inherit",
  },
  row: { display: "flex", gap: 10 },
  primary: {
    flex: 1,
    background: "#3BA7A0",
    color: "#050A0F",
    border: 0,
    borderRadius: 6,
    padding: "10px 14px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondary: {
    background: "transparent",
    color: "#E8F1F4",
    border: "1px solid #3BA7A0",
    borderRadius: 6,
    padding: "10px 14px",
    cursor: "pointer",
  },
  progress: { margin: 0, color: "#C8F8F4" },
  stage: {
    flex: "1 1 480px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
  },
  preview: {
    width: "100%",
    height: "auto",
    border: "1px solid #24343F",
    borderRadius: 8,
  },
};
