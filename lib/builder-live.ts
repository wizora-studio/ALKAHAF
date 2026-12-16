import { createHash } from "node:crypto";
import { parse, type HTMLElement } from "node-html-parser";
import type { CmsPageRecord } from "@/lib/cms-types";
import { sanitizeHref, sanitizeImageUrl } from "@/lib/rich-text";

const origin = "https://www.alkahafacademy.com";

function desktopText(node?: HTMLElement | null) {
  if (!node) return "";
  const copy = node.clone() as HTMLElement;
  copy.querySelectorAll("svg, .md\\:hidden, .lg\\:hidden, .sr-only").forEach(el => el.remove());
  return copy.text.replace(/\s+/g, " ").trim();
}

export function readLiveFields(html: string, route: string, baseOrigin = origin) {
  const doc = parse(html);
  const h1 = doc.querySelector("h1");
  const hero = h1?.parentNode;
  const title = desktopText(doc.querySelector("title"));
  const description = doc.querySelector('meta[name="description"]')?.getAttribute("content")?.trim();
  const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute("href");
  if (!hero || !desktopText(h1) || !title || !description || !canonical) {
    throw new Error("Live page is incomplete. Recheck before saving.");
  }

  // Legacy production pages predate data-cms. Keep fallbacks inside the hero.
  const subtitle = doc.querySelector('[data-cms="subtitle"]') ||
    (!["/privacy-policy", "/terms-conditions"].includes(route) &&
      hero.children.slice(hero.children.indexOf(h1) + 1).find(el => el.tagName === "P")) || null;
  const label = doc.querySelector('[data-cms="primary_cta_label"]') || hero.querySelector("a[href]");
  const href = label?.closest("a")?.getAttribute("href");
  const image = doc.querySelector('[data-cms="hero_image_url"]') ||
    hero.closest("section")?.querySelectorAll("img").find(img =>
      !/bismillah|logo|emblem/i.test(img.getAttribute("src") || ""));
  const src = image?.getAttribute("src") || "";
  const url = sanitizeImageUrl(src.startsWith("/_next/image?")
    ? new URL(src, baseOrigin).searchParams.get("url") || "" : src);
  if (route === "/" && (!desktopText(subtitle) || !desktopText(label) || !href || !url)) {
    throw new Error("Homepage hero could not be verified. Recheck before saving.");
  }
  const og = doc.querySelector('meta[property="og:image"]')?.getAttribute("content") || "";
  const robots = doc.querySelector('meta[name="robots"]')?.getAttribute("content") || "";
  const ogPath = og.startsWith(origin + "/")
    ? og.slice(origin.length)
    : og.startsWith(baseOrigin + "/")
      ? og.slice(baseOrigin.length)
      : og;
  return {
    h1: desktopText(h1),
    ...(subtitle && { subtitle: desktopText(subtitle) }),
    ...(label && href && { primary_cta_label: desktopText(label), primary_cta_href: sanitizeHref(href) }),
    ...(url && { hero_image_url: url, hero_image_alt: image?.getAttribute("alt") || "" }),
    seo: {
      seoTitle: title, metaDescription: description, canonicalUrl: canonical,
      noindex: /\b(noindex|none)\b/i.test(robots),
      ...(ogPath && { ogImage: sanitizeImageUrl(ogPath) }),
    },
  };
}

// Use the same field order for a live read and the expected result of a save.
export function liveVersion(page: CmsPageRecord) {
  const { route_path, h1, subtitle, primary_cta_label, primary_cta_href, hero_image_url, hero_image_alt, seo } = page;
  return createHash("sha256").update(JSON.stringify([
    route_path, h1, subtitle, primary_cta_label, primary_cta_href, hero_image_url, hero_image_alt,
    seo.seoTitle, seo.metaDescription, seo.canonicalUrl, seo.ogImage, seo.noindex,
  ])).digest("hex");
}

export async function checkLivePage(page: CmsPageRecord, targetOrigin = origin) {
  const path = page.route_path;
  if (!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/i.test(path)) throw new Error("Invalid public route.");
  const response = await fetch(targetOrigin + path, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    headers: { "Cache-Control": "no-cache", Accept: "text/html" },
  });
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) {
    throw new Error("Live site unavailable. Recheck before saving.");
  }
  const fields = readLiveFields(await response.text(), path, targetOrigin);
  const live = { ...page, ...fields, seo: { ...page.seo, ...fields.seo } };
  const version = liveVersion(live);
  return { live, version, stale: liveVersion(page) !== version };
}
