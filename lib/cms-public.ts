import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import type { CmsPageRecord } from "@/lib/cms-types";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { getCmsPageBySlug } from "@/services/cms.service";

export async function isAuthenticatedBuilderPreview(): Promise<boolean> {
  try {
    const h = await headers();
    return h.get("x-alkahaf-cms-preview") === "1";
  } catch {
    return false;
  }
}

export async function getPublicCmsPage(slug: string): Promise<CmsPageRecord | null> {
  return getCmsPageBySlug(slug);
}

export async function getPublicGlobalSections(): Promise<Record<string, string>> {
  const globalPage = await getCmsPageBySlug("__global__");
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
