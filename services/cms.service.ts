import { revalidatePath, revalidateTag } from "next/cache";
import type { CmsPageRecord, CmsPageSeo, CmsTemplateType, SafeAdminUser } from "@/lib/cms-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { clearSeoAuditCache } from "@/lib/db/audit-cache";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { evaluateReadability } from "@/lib/readability";
import { normalizeLocalImageToPng } from "@/lib/cms-sections";
import { normalizeRoutePath, sanitizeHref, sanitizeImageUrl, slugify } from "@/lib/rich-text";
import { evaluateSeoScore } from "@/lib/seo-scoring";
import type { PreviewAnalysis } from "@/lib/builder-analysis";

export class CmsServiceError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(message: string, status = 400, code = "CMS_ERROR", details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function safeParseJson<T>(raw: unknown, fallback: T): T {
  if (raw && typeof raw === "object") return raw as T;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function normalizePageRow(row: Record<string, unknown>): CmsPageRecord {
  const seoRaw = safeParseJson<Partial<CmsPageSeo>>(row.seo_json, {});
  const sectionsRaw = safeParseJson<Record<string, string>>(row.sections_json, {});
  const sections: Record<string, string> = {};
  for (const [k, v] of Object.entries(sectionsRaw)) {
    sections[k] =
      typeof v === "string" && v.includes("/images/")
        ? normalizeLocalImageToPng(v)
        : v;
  }
  return {
    id: String(row.id),
    slug: String(row.slug),
    route_path: String(row.route_path),
    title: String(row.title),
    template_type: (String(row.template_type || "standard") as CmsTemplateType),
    is_published: Boolean(row.is_published),
    h1: String(row.h1 || ""),
    subtitle: String(row.subtitle || ""),
    hero_badge: String(row.hero_badge || ""),
    primary_cta_label: String(row.primary_cta_label || ""),
    primary_cta_href: String(row.primary_cta_href || ""),
    secondary_cta_label: String(row.secondary_cta_label || ""),
    secondary_cta_href: String(row.secondary_cta_href || ""),
    hero_image_url: normalizeLocalImageToPng(String(row.hero_image_url || "")),
    hero_image_alt: String(row.hero_image_alt || ""),
    sections,
    seo: {
      seoTitle: String(seoRaw.seoTitle || ""),
      metaDescription: String(seoRaw.metaDescription || ""),
      focusKeyword: String(seoRaw.focusKeyword || ""),
      secondaryKeywords: Array.isArray(seoRaw.secondaryKeywords)
        ? seoRaw.secondaryKeywords.map(String)
        : [],
      canonicalUrl: String(seoRaw.canonicalUrl || ""),
      ogImage: normalizeLocalImageToPng(String(seoRaw.ogImage || "")),
      noindex: Boolean(seoRaw.noindex),
      schemaType: seoRaw.schemaType,
    },
    seo_score: Number(row.seo_score ?? 0),
    readability_score: Number(row.readability_score ?? 0),
    revision: Number(row.revision ?? 1),
    updated_by: row.updated_by ? String(row.updated_by) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

let seedingPromise: Promise<void> | null = null;

export async function ensureCmsPagesSeeded(): Promise<void> {
  if (seedingPromise) return seedingPromise;
  seedingPromise = (async () => {
    const { buildInitialCmsPagesSeed } = await import("@/lib/cms-seed");
    const seeds = buildInitialCmsPagesSeed();
    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const { data: existingRows } = await supabase.from("cms_pages").select("slug");
      const existingSlugs = new Set(
        (existingRows || []).map((r) => String((r as { slug: string }).slug)),
      );
      const missing = seeds.filter((s) => !existingSlugs.has(s.slug));
      if (missing.length === 0) return;

      const rows = missing.map((s) => ({
        id: s.id,
        slug: s.slug,
        route_path: s.route_path,
        title: s.title,
        template_type: s.template_type,
        is_published: s.is_published,
        h1: s.h1,
        subtitle: s.subtitle,
        hero_badge: s.hero_badge,
        primary_cta_label: s.primary_cta_label,
        primary_cta_href: s.primary_cta_href,
        secondary_cta_label: s.secondary_cta_label,
        secondary_cta_href: s.secondary_cta_href,
        hero_image_url: s.hero_image_url,
        hero_image_alt: s.hero_image_alt,
        sections_json: s.sections,
        seo_json: s.seo,
        seo_score: s.seo_score,
        readability_score: s.readability_score,
        revision: s.revision,
        updated_by: s.updated_by,
        created_at: s.created_at,
        updated_at: s.updated_at,
      }));
      await supabase.from("cms_pages").upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
      return;
    }

    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    const existingRows = db
      .prepare("SELECT slug FROM cms_pages")
      .all() as Array<{ slug: string }>;
    const existingSlugs = new Set(existingRows.map((r) => String(r.slug)));
    const missing = seeds.filter((s) => !existingSlugs.has(s.slug));
    if (missing.length === 0) return;

    const insert = db.prepare(`
      INSERT OR IGNORE INTO cms_pages (
        id, slug, route_path, title, template_type, is_published, h1, subtitle,
        hero_badge, primary_cta_label, primary_cta_href, secondary_cta_label,
        secondary_cta_href, hero_image_url, hero_image_alt, sections_json, seo_json,
        seo_score, readability_score, revision, updated_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const s of missing) {
      insert.run(
        s.id,
        s.slug,
        s.route_path,
        s.title,
        s.template_type,
        s.is_published ? 1 : 0,
        s.h1,
        s.subtitle,
        s.hero_badge,
        s.primary_cta_label,
        s.primary_cta_href,
        s.secondary_cta_label,
        s.secondary_cta_href,
        s.hero_image_url,
        s.hero_image_alt,
        JSON.stringify(s.sections),
        JSON.stringify(s.seo),
        s.seo_score,
        s.readability_score,
        s.revision,
        s.updated_by,
        s.created_at,
        s.updated_at,
      );
    }
  })().finally(() => {
    seedingPromise = null;
  });
  return seedingPromise;
}

const PRIORITY_SLUGS = [
  "home",
  "about",
  "programs",
  "online-classes",
  "online-hifz-classes",
  "pricing",
  "free-trial",
  "admissions",
  "contact",
  "faq",
  "teachers",
  "courses",
  "blog",
  "quran-classes-for-kids",
  "quran-classes-for-adults",
  "quran-classes-for-sisters",
];

function sortPages(pages: CmsPageRecord[]): CmsPageRecord[] {
  return [...pages].sort((a, b) => {
    const ia = PRIORITY_SLUGS.indexOf(a.slug);
    const ib = PRIORITY_SLUGS.indexOf(b.slug);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.title.localeCompare(b.title);
  });
}

export async function listSitemapPages() {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("cms_pages")
      .select("route_path,is_published,seo_json,updated_at")
      .neq("slug", "__global__");
    if (error) throw error;
    return data.map((row) => ({
      route_path: String(row.route_path),
      is_published: Boolean(row.is_published),
      seo: { noindex: Boolean(safeParseJson<Partial<CmsPageSeo>>(row.seo_json, {}).noindex) },
      updated_at: String(row.updated_at),
    }));
  }
  return listCmsPages();
}

export async function listCmsPages(options?: {
  publishedOnly?: boolean;
  includeGlobal?: boolean;
}): Promise<CmsPageRecord[]> {
  await ensureCmsPagesSeeded();
  const filterGlobal = (list: CmsPageRecord[]) =>
    options?.includeGlobal ? list : list.filter((p) => p.slug !== "__global__");

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase.from("cms_pages").select("*");
    if (options?.publishedOnly) query = query.eq("is_published", true);
    const { data, error } = await query;
    if (error || !data) return [];
    return sortPages(
      filterGlobal(data.map((r) => normalizePageRow(r as Record<string, unknown>))),
    );
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const rows = options?.publishedOnly
    ? (db.prepare("SELECT * FROM cms_pages WHERE is_published = 1").all() as Record<string, unknown>[])
    : (db.prepare("SELECT * FROM cms_pages").all() as Record<string, unknown>[]);
  return sortPages(filterGlobal(rows.map(normalizePageRow)));
}

export async function getGlobalCmsPage(): Promise<CmsPageRecord | null> {
  return getCmsPageBySlug("__global__");
}

async function readPage(column: "slug" | "route_path", value: string) {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase.from("cms_pages").select("*").eq(column, value).maybeSingle();
    if (error) throw error;
    return data ? normalizePageRow(data) : null;
  }
  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const row = db.prepare(`SELECT * FROM cms_pages WHERE ${column} = ?`).get(value);
  return row ? normalizePageRow(row) : null;
}

async function getCmsPage(column: "slug" | "route_path", value: string) {
  try {
    const page = await readPage(column, value);
    if (page) return page;
    // Bootstrap missing pages without rebuilding the entire seed on every render.
    await ensureCmsPagesSeeded();
    return await readPage(column, value);
  } catch {
    return null;
  }
}

export function getCmsPageBySlug(slug: string) {
  return getCmsPage("slug", slug.replace(/^\/+/, "") || "home");
}

export function getCmsPageByRoute(routePath: string) {
  return getCmsPage("route_path", normalizeRoutePath(routePath));
}

export interface UpdateCmsPageInput {
  analysis?: PreviewAnalysis;
  slug: string;
  expectedRevision?: number;
  h1?: string;
  subtitle?: string;
  hero_badge?: string;
  primary_cta_label?: string;
  primary_cta_href?: string;
  secondary_cta_label?: string;
  secondary_cta_href?: string;
  hero_image_url?: string;
  hero_image_alt?: string;
  is_published?: boolean;
  sections?: Record<string, string>;
  seo?: Partial<CmsPageSeo>;
}

function sanitizePlainText(val: string, maxLen = 2000): string {
  return String(val || "")
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, maxLen);
}

export async function updateCmsPage(
  input: UpdateCmsPageInput,
  admin: SafeAdminUser,
): Promise<CmsPageRecord> {
  await ensureCmsPagesSeeded();
  const cleanSlug = input.slug === "/" ? "home" : input.slug.replace(/^\/+/, "") || "home";
  const current = await getCmsPageBySlug(cleanSlug);
  if (!current) {
    throw new CmsServiceError(`Page "${cleanSlug}" not found.`, 404, "NOT_FOUND");
  }

  if (
    typeof input.expectedRevision === "number" &&
    input.expectedRevision !== current.revision
  ) {
    throw new CmsServiceError(
      `Stale edit detected for "${current.title}". Another editor saved revision ${current.revision}. Reload latest content before saving.`,
      409,
      "STALE_REVISION",
      { currentRevision: current.revision, expectedRevision: input.expectedRevision },
    );
  }

  const nextH1 =
    input.h1 !== undefined ? sanitizePlainText(input.h1, 240) : current.h1;
  if (!nextH1) {
    throw new CmsServiceError("Primary H1 heading cannot be empty.", 400, "INVALID_H1");
  }

  const nextSubtitle =
    input.subtitle !== undefined ? sanitizePlainText(input.subtitle, 1000) : current.subtitle;
  const nextBadge =
    input.hero_badge !== undefined ? sanitizePlainText(input.hero_badge, 160) : current.hero_badge;
  const nextPrimaryLabel =
    input.primary_cta_label !== undefined
      ? sanitizePlainText(input.primary_cta_label, 120)
      : current.primary_cta_label;
  const nextPrimaryHref =
    input.primary_cta_href !== undefined
      ? sanitizeHref(input.primary_cta_href, current.primary_cta_href || "/free-trial")
      : current.primary_cta_href;
  const nextSecondaryLabel =
    input.secondary_cta_label !== undefined
      ? sanitizePlainText(input.secondary_cta_label, 120)
      : current.secondary_cta_label;
  const nextSecondaryHref =
    input.secondary_cta_href !== undefined
      ? sanitizeHref(input.secondary_cta_href, current.secondary_cta_href || "/pricing")
      : current.secondary_cta_href;
  const nextHeroImage =
    input.hero_image_url !== undefined
      ? sanitizeImageUrl(input.hero_image_url) || current.hero_image_url
      : current.hero_image_url;
  const nextHeroAlt =
    input.hero_image_alt !== undefined
      ? sanitizePlainText(input.hero_image_alt, 240)
      : current.hero_image_alt;
  const nextPublished =
    input.is_published !== undefined ? Boolean(input.is_published) : current.is_published;

  const mergedSections: Record<string, string> = { ...current.sections };
  if (input.sections && typeof input.sections === "object") {
    for (const [k, v] of Object.entries(input.sections)) {
      const cleanKey = String(k || "").trim().slice(0, 120);
      if (!cleanKey) continue;
      if (cleanKey.endsWith("Href") || cleanKey.endsWith("_href")) {
        mergedSections[cleanKey] = sanitizeHref(String(v ?? ""), "/admissions");
      } else if (
        cleanKey.endsWith("ImageUrl") ||
        cleanKey.endsWith("LogoUrl") ||
        cleanKey.endsWith("ImageSrc")
      ) {
        mergedSections[cleanKey] = sanitizeImageUrl(String(v ?? "")) || "";
      } else {
        mergedSections[cleanKey] = sanitizePlainText(String(v ?? ""), 3000);
      }
    }
  }

  const nextSeo: CmsPageSeo = {
    seoTitle:
      input.seo?.seoTitle !== undefined
        ? sanitizePlainText(input.seo.seoTitle, 140)
        : current.seo.seoTitle,
    metaDescription:
      input.seo?.metaDescription !== undefined
        ? sanitizePlainText(input.seo.metaDescription, 320)
        : current.seo.metaDescription,
    focusKeyword:
      input.seo?.focusKeyword !== undefined
        ? sanitizePlainText(input.seo.focusKeyword, 100)
        : current.seo.focusKeyword,
    secondaryKeywords:
      input.seo?.secondaryKeywords !== undefined
        ? input.seo.secondaryKeywords
            .map((k) => sanitizePlainText(k, 80))
            .filter(Boolean)
            .slice(0, 12)
        : current.seo.secondaryKeywords,
    canonicalUrl:
      input.seo?.canonicalUrl !== undefined
        ? sanitizeHref(input.seo.canonicalUrl, current.seo.canonicalUrl).replace(/^(https?:\/\/[^/]+)\/$/, "$1")
        : current.seo.canonicalUrl,
    ogImage:
      input.seo?.ogImage !== undefined
        ? sanitizeImageUrl(input.seo.ogImage) || current.seo.ogImage
        : current.seo.ogImage,
    noindex:
      input.seo?.noindex !== undefined ? Boolean(input.seo.noindex) : current.seo.noindex,
    schemaType: input.seo?.schemaType || current.seo.schemaType,
  };

  // Duplicate metadata check across sibling pages
  const allPages = await listCmsPages();
  const siblingTitleDup = allPages.filter(
    (p) =>
      p.slug !== current.slug &&
      nextSeo.seoTitle &&
      p.seo.seoTitle.toLowerCase() === nextSeo.seoTitle.toLowerCase(),
  ).length;
  const siblingDescDup = allPages.filter(
    (p) =>
      p.slug !== current.slug &&
      nextSeo.metaDescription &&
      p.seo.metaDescription.toLowerCase() === nextSeo.metaDescription.toLowerCase(),
  ).length;

  const plainCorpus = [
    nextH1,
    nextSubtitle,
    nextBadge,
    ...Object.values(mergedSections),
  ]
    .filter(Boolean)
    .join("\n\n");

  const seoRes = evaluateSeoScore({
    entityType: "page",
    slug: cleanSlug === "home" ? "" : cleanSlug,
    h1: nextH1,
    seoTitle: nextSeo.seoTitle,
    metaDescription: nextSeo.metaDescription,
    focusKeyword: nextSeo.focusKeyword,
    secondaryKeywords: nextSeo.secondaryKeywords,
    ...(input.analysis ?? {
      plainContentOverride: plainCorpus,
      images: nextHeroImage ? [{ src: nextHeroImage, alt: nextHeroAlt }] : [],
    }),
    duplicateTitleCount: siblingTitleDup,
    publishedRoutes: allPages.filter(p => p.is_published).map(p => p.route_path),
    duplicateDescriptionCount: siblingDescDup,
  });

  const readabilityRes = evaluateReadability({
    entityType: "page",
    contentMarkdown: input.analysis ? "" : plainCorpus,
    renderedText: input.analysis?.plainContentOverride,
    renderedSubheadings: input.analysis?.subheadingsOverride.length,
    focusKeyword: nextSeo.focusKeyword,
  });

  const nextRevision = current.revision + 1;
  const now = new Date().toISOString();

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase
      .from("cms_pages")
      .update({
        h1: nextH1,
        subtitle: nextSubtitle,
        hero_badge: nextBadge,
        primary_cta_label: nextPrimaryLabel,
        primary_cta_href: nextPrimaryHref,
        secondary_cta_label: nextSecondaryLabel,
        secondary_cta_href: nextSecondaryHref,
        hero_image_url: nextHeroImage,
        hero_image_alt: nextHeroAlt,
        is_published: nextPublished,
        sections_json: mergedSections,
        seo_json: nextSeo,
        seo_score: seoRes.score,
        readability_score: readabilityRes.score,
        revision: nextRevision,
        updated_by: admin.email,
        updated_at: now,
      })
      .eq("id", current.id);

    if (typeof input.expectedRevision === "number") {
      query = query.eq("revision", input.expectedRevision);
    }

    const { data, error } = await query.select("*").maybeSingle();
    if (error) {
      throw new CmsServiceError(error.message, 500, "DB_ERROR");
    }
    if (!data) {
      throw new CmsServiceError(
        "Stale edit detected while saving. Reload the latest version.",
        409,
        "STALE_REVISION",
      );
    }
    invalidatePageCaches(current.route_path);
    await clearSeoAuditCache();
    return normalizePageRow(data as Record<string, unknown>);
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const res = db
    .prepare(
      `UPDATE cms_pages
       SET h1 = ?, subtitle = ?, hero_badge = ?, primary_cta_label = ?, primary_cta_href = ?,
           secondary_cta_label = ?, secondary_cta_href = ?, hero_image_url = ?, hero_image_alt = ?,
           is_published = ?, sections_json = ?, seo_json = ?, seo_score = ?, readability_score = ?,
           revision = ?, updated_by = ?, updated_at = ?
       WHERE id = ? AND revision = ?`,
    )
    .run(
      nextH1,
      nextSubtitle,
      nextBadge,
      nextPrimaryLabel,
      nextPrimaryHref,
      nextSecondaryLabel,
      nextSecondaryHref,
      nextHeroImage,
      nextHeroAlt,
      nextPublished ? 1 : 0,
      JSON.stringify(mergedSections),
      JSON.stringify(nextSeo),
      seoRes.score,
      readabilityRes.score,
      nextRevision,
      admin.email,
      now,
      current.id,
      current.revision,
    );

  if (Number(res.changes || 0) === 0) {
    throw new CmsServiceError(
      "Stale edit detected while saving. Reload latest version.",
      409,
      "STALE_REVISION",
    );
  }

  invalidatePageCaches(current.route_path);
  await clearSeoAuditCache();
  const updated = await getCmsPageBySlug(cleanSlug);
  if (!updated) throw new CmsServiceError("Failed reloading saved page", 500, "DB_ERROR");
  return updated;
}

function invalidatePageCaches(routePath: string) {
  try {
    if (routePath === "/__global__") {
      revalidatePath("/", "layout");
    } else {
      revalidatePath(routePath);
    }
    revalidatePath("/sitemap.xml");
    revalidateTag("cms-pages", "max");
    revalidateTag(`cms-page:${slugify(routePath || "home")}`, "max");
  } catch {
    // Safe no-op outside Next.js request lifecycle (e.g. unit/integration tests)
  }
}
