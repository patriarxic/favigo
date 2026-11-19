import type { SourceImage } from "./types";

export const ACCEPTED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

export const ACCEPTED_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".svg",
  ".ico",
];

/** Largest side we are willing to rasterise — keeps memory sane. */
const MAX_SIDE = 4096;

export type LogoKind = "svg" | "ico" | "raster";

function extOf(name: string): string {
  const i = name.toLowerCase().lastIndexOf(".");
  return i >= 0 ? name.slice(i) : "";
}

export function isAcceptedLogo(file: File): boolean {
  if (ACCEPTED_MIME.has(file.type)) return true;
  return ACCEPTED_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext));
}

export function logoKind(file: File): LogoKind {
  const ext = extOf(file.name);
  if (file.type === "image/svg+xml" || ext === ".svg") return "svg";
  if (
    ext === ".ico" ||
    file.type === "image/x-icon" ||
    file.type === "image/vnd.microsoft.icon"
  ) {
    return "ico";
  }
  return "raster";
}

export function acceptedAcceptAttribute(): string {
  return [...ACCEPTED_EXTENSIONS].join(",");
}

function lengthPx(value: string | null): number {
  if (!value) return 0;
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  if (/%$/.test(value)) return 0;
  return n;
}

/**
 * Make an uploaded SVG rasterisable everywhere: valid xmlns, a viewBox and a
 * real pixel width/height (Firefox draws nothing without them).
 */
export function normalizeSvg(text: string): {
  markup: string;
  width: number;
  height: number;
  hasExternalRefs: boolean;
} {
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const root = doc.documentElement;

  if (root.nodeName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) {
    throw new Error("That file is not a readable SVG image.");
  }

  root.querySelectorAll("script").forEach((node) => node.remove());

  let hasExternalRefs = false;
  const scrub = (el: Element) => {
    for (const attr of Array.from(el.attributes)) {
      if (/^on/i.test(attr.name)) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (/^https?:\/\//i.test(attr.value) || /^url\(/i.test(attr.value)) {
        hasExternalRefs = true;
      }
    }
    Array.from(el.children).forEach(scrub);
  };
  scrub(root);

  root.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  root.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");

  let viewBox = root.getAttribute("viewBox");
  let width = lengthPx(root.getAttribute("width"));
  let height = lengthPx(root.getAttribute("height"));

  const parts = viewBox
    ? viewBox.split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n))
    : [];

  if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
    if (!width || !height) {
      width = parts[2];
      height = parts[3];
    }
  } else if (width && height) {
    viewBox = `0 0 ${width} ${height}`;
  } else {
    width = 512;
    height = 512;
    viewBox = "0 0 512 512";
  }

  if (!viewBox) viewBox = `0 0 ${width} ${height}`;

  // Very large SVGs are downscaled by the draw step anyway; cap the intrinsic
  // size so the raster buffer stays reasonable.
  const longest = Math.max(width, height);
  if (longest > MAX_SIDE) {
    const k = MAX_SIDE / longest;
    width = Math.round(width * k);
    height = Math.round(height * k);
  }

  root.setAttribute("width", String(width));
  root.setAttribute("height", String(height));
  root.setAttribute("viewBox", viewBox);

  const markup = new XMLSerializer().serializeToString(root);
  return { markup, width, height, hasExternalRefs };
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = "sync";
  img.src = url;
  await img.decode();
  if (!img.naturalWidth || !img.naturalHeight) {
    throw new Error("The image has no size.");
  }
  return img;
}

function bitmapSource(
  drawable: SourceImage["drawable"],
  width: number,
  height: number,
  sourceName: string,
): SourceImage {
  return {
    kind: "bitmap",
    drawable,
    width,
    height,
    svgText: null,
    hasExternalRefs: false,
    sourceName,
  };
}

type IcoEntry = { w: number; h: number; off: number; size: number };

/**
 * Safari cannot decode .ico in an <img>, so we read the container ourselves.
 * Returns the largest readable entry (PNG payload, or 24/32 bpp BMP payload).
 */
