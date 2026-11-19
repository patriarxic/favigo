import { computed, onUnmounted, ref, shallowRef, watch } from "vue";
import { isAcceptedLogo, loadImageSource } from "../lib/decode";
import { formatBytes, prettyFileName } from "../lib/format";
import type { SourceImage } from "../lib/types";

export const PREVIEW_SIZES = [16, 32, 48, 64] as const;

const TAB_LINK_SELECTOR =
  'link[rel="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]';

function clearTabLinks() {
  document.querySelectorAll(TAB_LINK_SELECTOR).forEach((link) => link.remove());
}

/** Put the icon on this tab, or restore Favigo's own when url is null. */
export function applyTabFavicon(url: string | null, type = "image/png") {
  clearTabLinks();
  const link = document.createElement("link");
  if (!url) {
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = "/favicon.svg";
  } else {
    link.rel = "icon";
    link.type = type;
    link.href = url;
  }
  document.head.appendChild(link);
}

export function useFaviconPreview() {
  const selectedFile = ref<File | null>(null);
  const previewUrl = ref<string | null>(null);
  const source = shallowRef<SourceImage | null>(null);
  const decoding = ref(false);
  const error = ref("");
  let currentObjectURL: string | null = null;
  let loadToken = 0;

  const fileMeta = computed(() => {
    if (!selectedFile.value) return null;
    return {
      name: selectedFile.value.name,
      size: formatBytes(selectedFile.value.size),
      type: selectedFile.value.type || "unknown",
      suggestion: prettyFileName(selectedFile.value.name),
    };
  });

  const setFile = (file: File | null) => {
    error.value = "";
    if (!file) {
      selectedFile.value = null;
      return;
    }
    if (!isAcceptedLogo(file)) {
      error.value = "Use a PNG, JPG, WebP, GIF, SVG or ICO file.";
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      error.value = "That file is larger than 12 MB — try a smaller export.";
      return;
    }
    selectedFile.value = file;
  };

  const clearFile = () => {
    selectedFile.value = null;
    error.value = "";
  };

  watch(selectedFile, async (file) => {
    const token = ++loadToken;

    if (currentObjectURL) {
      URL.revokeObjectURL(currentObjectURL);
      currentObjectURL = null;
    }

    if (!file) {
      previewUrl.value = null;
      source.value = null;
      applyTabFavicon(null);
      return;
    }

    currentObjectURL = URL.createObjectURL(file);
    previewUrl.value = currentObjectURL;
    decoding.value = true;

    try {
      const loaded = await loadImageSource(file);
      if (token !== loadToken) return;
      source.value = loaded;
      error.value = loaded.hasExternalRefs
        ? "This SVG pulls in remote resources — the pack may fail if they are blocked."
        : "";
    } catch (err) {
      if (token !== loadToken) return;
      source.value = null;
      error.value =
        err instanceof Error ? err.message : "That file could not be read.";
    } finally {
      if (token === loadToken) decoding.value = false;
    }
  });

  onUnmounted(() => {
    if (currentObjectURL) URL.revokeObjectURL(currentObjectURL);
  });

  return {
    selectedFile,
    previewUrl,
    source,
    decoding,
    fileMeta,
    error,
    setFile,
    clearFile,
  };
}
