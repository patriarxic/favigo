/** The favicon path must be relative to the site root and end with a slash. */
export function normalizePath(path: string): string {
  const trimmed = (path || "/").trim().replace(/\\/g, "/");
  const withoutTrailing = trimmed.replace(/\/+$/, "");
  const withLeading = withoutTrailing.startsWith("/")
    ? withoutTrailing
    : `/${withoutTrailing}`;
  return `${withLeading}/`.replace(/\/{2,}/g, "/");
}

export function withPath(path: string, file: string): string {
  return `${normalizePath(path)}${file}`;
}
