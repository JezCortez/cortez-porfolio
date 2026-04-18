import { useEffect, useRef, useState } from "react";

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 15;
const BASE_CELL_SIZE = 72;
const FONT_SIZE = 10;
const LINE_HEIGHT = 11;
const LETTER_GAP = 1.05;
const PAN_SMOOTHING = 0.2;
const ZOOM_SMOOTHING = 0.16;
const CAM_EPSILON = 0.0002;
const ZOOM_EPSILON = 0.00012;
const LAND_STREAM = "function(){ class{} async() return; await if() ";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hash2i(x, y) {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = (n * 1274126177) | 0;
  return (n ^ (n >>> 16)) >>> 0;
}

function hash2f(x, y) {
  return hash2i(x, y) / 4294967295;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function valueNoise(x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;

  const sx = smoothstep(x - x0);
  const sy = smoothstep(y - y0);

  const n00 = hash2f(x0, y0);
  const n10 = hash2f(x1, y0);
  const n01 = hash2f(x0, y1);
  const n11 = hash2f(x1, y1);

  const nx0 = lerp(n00, n10, sx);
  const nx1 = lerp(n01, n11, sx);

  return lerp(nx0, nx1, sy);
}

function fbm(x, y) {
  let value = 0;
  let amplitude = 0.56;
  let frequency = 1;

  for (let i = 0; i < 5; i += 1) {
    value += amplitude * valueNoise(x * frequency, y * frequency);
    frequency *= 2;
    amplitude *= 0.5;
  }

  return value;
}

function terrainHeight(wx, wy) {
  const macro = fbm(wx * 0.024, wy * 0.024);
  const detail = fbm(wx * 0.09 + 110.73, wy * 0.09 - 82.31);
  const ridge = Math.abs(0.5 - fbm(wx * 0.052 - 30.2, wy * 0.052 + 55.4)) * 2;

  let h = macro * 0.64 + detail * 0.22 + (1 - ridge) * 0.14;
  h = clamp(h + 0.05, 0, 1);
  h = Math.pow(h, 1.14);

  return clamp(h, 0, 1);
}

function sectorName(h) {
  if (h < 0.2) return "trench";
  if (h < 0.36) return "abyssal";
  if (h < 0.58) return "shelf";
  return "land";
}

function colorForHeight(h) {
  const landH = clamp((h - 0.58) / 0.42, 0, 1);
  const luminance = 24 + landH * 72;
  return `hsl(0 0% ${luminance}%)`;
}

export default function TextTerrainCanvas() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [hud, setHud] = useState({ longitude: 0, latitude: 0, zoom: 1 });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const ctx = canvas.getContext("2d", { alpha: false });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let charStepX = 8;

    let camX = Math.random() * 2000 - 1000;
    let camY = Math.random() * 2000 - 1000;
    let zoom = 1;
    let targetCamX = camX;
    let targetCamY = camY;
    let targetZoom = zoom;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let needsRender = true;
    let renderQueued = false;
    let rafId = 0;

    function resizeCanvas() {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${FONT_SIZE}px "IBM Plex Mono", "Consolas", monospace`;
      charStepX = Math.max(6.5, ctx.measureText("M").width + LETTER_GAP);
      scheduleRender();
    }

    function stepCamera() {
      const dx = targetCamX - camX;
      const dy = targetCamY - camY;
      const dz = targetZoom - zoom;

      camX = Math.abs(dx) > CAM_EPSILON ? camX + dx * PAN_SMOOTHING : targetCamX;
      camY = Math.abs(dy) > CAM_EPSILON ? camY + dy * PAN_SMOOTHING : targetCamY;
      zoom = Math.abs(dz) > ZOOM_EPSILON ? zoom + dz * ZOOM_SMOOTHING : targetZoom;

      return (
        Math.abs(targetCamX - camX) > CAM_EPSILON ||
        Math.abs(targetCamY - camY) > CAM_EPSILON ||
        Math.abs(targetZoom - zoom) > ZOOM_EPSILON
      );
    }

    function drawTerrain() {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      const scale = BASE_CELL_SIZE * zoom;
      const cols = Math.ceil(width / charStepX) + 2;
      const rows = Math.ceil(height / LINE_HEIGHT) + 2;
      const worldCharStepX = charStepX / scale;
      const worldCharStepY = LINE_HEIGHT / scale;

      const startX = -charStepX;
      const startY = -LINE_HEIGHT;

      ctx.font = `${FONT_SIZE}px "IBM Plex Mono", "Consolas", monospace`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";

      for (let row = 0; row < rows; row += 1) {
        const sy = startY + row * LINE_HEIGHT;
        for (let col = 0; col < cols; col += 1) {
          const sx = startX + col * charStepX;
          const wx = camX + (sx - width * 0.5) / scale;
          const wy = camY + (sy - height * 0.5) / scale;

          const h = terrainHeight(wx, wy);
          if (sectorName(h) !== "land") continue;

          const streamRow = Math.floor(wy / worldCharStepY);
          const streamCol = Math.floor(wx / worldCharStepX);
          const rowSeed = hash2i(91, streamRow) % LAND_STREAM.length;
          const index = ((streamCol + rowSeed) % LAND_STREAM.length + LAND_STREAM.length) % LAND_STREAM.length;
          const ch = LAND_STREAM[index];

          if (ch === " ") continue;
          ctx.fillStyle = colorForHeight(h);
          ctx.fillText(ch, sx, sy);
        }
      }

      setHud({
        longitude: camX * 0.84,
        latitude: -camY * 0.84,
        zoom,
      });
    }

    function renderFrame() {
      renderQueued = false;
      if (!needsRender) return;

      needsRender = false;
      const moving = stepCamera();
      drawTerrain();

      if (moving || needsRender) scheduleRender();
    }

    function scheduleRender() {
      needsRender = true;
      if (renderQueued) return;
      renderQueued = true;
      rafId = window.requestAnimationFrame(renderFrame);
    }

    function onPointerDown(event) {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      scheduleRender();
    }

    function onPointerMove(event) {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;

      targetCamX -= dx / (BASE_CELL_SIZE * targetZoom);
      targetCamY -= dy / (BASE_CELL_SIZE * targetZoom);

      lastX = event.clientX;
      lastY = event.clientY;
      scheduleRender();
    }

    function onPointerUp(event) {
      dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    }

    function onWheel(event) {
      event.preventDefault();
      const oldZoom = targetZoom;
      const nextZoom = clamp(oldZoom * Math.exp(-event.deltaY * 0.0013), MIN_ZOOM, MAX_ZOOM);
      if (nextZoom === oldZoom) return;

      const rect = canvas.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;

      const worldPointX = targetCamX + (px - width * 0.5) / (BASE_CELL_SIZE * oldZoom);
      const worldPointY = targetCamY + (py - height * 0.5) / (BASE_CELL_SIZE * oldZoom);

      targetZoom = nextZoom;
      targetCamX = worldPointX - (px - width * 0.5) / (BASE_CELL_SIZE * targetZoom);
      targetCamY = worldPointY - (py - height * 0.5) / (BASE_CELL_SIZE * targetZoom);
      scheduleRender();
    }

    function onKeyDown(event) {
      if (event.key === "+" || event.key === "=") {
        targetZoom = clamp(targetZoom * 1.12, MIN_ZOOM, MAX_ZOOM);
        scheduleRender();
      }
      if (event.key === "-" || event.key === "_") {
        targetZoom = clamp(targetZoom / 1.12, MIN_ZOOM, MAX_ZOOM);
        scheduleRender();
      }
    }

    resizeCanvas();
    scheduleRender();

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", onKeyDown);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-[78vh] w-full overflow-hidden rounded-3xl bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />

      <aside className="absolute left-3 top-3 rounded-xl border border-white/20 bg-black/30 px-3 py-2 backdrop-blur-md">
        <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">Longitude</p>
        <p className="font-mono text-xs text-white">{hud.longitude >= 0 ? "+" : ""}{hud.longitude.toFixed(3)}</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/60">Latitude</p>
        <p className="font-mono text-xs text-white">{hud.latitude >= 0 ? "+" : ""}{hud.latitude.toFixed(3)}</p>
        <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/60">Zoom</p>
        <p className="font-mono text-xs text-white">{hud.zoom.toFixed(2)}x</p>
      </aside>

      <aside className="absolute bottom-3 right-3 rounded-xl border border-white/20 bg-black/30 px-3 py-2 backdrop-blur-md">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">Drag: move</p>
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">Wheel: zoom</p>
      </aside>

      <aside className="absolute bottom-3 left-3 rounded-xl border border-white/20 bg-black/45 px-3 py-2 backdrop-blur-md">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">Height Map</p>
        <div className="mt-2 h-2 w-28 rounded-full border border-white/25 bg-gradient-to-r from-[#2b2b2b] via-[#6d6d6d] to-[#ffffff]" />
        <div className="mt-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-white/65">
          <span>Low</span>
          <span>High</span>
        </div>
      </aside>
    </div>
  );
}
