import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/components/seo/JsonLd";
import { normalizeLocalImageToPng } from "@/lib/cms-sections";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  languages?: Record<string, string>;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  ogImage?: string;
  noindex?: boolean;
  canonicalUrl?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  languages,
  type = "website",
  publishedTime,
  modifiedTime,
  ogImage,
  noindex,
  canonicalUrl: explicitCanonical,
}: PageMetadataOptions): Metadata {
  const defaultCanonical = path === "/" || path === "" ? SITE_URL : `${SITE_URL}${path}`;
  const canonicalUrl = explicitCanonical?.trim() || defaultCanonical;
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const rawOg = normalizeLocalImageToPng(ogImage?.trim() || "/images/og-preview.png");
  const resolvedOg =
    rawOg.startsWith("http://") || rawOg.startsWith("https://")
      ? rawOg
      : `${SITE_URL}${rawOg.startsWith("/") ? rawOg : `/${rawOg}`}`;

  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    alternates: {
      canonical: canonicalUrl,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      type,
      locale: "en_US",
      url: canonicalUrl,
      title: fullTitle,
      description,
      siteName: SITE_NAME,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: resolvedOg,
          secureUrl: resolvedOg.replace(/^http:\/\//i, "https://"),
          width: 1000,
          height: 525,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [resolvedOg],
    },
  };
}
