import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import type { BlogFaqItem, BlogPostStatus } from "@/lib/cms-types";
import { listBlogPosts, saveBlogPost } from "@/services/blog.service";
import { CmsServiceError } from "@/services/cms.service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const status = (searchParams.get("status") || "all") as BlogPostStatus | "all";
  const category = searchParams.get("category") || "all";
  const search = searchParams.get("search") || "";
  const sort = (searchParams.get("sort") || "newest") as
    | "newest"
    | "oldest"
    | "seo_desc"
    | "seo_asc"
    | "title_asc";

  try {
    const posts = await listBlogPosts({ status, category, search, sort });
    const allPosts = await listBlogPosts();
    const categories = Array.from(new Set(allPosts.map((p) => p.category))).sort();
    return NextResponse.json({ posts, categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading blog posts." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.title !== "string") {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }

  try {
    const actionMode =
      body.actionMode === "publish" ||
      body.actionMode === "schedule" ||
      body.actionMode === "autosave"
        ? body.actionMode
        : "draft";

    const result = await saveBlogPost(
      {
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
        noindex: typeof body.noindex === "boolean" ? body.noindex : false,
      },
      auth.admin,
    );

    return NextResponse.json(
      { ok: true, post: result.post, createdRedirect: result.createdRedirect },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json(
        { error: err.message, code: err.code, details: err.details },
        { status: err.status },
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed saving blog post." },
      { status: 500 },
    );
  }
}
