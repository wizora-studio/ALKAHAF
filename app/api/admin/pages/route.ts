import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { checkLivePage, liveVersion } from "@/lib/builder-live";
import { parsePreview } from "@/lib/builder-analysis";
import { sanitizeHref } from "@/lib/rich-text";
import {
  CmsServiceError,
  getCmsPageBySlug,
  listCmsPages,
  updateCmsPage,
} from "@/services/cms.service";

function resolveCheckOrigin(request: Request): string {
  try {
    const parsed = new URL(request.url);
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
      return parsed.origin;
    }
  } catch {
    // Fallback to production origin
  }
  return "https://www.alkahafacademy.com";
}

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  try {
    if (slug) {
      const page = await getCmsPageBySlug(slug);
      if (!page) {
        return NextResponse.json({ error: "Page not found." }, { status: 404 });
      }
      if (searchParams.get("live") === "1") {
        return NextResponse.json({ page, ...await checkLivePage(page, resolveCheckOrigin(request)) }, {
          headers: { "Cache-Control": "private, no-store" },
        });
      }
      return NextResponse.json({ page });
    }
    const pages = await listCmsPages();
    return NextResponse.json({ pages });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading CMS pages." },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.slug !== "string") {
    return NextResponse.json(
      { error: "Valid page slug is required." },
      { status: 400 },
    );
  }

  try {
    const analysis = parsePreview(body.analysis);
    if (body.slug !== "__global__") {
      const current = await getCmsPageBySlug(body.slug);
      if (!current || current.revision !== body.expectedRevision) {
        return NextResponse.json({ error: "Page revision changed. Recheck before saving." }, { status: 409 });
      }
      const check = await checkLivePage(current, resolveCheckOrigin(request));
      if (check.version !== body.liveVersion || (check.stale && body.synced !== true)) {
        return NextResponse.json({ error: "Live content differs. Recheck and sync from live before saving." }, { status: 409 });
      }
      const seo = body.seo as Record<string, unknown> | undefined;
      const reverted = (["h1", "subtitle", "primary_cta_href", "primary_cta_label", "hero_image_url", "hero_image_alt"] as const)
        .some(key => current[key] !== check.live[key] && (body[key] === undefined || body[key] === current[key]));
      if (reverted || (current.seo.seoTitle !== check.live.seo.seoTitle && seo?.seoTitle === current.seo.seoTitle)) {
        return NextResponse.json({ error: "Outdated page fields blocked. Recheck and sync from live." }, { status: 409 });
      }
      if (current.primary_cta_href && (typeof body.primary_cta_href !== "string" || !sanitizeHref(body.primary_cta_href, ""))) {
        return NextResponse.json({ error: "Enter a valid primary CTA link." }, { status: 400 });
      }
      const description = typeof seo?.metaDescription === "string" ? seo.metaDescription.trim() : "";
      const maxAllowedDescLen = Math.max(160, check.live.seo.metaDescription.length);
      if (!description || description.length > maxAllowedDescLen ||
          (description === current.seo.metaDescription && description !== check.live.seo.metaDescription)) {
        return NextResponse.json({ error: "Older or longer meta description blocked. Sync from live." }, { status: 409 });
      }
      if (typeof seo?.canonicalUrl !== "string" || !/^https?:\/\/[^\s]+$/i.test(seo.canonicalUrl) ||
          !URL.canParse(seo.canonicalUrl) || typeof seo.seoTitle !== "string" || !seo.seoTitle.trim()) {
        return NextResponse.json({ error: "Enter an absolute canonical URL and SEO title." }, { status: 400 });
      }
      if (!analysis) {
        return NextResponse.json({ error: "Page preview missing. Recheck before saving." }, { status: 400 });
      }
    }
    const updated = await updateCmsPage(
      {
        slug: body.slug,
        analysis,
        expectedRevision:
          typeof body.expectedRevision === "number" ? body.expectedRevision : undefined,
        h1: typeof body.h1 === "string" ? body.h1 : undefined,
        subtitle: typeof body.subtitle === "string" ? body.subtitle : undefined,
        hero_badge: typeof body.hero_badge === "string" ? body.hero_badge : undefined,
        primary_cta_label:
          typeof body.primary_cta_label === "string" ? body.primary_cta_label : undefined,
        primary_cta_href:
          typeof body.primary_cta_href === "string" ? body.primary_cta_href : undefined,
        secondary_cta_label:
          typeof body.secondary_cta_label === "string"
            ? body.secondary_cta_label
            : undefined,
        secondary_cta_href:
          typeof body.secondary_cta_href === "string"
            ? body.secondary_cta_href
            : undefined,
        hero_image_url:
          typeof body.hero_image_url === "string" ? body.hero_image_url : undefined,
        hero_image_alt:
          typeof body.hero_image_alt === "string" ? body.hero_image_alt : undefined,
        is_published:
          typeof body.is_published === "boolean" ? body.is_published : undefined,
        sections:
          body.sections && typeof body.sections === "object"
            ? (body.sections as Record<string, string>)
            : undefined,
        seo:
          body.seo && typeof body.seo === "object"
            ? (body.seo as Record<string, unknown>)
            : undefined,
      },
      auth.admin,
    );

    return NextResponse.json({ ok: true, page: updated, version: liveVersion(updated) });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json(
        { error: err.message, code: err.code, details: err.details },
        { status: err.status },
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed saving CMS page." },
      { status: 500 },
    );
  }
}
