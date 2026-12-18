import "server-only";
import type { Metadata } from "next";
import { cache } from "react";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getCmsPageBySlug } from "@/services/cms.service";

// Metadata and content share a single read within a render.
export const getPublicCmsPage = cache(getCmsPageBySlug);

export async function getPublicGlobalSections(): Promise<Record<string, string>> {
  const globalPage = await getPublicCmsPage("__global__");
  return globalPage?.sections || {};
}

export async function buildCmsMergedMetadata(
  slug: string,
  fallback: {
    title: string;
    description: string;
    path: string;
    keywords?: string[];
    languages?: Record<string, string>;
    absoluteTitle?: boolean;
  },
): Promise<Metadata> {
  const cms = await getPublicCmsPage(slug);
  const title = cms?.seo?.seoTitle?.trim() || fallback.title;
  const description = cms?.seo?.metaDescription?.trim() || fallback.description;
  const canonicalUrl = cms?.seo?.canonicalUrl?.trim() || undefined;
  const ogImage = cms?.seo?.ogImage?.trim() || undefined;
  const noindex = Boolean(cms?.seo?.noindex);

  const meta = buildPageMetadata({
    title,
    description,
    path: fallback.path,
    keywords:
      cms?.seo?.focusKeyword || (cms?.seo?.secondaryKeywords?.length ?? 0) > 0
        ? Array.from(
            new Set([
              ...(cms?.seo?.focusKeyword ? [cms.seo.focusKeyword] : []),
              ...(cms?.seo?.secondaryKeywords || []),
              ...(fallback.keywords || []),
            ]),
          )
        : fallback.keywords,
    ogImage,
    noindex,
    canonicalUrl,
    languages: fallback.languages,
  });

  if (fallback.absoluteTitle || cms?.seo?.seoTitle?.trim().endsWith(" | Al Kahaf Academy")) {
    return {
      ...meta,
      title: { absolute: title },
    };
  }
  return meta;
}
