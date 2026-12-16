/**
 * Isomorphic helper to resolve editable section overrides cleanly without
 * disturbing original defaults when unedited.
 */
export function cmsText(
  sections: Record<string, string> | null | undefined,
  key: string,
  fallback: string,
): string {
  const val = sections?.[key];
  if (typeof val === "string" && val.trim().length > 0) {
    return val;
  }
  return fallback;
}

export function cmsHref(
  sections: Record<string, string> | null | undefined,
  key: string,
  fallback: string,
): string {
  const val = sections?.[key];
  if (typeof val === "string" && val.trim().length > 0) {
    return val.trim();
  }
  return fallback;
}

export function cmsImage(
  sections: Record<string, string> | null | undefined,
  key: string,
  fallback: string,
): string {
  const val = sections?.[key];
  if (typeof val === "string" && val.trim().length > 0) {
    return val.trim();
  }
  return fallback;
}

export function isDynamicImageSrc(src: string | undefined | null): boolean {
  if (!src) return false;
  return src.startsWith("/api/") || src.startsWith("http");
}
