import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import type { BlogFaqItem } from "@/lib/cms-types";
import {
  deleteBlogPost,
  getBlogPostById,
  listBlogRevisions,
  restoreBlogRevision,
  saveBlogPost,
} from "@/services/blog.service";
import { CmsServiceError } from "@/services/cms.service";
import { getSuggestionsForBlogDraft } from "@/services/seo.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const post = await getBlogPostById(id);
    if (!post) {
      return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
    }
    const [revisions, suggestions] = await Promise.all([
      listBlogRevisions(post.id),
      getSuggestionsForBlogDraft({
        slug: post.slug,
        title: post.title,
        focusKeyword: post.focus_keyword,
        contentMarkdown: post.content_markdown,
      }),
    ]);
    return NextResponse.json({ post, revisions, suggestions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading blog post." },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  try {
    if (typeof body.restoreRevisionId === "string" && body.restoreRevisionId) {
      const restored = await restoreBlogRevision(id, body.restoreRevisionId, auth.admin);
      const revisions = await listBlogRevisions(id);
      return NextResponse.json({ ok: true, post: restored, revisions });
    }

    if (typeof body.title !== "string") {
      return NextResponse.json({ error: "Title is required." }, { status: 400 });
    }

    const actionMode =
      body.actionMode === "publish" ||
      body.actionMode === "schedule" ||
      body.actionMode === "autosave"
        ? body.actionMode
        : "draft";

    const result = await saveBlogPost(
      {
        id,
        expectedRevision:
          typeof body.expectedRevision === "number" ? body.expectedRevision : undefined,
        title: body.title,
        slug: typeof body.slug === "string" ? body.slug : undefined,
        excerpt: typeof body.excerpt === "string" ? body.excerpt : "",
        content_markdown:
          typeof body.content_markdown === "string" ? body.content_markdown : "",
        featured_image_url:
          typeof body.featured_image_url === "string" ? body.featured_image_url : "",
        featured_image_alt:
          typeof body.featured_image_alt === "string" ? body.featured_image_alt : "",
        featured_image_caption:
          typeof body.featured_image_caption === "string"
            ? body.featured_image_caption
            : "",
        author_name: typeof body.author_name === "string" ? body.author_name : undefined,
        author_role: typeof body.author_role === "string" ? body.author_role : undefined,
        reviewer_name:
          typeof body.reviewer_name === "string" ? body.reviewer_name : undefined,
        category: typeof body.category === "string" ? body.category : undefined,
        tags: Array.isArray(body.tags) ? body.tags.map(String) : undefined,
        faqs: Array.isArray(body.faqs) ? (body.faqs as BlogFaqItem[]) : undefined,
        key_takeaways: Array.isArray(body.key_takeaways)
          ? body.key_takeaways.map(String)
          : undefined,
        related_course_slug:
          typeof body.related_course_slug === "string"
            ? body.related_course_slug
            : undefined,
        related_course_title:
          typeof body.related_course_title === "string"
            ? body.related_course_title
            : undefined,
        actionMode,
        scheduled_for:
          typeof body.scheduled_for === "string" ? body.scheduled_for : null,
        seo_title: typeof body.seo_title === "string" ? body.seo_title : undefined,
        meta_description:
          typeof body.meta_description === "string" ? body.meta_description : undefined,
        focus_keyword:
          typeof body.focus_keyword === "string" ? body.focus_keyword : undefined,
        secondary_keywords: Array.isArray(body.secondary_keywords)
          ? body.secondary_keywords.map(String)
          : undefined,
        canonical_url:
          typeof body.canonical_url === "string" ? body.canonical_url : undefined,
        og_image: typeof body.og_image === "string" ? body.og_image : undefined,
        noindex: typeof body.noindex === "boolean" ? body.noindex : undefined,
        createRedirectOnSlugChange:
          typeof body.createRedirectOnSlugChange === "boolean"
            ? body.createRedirectOnSlugChange
            : true,
        changeSummary:
          typeof body.changeSummary === "string" ? body.changeSummary : undefined,
      },
      auth.admin,
    );

    const revisions = await listBlogRevisions(id);
    return NextResponse.json({
      ok: true,
      post: result.post,
      createdRedirect: result.createdRedirect,
      revisions,
    });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json(
        { error: err.message, code: err.code, details: err.details },
        { status: err.status },
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed updating blog post." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    await deleteBlogPost(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed deleting blog post." },
      { status: 500 },
    );
  }
}
