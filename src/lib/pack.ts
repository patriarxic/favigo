import { zipSync } from "fflate";
import type { PackFile, PackOptions, SourceImage } from "./types";
import { ICO_SIZES, encodeIco } from "./ico";
import {
  appleStyleFor,
  canvasPixels,
  canvasToPngBlob,
  maskableStyleFor,
  normalizeColor,
  renderCanvas,
  styleFor,
} from "./render";
import { buildFaviconSvg } from "./svg";
import { buildManifest } from "./manifest";
import { buildHtmlTagFile } from "./snippets";
import { slugify } from "./format";
import { withPath } from "./paths";

export const REGULAR_PNG_SIZES = [16, 32, 48, 96];
export const MANIFEST_SIZES = [192, 512];
export const APPLE_SIZE = 180;
export const MASKABLE_SIZES = [192, 512];
export const LEGACY_SIZES = [192, 512];

export type PackExtras = {
  /** android-chrome-* PNGs, used by older Chrome/Android launchers. */
  android: boolean;
  /** browserconfig.xml + mstile-150x150.png for legacy Windows tiles. */
  mstile: boolean;
};

export const NO_EXTRAS: PackExtras = { android: false, mstile: false };

function styleOf(options: PackOptions, kind: "regular" | "apple" | "maskable") {
  if (kind === "apple") return appleStyleFor(options);
  if (kind === "maskable") return maskableStyleFor(options);
  return styleFor(options);
}

async function makePng(
  source: SourceImage,
  options: PackOptions,
  kind: "regular" | "apple" | "maskable",
  size: number,
  file: string,
  label: string,
  note: string,
  group: PackFile["group"],
): Promise<PackFile> {
  const canvas = renderCanvas(source, size, styleOf(options, kind));
  const blob = await canvasToPngBlob(canvas);
  return { name: file, label, note, group, blob };
}

/** Build every file of the pack in the browser. */
export async function buildPack(
  source: SourceImage,
  options: PackOptions,
  extras: PackExtras = NO_EXTRAS,
): Promise<PackFile[]> {
  const style = styleFor(options);
  const files: PackFile[] = [];

  // 1. favicon.ico — 48 / 32 / 16, uncompressed BMP entries.
  const icoEntries = ICO_SIZES.map((size) => ({
    size,
    rgba: canvasPixels(renderCanvas(source, size, style)),
  }));
  files.push({
    name: "favicon.ico",
    label: "favicon.ico",
    note: `${ICO_SIZES.join(" / ")} px — browser tabs, bookmarks, Windows`,
    group: "favicon",
    blob: encodeIco(icoEntries),
  });

  // 2. favicon.svg — vector when untouched, raster plate otherwise.
  const svg = await buildFaviconSvg(source, style);
  const styled = Boolean(style.background) || style.margin > 0 || style.brightness !== 0;
  files.push({
    name: "favicon.svg",
    label: "favicon.svg",
    note: svg.vector
      ? "Your vector, crisp at every size"
      : `512 px artwork wrapped in SVG${styled ? " (with your background and margins)" : ""}`,
    group: "favicon",
    blob: svg.blob,
  });

  // 3. The classic PNG sizes.
  for (const size of REGULAR_PNG_SIZES) {
    files.push(
      await makePng(
        source,
        options,
        "regular",
        size,
        `favicon-${size}x${size}.png`,
        `favicon-${size}x${size}.png`,
        size === 96 ? "Used by <link rel=\"icon\"> in most guides" : `Classic ${size} px fallback`,
        "favicon",
      ),
    );
  }

  // 4. Apple touch icon.
  files.push(
    await makePng(
      source,
      options,
      "apple",
      APPLE_SIZE,
      "apple-touch-icon.png",
      "apple-touch-icon.png",
      options.appleOpaque
        ? "180 px, opaque plate (iOS fills transparency with black)"
        : "180 px — iPhone and iPad home screen",
      "apple",
    ),
  );

  // 5. Web app manifest icons, plus maskable variants.
  for (const size of MANIFEST_SIZES) {
    files.push(
      await makePng(
        source,
        options,
        "regular",
        size,
        `web-app-manifest-${size}x${size}.png`,
        `web-app-manifest-${size}x${size}.png`,
        `${size} px PWA / Android icon`,
        "manifest",
      ),
    );
  }
  for (const size of MASKABLE_SIZES) {
    files.push(
      await makePng(
        source,
        options,
        "maskable",
        size,
        `maskable-icon-${size}x${size}.png`,
        `maskable-icon-${size}x${size}.png`,
        `${size} px full-bleed adaptive icon, art inside the safe zone`,
        "manifest",
      ),
    );
  }

  // 6. Optional legacy outputs.
  if (extras.android) {
    for (const size of LEGACY_SIZES) {
      files.push(
        await makePng(
          source,
          options,
          "maskable",
          size,
          `android-chrome-${size}x${size}.png`,
          `android-chrome-${size}x${size}.png`,
          `${size} px — older Android launchers`,
          "manifest",
        ),
      );
    }
  }
  if (extras.mstile) {
    files.push(
      await makePng(
        source,
        options,
        "apple",
        150,
        "mstile-150x150.png",
        "mstile-150x150.png",
        "Legacy Windows live tile",
        "docs",
      ),
    );
    files.push({
      name: "browserconfig.xml",
      label: "browserconfig.xml",
      note: "Points legacy Edge / IE at the mstile tile",
      group: "docs",
      blob: new Blob(
        [
          `<?xml version="1.0" encoding="utf-8"?>\n<browserconfig>\n  <msapplication>\n    <tile>\n      <square150x150logo src="${withPath(
            options.path,
            "mstile-150x150.png",
          )}" />\n      <TileColor>${normalizeColor(options.themeColor, "#ffffff")}</TileColor>\n    </tile>\n  </msapplication>\n</browserconfig>\n`,
        ],
        { type: "application/xml" },
      ),
    });
  }

  // 7. Manifest + the markup to paste.
  files.push({
    name: "site.webmanifest",
    label: "site.webmanifest",
    note: "PWA manifest with your names and colours",
    group: "manifest",
    blob: new Blob([buildManifest(options)], { type: "application/manifest+json" }),
  });
  files.push({
    name: "html-tags.html",
    label: "html-tags.html",
    note: "The <head> lines, ready to copy",
    group: "markup",
    blob: new Blob([buildHtmlTagFile(options)], { type: "text/html" }),
  });

  return files;
}

export function packZipName(options: PackOptions): string {
  return `${slugify(options.name, "favigo")}-favicon-pack.zip`;
}

export async function zipPack(files: PackFile[]): Promise<Blob> {
  const records: Record<string, Uint8Array> = {};
  for (const file of files) {
    records[file.name] = new Uint8Array(await file.blob.arrayBuffer());
  }
  const zipped = zipSync(records, { level: 6 });
  return new Blob([zipped], { type: "application/zip" });
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
