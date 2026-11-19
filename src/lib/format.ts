export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

/** "My Web Site!" -> "my-web-site" (for the zip file name). */
export function slugify(value: string, fallback = "favicon"): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return slug || fallback;
}

/** "my-favicon.png" or "/assets/my-favicon.png" -> "/my-favicon.png" */
export function prettyFileName(name: string): string {
  const clean = name.replace(/\\/g, "/").split("/").pop() ?? name;
  return clean.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ");
}
