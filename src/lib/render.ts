import type { Drawable, IconStyle, PackOptions, SourceImage } from "./types";

export const TRANSPARENT = "transparent";

const MIN_MARGIN = 0;
const MAX_MARGIN = 40;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizeColor(value: string, fallback = "#ffffff"): string {
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(v)) {
    return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  }
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  return fallback;
}

export function isTransparent(value: string): boolean {
  return value.trim().toLowerCase() === TRANSPARENT;
}

export function styleFor(options: PackOptions): IconStyle {
  return {
    background: isTransparent(options.background)
      ? null
      : normalizeColor(options.background),
    margin: clamp(options.margin, MIN_MARGIN, MAX_MARGIN),
    brightness: clamp(options.brightness, -50, 50),
  };
}

/** Apple fills transparent pixels with black, so it can get its own plate. */
export function appleStyleFor(options: PackOptions): IconStyle {
  const base = styleFor(options);
  if (!options.appleOpaque) return base;
  return {
    background: base.background ?? normalizeColor(options.appleBackground),
    margin: Math.max(base.margin, base.background ? 6 : 10),
    brightness: base.brightness,
  };
}

/** Maskable icons must keep the art inside the inner ~66% safe zone. */
export function maskableStyleFor(options: PackOptions): IconStyle {
  const base = styleFor(options);
  return {
    background: base.background ?? normalizeColor(options.backgroundColor),
    margin: clamp(Math.max(base.margin + 10, 14), MIN_MARGIN, MAX_MARGIN),
    brightness: base.brightness,
  };
}

export function createCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function contextOf(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser blocked the 2d canvas.");
  return ctx;
}

function supportsFilter(ctx: CanvasRenderingContext2D): boolean {
  return "filter" in ctx;
}

/** Halve a bitmap step by step — much cleaner than one big downscale. */
function scaleDown(
  drawable: Drawable,
  sw: number,
  sh: number,
  tw: number,
  th: number,
): { drawable: Drawable; width: number; height: number } {
  let current: Drawable = drawable;
  let cw = sw;
  let ch = sh;

  while (cw / 2 >= tw && ch / 2 >= th && cw > 1 && ch > 1) {
    const nw = Math.max(1, Math.round(cw / 2));
    const nh = Math.max(1, Math.round(ch / 2));
    const step = createCanvas(1);
    step.width = nw;
    step.height = nh;
    const ctx = contextOf(step);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(current, 0, 0, cw, ch, 0, 0, nw, nh);
    current = step;
    cw = nw;
    ch = nh;
  }
  return { drawable: current, width: cw, height: ch };
}

function applyBrightness(canvas: HTMLCanvasElement, percent: number) {
  const ctx = contextOf(canvas);
  const factor = 1 + percent / 100;
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp(data[i] * factor, 0, 255);
    data[i + 1] = clamp(data[i + 1] * factor, 0, 255);
    data[i + 2] = clamp(data[i + 2] * factor, 0, 255);
  }
  ctx.putImageData(image, 0, 0);
}

/** Paint one square icon variant into the canvas (replacing what was there). */
export function drawIcon(
  canvas: HTMLCanvasElement,
  source: SourceImage,
  style: IconStyle,
) {
  const size = canvas.width;
  const ctx = contextOf(canvas);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.clearRect(0, 0, size, size);

  if (style.background) {
    ctx.fillStyle = style.background;
    ctx.fillRect(0, 0, size, size);
  }

  const usable = size * (1 - (2 * style.margin) / 100);
  if (usable <= 0.5) return;

  const aspect = source.width / source.height;
  let dw = usable;
  let dh = usable;
  if (aspect > 1) dh = usable / aspect;
  else dw = usable * aspect;

  const dx = (size - dw) / 2;
  const dy = (size - dh) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (style.brightness !== 0 && supportsFilter(ctx)) {
    ctx.filter = `brightness(${1 + style.brightness / 100})`;
  }

  if (source.kind === "bitmap" && source.width >= dw * 2 && source.height >= dh * 2) {
    const scaled = scaleDown(source.drawable, source.width, source.height, dw, dh);
    ctx.drawImage(scaled.drawable, 0, 0, scaled.width, scaled.height, dx, dy, dw, dh);
  } else {
    ctx.drawImage(
      source.drawable,
      0,
      0,
      source.width,
      source.height,
      dx,
      dy,
      dw,
      dh,
    );
  }

  ctx.filter = "none";
  if (style.brightness !== 0 && !supportsFilter(ctx)) {
    applyBrightness(canvas, style.brightness);
  }
}

export function renderCanvas(
  source: SourceImage,
  size: number,
  style: IconStyle,
): HTMLCanvasElement {
  const canvas = createCanvas(size);
  drawIcon(canvas, source, style);
  return canvas;
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas export failed."));
      },
      "image/png",
      1,
    );
  });
}

export function canvasToDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL("image/png");
}

/** Raw RGBA rows, for the ICO writer. */
export function canvasPixels(canvas: HTMLCanvasElement): Uint8Array {
  const ctx = contextOf(canvas);
  return new Uint8Array(
    ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer,
    0,
    canvas.width * canvas.height * 4,
  );
}

export async function renderPng(
  source: SourceImage,
  size: number,
  style: IconStyle,
): Promise<Blob> {
  return canvasToPngBlob(renderCanvas(source, size, style));
}