async function decodeIco(buffer: ArrayBuffer, sourceName: string): Promise<SourceImage> {
  const view = new DataView(buffer);
  if (
    buffer.byteLength < 6 ||
    view.getUint16(0, true) !== 0 ||
    view.getUint16(2, true) !== 1
  ) {
    throw new Error("That file is not a valid .ico icon.");
  }

  const count = view.getUint16(4, true);
  const entries: IcoEntry[] = [];
  for (let i = 0; i < count; i += 1) {
    const base = 6 + i * 16;
    if (base + 16 > buffer.byteLength) break;
    const w = view.getUint8(base) || 256;
    const h = view.getUint8(base + 1) || 256;
    const size = view.getUint32(base + 8, true);
    const off = view.getUint32(base + 12, true);
    if (size < 16 || off + size > buffer.byteLength) continue;
    entries.push({ w, h, off, size });
  }
  if (!entries.length) throw new Error("That .ico file holds no usable image.");

  entries.sort((a, b) => b.w * b.h - a.w * a.h);

  let lastError: unknown = null;
  for (const entry of entries) {
    try {
      return await icoEntryToSource(buffer, entry, sourceName);
    } catch (err) {
      lastError = err;
    }
  }
  void lastError;
  throw new Error("The images inside that .ico use an unsupported encoding.");
}

async function icoEntryToSource(
  buffer: ArrayBuffer,
  entry: IcoEntry,
  sourceName: string,
): Promise<SourceImage> {
  const head = new Uint8Array(buffer, entry.off, 8);
  if (head[0] === 0x89 && head[1] === 0x50) {
    const blob = new Blob([new Uint8Array(buffer, entry.off, entry.size)], {
      type: "image/png",
    });
    const bitmap = await createImageBitmap(blob);
    return bitmapSource(bitmap, bitmap.width, bitmap.height, sourceName);
  }

  const view = new DataView(buffer, entry.off, entry.size);
  const headerSize = view.getInt32(0, true);
  if (headerSize < 40) throw new Error("Small ICO header.");

  const w = view.getInt32(4, true);
  const h = Math.abs(view.getInt32(8, true)) / 2;
  const bpp = view.getUint16(14, true);
  if (!w || !h || w > MAX_SIDE || h > MAX_SIDE) throw new Error("Bad ICO size.");
  if (bpp !== 32 && bpp !== 24) throw new Error("Unsupported ICO bit depth.");

  const pixelOffset = headerSize;
  const rowBytes = bpp === 32 ? w * 4 : Math.ceil((w * 3) / 4) * 4;
  const maskStride = Math.ceil(w / 32) * 4;
  const maskOffset = pixelOffset + rowBytes * h;
  if (maskOffset + maskStride * h > entry.size) throw new Error("Truncated ICO.");

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");

  const image = ctx.createImageData(w, h);
  const data = image.data;
  let sawAlpha = false;

  for (let y = 0; y < h; y += 1) {
    const srcRow = pixelOffset + (h - 1 - y) * rowBytes;
    const dstRow = y * w;
    for (let x = 0; x < w; x += 1) {
      const s = srcRow + x * (bpp === 32 ? 4 : 3);
      const d = (dstRow + x) * 4;
      data[d] = view.getUint8(s + 2);
      data[d + 1] = view.getUint8(s + 1);
      data[d + 2] = view.getUint8(s);
      const a = bpp === 32 ? view.getUint8(s + 3) : 255;
      if (a > 0) sawAlpha = true;
      data[d + 3] = a;
    }
  }

  // Some .ico files store 0 in alpha and rely on the 1-bit AND mask instead.
  if (!sawAlpha) {
    for (let y = 0; y < h; y += 1) {
      const maskRow = maskOffset + (h - 1 - y) * maskStride;
      for (let x = 0; x < w; x += 1) {
        const bit = view.getUint8(maskRow + (x >> 3)) & (0x80 >> (x & 7));
        if (bit) data[(y * w + x) * 4 + 3] = 0;
      }
    }
  }

  ctx.putImageData(image, 0, 0);
  return bitmapSource(canvas, w, h, sourceName);
}

export async function loadImageSource(file: File): Promise<SourceImage> {
  const kind = logoKind(file);

  if (kind === "svg") {
    const { markup, width, height, hasExternalRefs } = normalizeSvg(
      await file.text(),
    );
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    try {
      const img = await loadImage(url);
      return {
        kind: "svg",
        drawable: img,
        width,
        height,
        svgText: markup,
        hasExternalRefs,
        sourceName: file.name,
      };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const url = URL.createObjectURL(file);
  try {
    try {
      const img = await loadImage(url);
      return bitmapSource(img, img.naturalWidth, img.naturalHeight, file.name);
    } catch (err) {
      if (kind === "ico") return await decodeIco(await file.arrayBuffer(), file.name);
      throw err;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message && /ico|SVG|image has no size/i.test(message)) throw err;
    throw new Error("That file could not be read as an image.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
