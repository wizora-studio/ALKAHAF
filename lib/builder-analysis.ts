import { classifyLinkHref } from "@/lib/rich-text";

export function measurePreview(doc: Document) {
  const visible = (el: HTMLElement) => el.getClientRects().length > 0;
  const headings = Array.from(doc.querySelectorAll<HTMLElement>("h1,h2,h3,h4,h5,h6"))
    .filter(visible).map(el => ({ level: Number(el.tagName[1]), text: el.innerText.trim() }));
  const hrefs = Array.from(doc.links).filter(visible).map(el => el.getAttribute("href")?.trim() || "");
  const links = hrefs.map(classifyLinkHref);
  const internalPaths = [...new Set(links.flatMap(link =>
    link.kind === "internal" && link.normalizedPath ? [link.normalizedPath] : []))];
  const missingAnchors = [...new Set(hrefs.filter(href => {
    if (!href.startsWith("#") || href === "#") return false;
    try {
      const id = decodeURIComponent(href.slice(1));
      return !doc.getElementById(id) && !doc.getElementsByName(id).length;
    } catch {
      return true;
    }
  }))];
  const images = Array.from(doc.images).filter(visible)
    .map(el => ({ src: el.getAttribute("src") || "", alt: el.alt }));
  return {
    hasSubtitle: !!doc.querySelector('[data-cms="subtitle"]'),
    hasPrimaryCta: !!doc.querySelector('[data-cms="primary_cta_label"]'),
    hasHeroImage: !!doc.querySelector('img[data-cms="hero_image_url"]'),
    plainContentOverride: doc.body.innerText.trim(),
    subheadingsOverride: headings.filter(h => h.level === 2 || h.level === 3).map(h => h.text),
    headingLevels: headings.map(h => h.level),
    renderedH1CountOverride: headings.filter(h => h.level === 1 && h.text).length,
    internalPaths,
    missingAnchors,
    internalLinksCountOverride: links.filter(link => link.kind === "internal").length,
    externalLinksCountOverride: links.filter(link => link.kind === "external").length,
    images,
  };
}

export type PreviewAnalysis = Omit<ReturnType<typeof measurePreview>, "hasSubtitle" | "hasPrimaryCta" | "hasHeroImage">;

// Only accept measured content, never client-supplied scores or scoring options.
export function parsePreview(value: unknown): PreviewAnalysis | undefined {
  if (!value || typeof value !== "object") return;
  const {
    plainContentOverride, subheadingsOverride, headingLevels, images, internalPaths, missingAnchors,
    renderedH1CountOverride, internalLinksCountOverride, externalLinksCountOverride,
  } = value as PreviewAnalysis;
  if (typeof plainContentOverride !== "string" || !plainContentOverride.trim() ||
      ![internalPaths, missingAnchors].every(list => Array.isArray(list) && list.every(s => typeof s === "string")) ||
      !Array.isArray(subheadingsOverride) || !subheadingsOverride.every(t => typeof t === "string") ||
      !Array.isArray(headingLevels) || !headingLevels.every(n => Number.isInteger(n) && n >= 1 && n <= 6) ||
      !Array.isArray(images) || !images.every(i => typeof i?.src === "string" && typeof i.alt === "string") ||
      ![renderedH1CountOverride, internalLinksCountOverride, externalLinksCountOverride]
        .every(n => Number.isSafeInteger(n) && n >= 0)) return;
  return { plainContentOverride, subheadingsOverride, headingLevels, images, internalPaths, missingAnchors,
    renderedH1CountOverride, internalLinksCountOverride, externalLinksCountOverride };
}
