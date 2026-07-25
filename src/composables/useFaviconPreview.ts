import { computed, onUnmounted, ref, watch } from "vue";

const ACCEPTED_TYPES = new Set([
  "image/png",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/svg+xml",
  "image/webp",
]);

const ACCEPTED_EXTENSIONS = [".png", ".ico", ".svg", ".webp"];

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export function isAcceptedFavicon(file: File): boolean {
  if (ACCEPTED_TYPES.has(file.type)) return true;
  const name = file.name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
}

function restoreDefaultFavicon() {
  document
    .querySelectorAll(
      'link[rel="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]',
    )
    .forEach((link) => link.remove());

  const link = document.createElement("link");
  link.rel = "icon";
  link.type = "image/svg+xml";
  link.href = "/favicon.svg";
  document.head.appendChild(link);
}

export function useFaviconPreview() {
  const selectedFile = ref<File | null>(null);
  const previewUrl = ref<string | null>(null);
  const error = ref("");
  let currentObjectURL: string | null = null;

  const fileMeta = computed(() => {
    if (!selectedFile.value) return null;
    return {
      name: selectedFile.value.name,
      size: formatFileSize(selectedFile.value.size),
      type: selectedFile.value.type || "unknown",
    };
  });

  const setFile = (file: File | null) => {
    error.value = "";
    if (!file) {
      selectedFile.value = null;
      return;
    }
    if (!isAcceptedFavicon(file)) {
      error.value = "Only PNG, ICO, SVG, or WebP files are accepted.";
      return;
    }
    selectedFile.value = file;
  };

  const clearFile = () => {
    selectedFile.value = null;
    error.value = "";
  };

  watch(selectedFile, (newFile) => {
    if (currentObjectURL) {
      URL.revokeObjectURL(currentObjectURL);
      currentObjectURL = null;
    }

    document
      .querySelectorAll(
        'link[rel="icon"], link[rel="apple-touch-icon"], link[rel="shortcut icon"]',
      )
      .forEach((link) => link.remove());

    if (!newFile) {
      previewUrl.value = null;
      restoreDefaultFavicon();
      return;
    }

    currentObjectURL = URL.createObjectURL(newFile);
    previewUrl.value = currentObjectURL;

    const link = document.createElement("link");
    link.rel = "icon";
    link.href = currentObjectURL;
    if (newFile.type) link.type = newFile.type;
    document.head.appendChild(link);
  });

  onUnmounted(() => {
    if (currentObjectURL) {
      URL.revokeObjectURL(currentObjectURL);
    }
  });

  return {
    selectedFile,
    previewUrl,
    fileMeta,
    error,
    setFile,
    clearFile,
  };
}

export const PREVIEW_SIZES = [16, 32, 48, 64] as const;
