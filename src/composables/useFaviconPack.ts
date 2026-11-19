import {
  computed,
  onUnmounted,
  reactive,
  ref,
  shallowRef,
  watch,
  type Ref,
} from "vue";
import type { PackFile, PackOptions, SnippetTab, SourceImage } from "../lib/types";
import {
  NO_EXTRAS,
  buildPack,
  downloadBlob,
  packZipName,
  zipPack,
  type PackExtras,
} from "../lib/pack";
import { buildSnippets } from "../lib/snippets";
import {
  appleStyleFor,
  canvasToDataUrl,
  maskableStyleFor,
  renderCanvas,
  styleFor,
} from "../lib/render";
import { formatBytes } from "../lib/format";
import { PREVIEW_SIZES, applyTabFavicon } from "./useFaviconPreview";

const REBUILD_DELAY_MS = 220;

export type PreviewSet = {
  tab: string;
  apple: string;
  maskable: string;
  manifest: string;
  sizes: { size: number; url: string }[];
};

export function defaultOptions(suggestion = ""): PackOptions {
  return {
    background: "transparent",
    margin: 0,
    brightness: 0,
    appleOpaque: false,
    appleBackground: "#ffffff",
    name: suggestion,
    shortName: "",
    themeColor: "#ffffff",
    backgroundColor: "#ffffff",
    path: "/",
  };
}

/**
 * Owns the options, rebuilds the pack whenever the logo or an option changes
 * (debounced), and keeps the live tab favicon in sync with the result.
 */
export function useFaviconPack(
  source: Ref<SourceImage | null>,
  nameSuggestion: () => string,
) {
  const options = reactive<PackOptions>(defaultOptions());
  const extras = reactive<PackExtras>({ ...NO_EXTRAS });

  const files = shallowRef<PackFile[]>([]);
  const zip = shallowRef<Blob | null>(null);
  const generating = ref(false);
  const packError = ref("");
  const lastGenerated = ref<Date | null>(null);
  const nameEdited = ref(false);

  let token = 0;
  let timer: number | undefined;

  const snippets = computed<SnippetTab[]>(() => buildSnippets(options));

  const previews = computed<PreviewSet | null>(() => {
    const src = source.value;
    if (!src) return null;
    try {
      const regular = styleFor(options);
      const sizes = PREVIEW_SIZES.map((size) => ({
        size,
        url: canvasToDataUrl(renderCanvas(src, size, regular)),
      }));
      return {
        sizes,
        tab: sizes[1] ? sizes[1].url : "",
        apple: canvasToDataUrl(renderCanvas(src, 180, appleStyleFor(options))),
        maskable: canvasToDataUrl(renderCanvas(src, 192, maskableStyleFor(options))),
        manifest: canvasToDataUrl(renderCanvas(src, 192, regular)),
      };
    } catch {
      return null;
    }
  });

  const totalBytes = computed(() =>
    files.value.reduce((sum, file) => sum + file.blob.size, 0),
  );
  const totalLabel = computed(() => formatBytes(totalBytes.value));
  const zipLabel = computed(() => (zip.value ? formatBytes(zip.value.size) : ""));
  const zipName = computed(() => packZipName(options));

  async function regenerate() {
    const src = source.value;
    if (!src) {
      files.value = [];
      zip.value = null;
      lastGenerated.value = null;
      return;
    }

    const current = ++token;
    generating.value = true;
    packError.value = "";

    try {
      const built = await buildPack(src, { ...options }, { ...extras });
      if (current !== token) return;
      files.value = built;
      const packed = await zipPack(built);
      if (current !== token) return;
      zip.value = packed;
      lastGenerated.value = new Date();
    } catch (err) {
      if (current !== token) return;
      files.value = [];
      zip.value = null;
      const message = err instanceof Error ? err.message : String(err);
      packError.value = /security|tainted|canvas|svg export/i.test(message)
        ? "Your browser refused to export this SVG because it loads outside resources. Export the logo as a PNG and upload that instead."
        : message || "The pack could not be generated.";
    } finally {
      if (current === token) generating.value = false;
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = window.setTimeout(regenerate, REBUILD_DELAY_MS);
  }

  function markNameEdited() {
    nameEdited.value = true;
  }

  function resetOptions(suggestion?: string) {
    Object.assign(options, defaultOptions(suggestion ?? options.name));
    Object.assign(extras, NO_EXTRAS);
    nameEdited.value = false;
  }

  function downloadZip() {
    if (zip.value) downloadBlob(zip.value, zipName.value);
  }

  function downloadFile(file: PackFile) {
    downloadBlob(file.blob, file.name);
  }

  watch(source, (src) => {
    if (src) {
      if (!nameEdited.value) {
        const suggestion = nameSuggestion();
        if (suggestion) options.name = suggestion;
      }
    } else {
      files.value = [];
      zip.value = null;
      lastGenerated.value = null;
      packError.value = "";
    }
    schedule();
  });

  watch([options, extras], schedule, { deep: true });

  watch(previews, (set) => {
    applyTabFavicon(set && set.tab ? set.tab : null);
  });

  onUnmounted(() => window.clearTimeout(timer));

  return {
    options,
    extras,
    files,
    zip,
    zipName,
    zipLabel,
    generating,
    packError,
    lastGenerated,
    previews,
    snippets,
    totalBytes,
    totalLabel,
    regenerate,
    schedule,
    resetOptions,
    markNameEdited,
    downloadZip,
    downloadFile,
  };
}
