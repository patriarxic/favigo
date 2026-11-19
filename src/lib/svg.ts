import type { IconStyle, SourceImage } from "./types";
import { renderCanvas } from "./render";

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the rendered image."));
    reader.readAsDataURL(blob);
  });
}

/** True when we can keep the uploaded vector as-is for favicon.svg. */
export function canUseVector(source: SourceImage, style: IconStyle): boolean {
  return (
    source.kind === "svg" &&
    Boolean(source.svgText) &&
    style.background === null &&
    style.margin === 0 &&
    style.brightness === 0
  );
}

/**
 * favicon.svg: the original vector when nothing was changed (crisp at every
 * size), otherwise a square SVG wrapping the rendered PNG — the same trick the
 * reference generator uses so an SVG can still carry a background plate.
 */
export async function buildFaviconSvg(
  source: SourceImage,
  style: IconStyle,
  size = 512,
): Promise<{ blob: Blob; vector: boolean }> {
  if (canUseVector(source, style) && source.svgText) {
    return {
      blob: new Blob([source.svgText], { type: "image/svg+xml" }),
      vector: true,
    };
  }

  const canvas = renderCanvas(source, size, style);
  const png = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("SVG export failed."))),
      "image/png",
      1,
    );
  });
  const dataUrl = await blobToDataUrl(png);

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
    `width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<image width="${size}" height="${size}" href="${dataUrl}" ` +
    `xlink:href="${dataUrl}" /></svg>`;

  return { blob: new Blob([svg], { type: "image/svg+xml" }), vector: false };
}
