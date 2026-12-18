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

const LEGACY_LOCAL_IMG_EXT_RE =
  /^((?:https?:\/\/(?:www\.)?alkahafacademy\.com)?\/images\/[^?#]+)\.(?:webp|avif|jpe?g)([?#].*)?$/i;

/**
 * Rewrites legacy local /images/*.{webp,avif,jpg,jpeg} paths (e.g. stale
 * database rows stored before the PNG migration) to their matching .png files.
 * External URLs and /api/media/ uploads are returned untouched.
 */
export function normalizeLocalImageToPng(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return trimmed;
  if (/^\/og-image\.(?:webp|avif|jpe?g)$/i.test(trimmed)) {
    return "/og-image.png";
  }
  return trimmed.replace(LEGACY_LOCAL_IMG_EXT_RE, "$1.png$2");
}

export function normalizeLocalImagesInMarkdown(md: string): string {
  if (!md) return md;
  return md.replace(
    /(!\[[^\]]*\]\()([^)\s"]+)(?=[)\s"])/g,
    (_full, prefix: string, url: string) => `${prefix}${normalizeLocalImageToPng(url)}`,
  );
}

export function cmsImage(
  sections: Record<string, string> | null | undefined,
  key: string,
  fallback: string,
): string {
  const val = sections?.[key];
  if (typeof val === "string" && val.trim().length > 0) {
    return normalizeLocalImageToPng(val);
  }
  return normalizeLocalImageToPng(fallback);
}

export function isDynamicImageSrc(src: string | undefined | null): boolean {
  if (!src) return false;
  return src.startsWith("/api/") || src.startsWith("http");
}
