export type SourceKind = "bitmap" | "svg";

export type Drawable = ImageBitmap | HTMLImageElement | HTMLCanvasElement;

/** A decoded logo, ready to be drawn into any icon size. */
export type SourceImage = {
  kind: SourceKind;
  drawable: Drawable;
  width: number;
  height: number;
  /** Normalised standalone SVG markup — only set when kind === "svg". */
  svgText: string | null;
  /** True when the SVG pulls in remote resources (may block canvas export). */
  hasExternalRefs: boolean;
  sourceName: string;
};

/** How one icon variant is painted. */
export type IconStyle = {
  /** CSS colour, or null for transparency. */
  background: string | null;
  /** Transparent padding on every side, percent of the canvas. */
  margin: number;
  /** -50 … +50 percent. */
  brightness: number;
};

export type PackOptions = {
  /** "transparent" or a #rrggbb colour. */
  background: string;
  margin: number;
  brightness: number;
  /** Paint an opaque background on the Apple touch icon. */
  appleOpaque: boolean;
  /** Colour used when appleOpaque is on and no background is set. */
  appleBackground: string;
  name: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  /** Favicon path prefix, relative to the site root. */
  path: string;
};

export type PackGroup = "favicon" | "apple" | "manifest" | "markup" | "docs";

export type PackFile = {
  /** Name inside the zip. */
  name: string;
  label: string;
  group: PackGroup;
  note: string;
  blob: Blob;
};

export type SnippetTab = {
  id: string;
  label: string;
  note: string;
  code: string;
};
