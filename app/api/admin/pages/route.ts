import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  CmsServiceError,
  getCmsPageBySlug,
  listCmsPages,
  updateCmsPage,
} from "@/services/cms.service";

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
    const updated = await updateCmsPage(
      {
        slug: body.slug,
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

    return NextResponse.json({ ok: true, page: updated });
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
