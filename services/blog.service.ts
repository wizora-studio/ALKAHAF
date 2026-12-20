import crypto from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { cache } from "react";
import type {
  BlogFaqItem,
  BlogPostRecord,
  BlogPostStatus,
  BlogRevisionRecord,
  SafeAdminUser,
  SeoAnalysisResult,
} from "@/lib/cms-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { clearSeoAuditCache } from "@/lib/db/audit-cache";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { evaluateReadability } from "@/lib/readability";
import {
  normalizeLocalImageToPng,
  normalizeLocalImagesInMarkdown,
} from "@/lib/cms-sections";
import {
  extractMarkdownFeatures,
  normalizeRoutePath,
  sanitizeHref,
  sanitizeImageUrl,
  sanitizeMarkdownInput,
  slugify,
} from "@/lib/rich-text";
import { BLOG_PUBLISH_MIN_SEO_SCORE, evaluateSeoScore } from "@/lib/seo-scoring";
import { CmsServiceError, listCmsPages } from "@/services/cms.service";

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

const cardColumns = "slug,title,excerpt,category,author_name,read_time,published_at,created_at,updated_at,noindex";

function normalizeBlogCard(row: Record<string, unknown>) {
  return {
    slug: String(row.slug),
    title: String(row.title || ""),
    excerpt: String(row.excerpt || ""),
    category: String(row.category || "Tajweed & Recitation"),
    author_name: String(row.author_name || "Al Kahaf Editorial Team"),
    read_time: String(row.read_time || "1 min read"),
    published_at: row.published_at ? String(row.published_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    noindex: Boolean(row.noindex),
  };
}

function normalizeBlogRow(row: Record<string, unknown>): BlogPostRecord {
  return {
    ...normalizeBlogCard(row),
    id: String(row.id),
    content_markdown: normalizeLocalImagesInMarkdown(String(row.content_markdown || "")),
    featured_image_url: normalizeLocalImageToPng(String(row.featured_image_url || "")),
    featured_image_alt: String(row.featured_image_alt || ""),
    featured_image_caption: String(row.featured_image_caption || ""),
    author_role: String(row.author_role || "Senior Quran & Tajweed Curriculum Team"),
    reviewer_name: String(row.reviewer_name || "Certified Shariah & Tajweed Faculty"),
    tags: safeParseJson<string[]>(row.tags_json, []).map(String),
    faqs: safeParseJson<BlogFaqItem[]>(row.faqs_json, []),
    key_takeaways: safeParseJson<string[]>(row.key_takeaways_json, []).map(String),
    related_course_slug: String(row.related_course_slug || "tajweed"),
    related_course_title: String(row.related_course_title || "Quran with Tajweed Course"),
    status: (String(row.status || "draft") as BlogPostStatus),
    scheduled_for: row.scheduled_for ? String(row.scheduled_for) : null,
    word_count: Number(row.word_count ?? 0),
    read_time_minutes: Number(row.read_time_minutes ?? 1),
    seo_title: String(row.seo_title || ""),
    meta_description: String(row.meta_description || ""),
    focus_keyword: String(row.focus_keyword || ""),
    secondary_keywords: safeParseJson<string[]>(row.secondary_keywords_json, []).map(String),
    canonical_url: String(row.canonical_url || ""),
    og_image: normalizeLocalImageToPng(String(row.og_image || "")),
    seo_score: Number(row.seo_score ?? 0),
    readability_score: Number(row.readability_score ?? 0),
    seo_snapshot: safeParseJson<SeoAnalysisResult | null>(row.seo_snapshot_json, null),
    revision: Number(row.revision ?? 1),
    updated_by: row.updated_by ? String(row.updated_by) : null,
  };
}

let blogSeedPromise: Promise<void> | null = null;

export async function ensureBlogsSeeded(): Promise<void> {
  if (blogSeedPromise) return blogSeedPromise;
  blogSeedPromise = (async () => {
    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const { count, error } = await supabase
        .from("blog_posts")
        .select("id", { count: "exact", head: true });
      if (error) throw error;
      if ((count ?? 0) > 0) return;

      const { buildInitialBlogPostsSeed } = await import("@/lib/cms-seed");
      const rows = buildInitialBlogPostsSeed().map((s) => ({
        id: s.id,
        slug: s.slug,
        title: s.title,
        excerpt: s.excerpt,
        content_markdown: s.content_markdown,
        featured_image_url: s.featured_image_url,
        featured_image_alt: s.featured_image_alt,
        featured_image_caption: s.featured_image_caption,
        author_name: s.author_name,
        author_role: s.author_role,
        reviewer_name: s.reviewer_name,
        category: s.category,
        tags_json: s.tags,
        faqs_json: s.faqs,
        key_takeaways_json: s.key_takeaways,
        related_course_slug: s.related_course_slug,
        related_course_title: s.related_course_title,
        status: s.status,
        published_at: s.published_at,
        scheduled_for: s.scheduled_for,
        word_count: s.word_count,
        read_time_minutes: s.read_time_minutes,
        read_time: s.read_time,
        seo_title: s.seo_title,
        meta_description: s.meta_description,
        focus_keyword: s.focus_keyword,
        secondary_keywords_json: s.secondary_keywords,
        canonical_url: s.canonical_url,
        og_image: s.og_image,
        noindex: s.noindex,
        seo_score: s.seo_score,
        readability_score: s.readability_score,
        seo_snapshot_json: s.seo_snapshot || {},
        revision: s.revision,
        updated_by: s.updated_by,
        created_at: s.created_at,
        updated_at: s.updated_at,
      }));
      await supabase.from("blog_posts").upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
      return;
    }

    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    const existing = db.prepare("SELECT COUNT(*) AS cnt FROM blog_posts").get() as { cnt: number };
    if ((existing?.cnt ?? 0) > 0) return;

    const stmt = db.prepare(`
      INSERT OR IGNORE INTO blog_posts (
        id, slug, title, excerpt, content_markdown, featured_image_url,
        featured_image_alt, featured_image_caption, author_name, author_role,
        reviewer_name, category, tags_json, faqs_json, key_takeaways_json,
        related_course_slug, related_course_title, status, published_at,
        scheduled_for, word_count, read_time_minutes, read_time, seo_title,
        meta_description, focus_keyword, secondary_keywords_json, canonical_url,
        og_image, noindex, seo_score, readability_score, seo_snapshot_json,
        revision, updated_by, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
    `);

    const { buildInitialBlogPostsSeed } = await import("@/lib/cms-seed");
    for (const s of buildInitialBlogPostsSeed()) {
      stmt.run(
        s.id,
        s.slug,
        s.title,
        s.excerpt,
        s.content_markdown,
        s.featured_image_url,
        s.featured_image_alt,
        s.featured_image_caption,
        s.author_name,
        s.author_role,
        s.reviewer_name,
        s.category,
        JSON.stringify(s.tags),
        JSON.stringify(s.faqs),
        JSON.stringify(s.key_takeaways),
        s.related_course_slug,
        s.related_course_title,
        s.status,
        s.published_at,
        s.scheduled_for,
        s.word_count,
        s.read_time_minutes,
        s.read_time,
        s.seo_title,
        s.meta_description,
        s.focus_keyword,
        JSON.stringify(s.secondary_keywords),
        s.canonical_url,
        s.og_image,
        s.noindex ? 1 : 0,
        s.seo_score,
        s.readability_score,
        JSON.stringify(s.seo_snapshot || {}),
        s.revision,
        s.updated_by,
        s.created_at,
        s.updated_at,
      );
    }
  })().finally(() => {
    blogSeedPromise = null;
  });
  return blogSeedPromise;
}

export async function promoteDueScheduledPosts(nowIso = new Date().toISOString()): Promise<string[]> {
  await ensureBlogsSeeded();
  return publishDuePosts(nowIso);
}

// A static render cannot call revalidatePath, even in after(). Only when a
// post is actually due, let the existing authenticated cron handler publish
// it and invalidate all affected routes. Never derive the host from a request.
async function publishThroughCron(): Promise<string[] | null> {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || process.env.NODE_ENV !== "production") return null;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  let origin: string | undefined;
  if (process.env.VERCEL_ENV === "production" && host && /^[a-z0-9.-]+$/i.test(host)) {
    origin = "https://" + (host === "alkahafacademy.com" ? "www.alkahafacademy.com" : host);
  } else if (!process.env.VERCEL && process.env.ALKAHAF_FORCE_SQLITE === "1" && /^\d+$/.test(process.env.PORT ?? "")) {
    origin = `http://127.0.0.1:${process.env.PORT}`;
  }
  if (!origin) return null;
  try {
    const response = await fetch(origin + "/api/cron/publish-scheduled", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (response.ok) {
      const result = await response.json();
      if (result.ok && Array.isArray(result.promotedSlugs)) return result.promotedSlugs;
    }
  } catch {
    // Leave the record scheduled so the next listing refresh or daily cron
    // can retry. Never overwrite a concurrent editor's changes from an old read.
  }
  throw new Error("Scheduled blog refresh failed. Retrying on the next regeneration.");
}

async function publishDuePosts(nowIso: string, duringRender = false): Promise<string[]> {
  const promotedSlugs: string[] = [];

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data: due } = await supabase
      .from("blog_posts")
      .select("id, slug, title, seo_score, revision, scheduled_for, status")
      .eq("status", "scheduled")
      .lte("scheduled_for", nowIso);

    if (duringRender && due?.length) {
      const result = await publishThroughCron();
      if (result) return result;
    }
    for (const row of due || []) {
      const seoScore = Number(row.seo_score ?? 0);
      // Enforce same >=67% publishing rule even at cron/due trigger time
      if (seoScore < BLOG_PUBLISH_MIN_SEO_SCORE) {
        await supabase
          .from("blog_posts")
          .update({
            status: "draft",
            updated_at: nowIso,
          })
          .eq("id", row.id);
        continue;
      }

      const pubTime = row.scheduled_for ? String(row.scheduled_for) : nowIso;
      await supabase
        .from("blog_posts")
        .update({
          status: "published",
          published_at: pubTime,
          updated_at: nowIso,
        })
        .eq("id", row.id);
      promotedSlugs.push(String(row.slug));
      invalidateBlogCaches(String(row.slug));
    }
    return promotedSlugs;
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const dueRows = db
    .prepare(
      `SELECT * FROM blog_posts
       WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= ?`,
    )
    .all(nowIso) as Record<string, unknown>[];

  if (duringRender && dueRows.length) {
    const result = await publishThroughCron();
    if (result) return result;
  }
  for (const row of dueRows) {
    const post = normalizeBlogRow(row);
    // Double-check live score against the 67% server threshold before transitioning
    const recheck = evaluateSeoScore({
      entityType: "blog",
      slug: post.slug,
      h1: post.title,
      seoTitle: post.seo_title,
      metaDescription: post.meta_description,
      focusKeyword: post.focus_keyword,
      secondaryKeywords: post.secondary_keywords,
      contentMarkdown: post.content_markdown,
      featuredImageUrl: post.featured_image_url,
      featuredImageAlt: post.featured_image_alt,
    });

    if (recheck.score < BLOG_PUBLISH_MIN_SEO_SCORE) {
      db.prepare("UPDATE blog_posts SET status = 'draft', updated_at = ? WHERE id = ?").run(
        nowIso,
        post.id,
      );
      continue;
    }

    const pubTime = post.scheduled_for || nowIso;
    db.prepare(
      `UPDATE blog_posts
       SET status = 'published', published_at = ?, seo_score = ?, updated_at = ?
       WHERE id = ?`,
    ).run(pubTime, recheck.score, nowIso, post.id);
    promotedSlugs.push(post.slug);
    invalidateBlogCaches(post.slug);
  }

  return promotedSlugs;
}

// Share the scheduling check across metadata, article and related cards for
// this render only. A production build must never publish a scheduled post.
const preparePublicBlog = cache(async () => {
  if (getDbBackendMode() === "sqlite") await ensureBlogsSeeded();
  if (process.env.NEXT_PHASE !== "phase-production-build") {
    await publishDuePosts(new Date().toISOString(), true);
  }
});

export async function listPublicBlogCards() {
  await preparePublicBlog();
  let rows: Record<string, unknown>[];
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase.from("blog_posts").select(cardColumns).eq("status", "published");
    // Let ISR keep the previous successful render on transient DB errors.
    if (error) throw error;
    rows = data;
  } else {
    rows = getSqliteDb().prepare(`SELECT ${cardColumns} FROM blog_posts WHERE status = 'published'`).all();
  }
  return rows.map(normalizeBlogCard).sort((a, b) =>
    (b.published_at || b.updated_at).localeCompare(a.published_at || a.updated_at),
  );
}

export async function listBlogPosts(filters?: {
  status?: BlogPostStatus | "all";
  category?: string;
  search?: string;
  sort?: "newest" | "oldest" | "seo_desc" | "seo_asc" | "title_asc";
  publishedOnly?: boolean;
}): Promise<BlogPostRecord[]> {
  await promoteDueScheduledPosts();

  let posts: BlogPostRecord[];
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase.from("blog_posts").select("*");
    if (filters?.publishedOnly) {
      query = query.eq("status", "published");
    } else if (filters?.status && filters.status !== "all") {
      query = query.eq("status", filters.status);
    }
    const { data, error } = await query;
    if (error || !data) return [];
    posts = data.map((r) => normalizeBlogRow(r as Record<string, unknown>));
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    let rows: Record<string, unknown>[];
    if (filters?.publishedOnly) {
      rows = db
        .prepare("SELECT * FROM blog_posts WHERE status = 'published'")
        .all() as Record<string, unknown>[];
    } else if (filters?.status && filters.status !== "all") {
      rows = db
        .prepare("SELECT * FROM blog_posts WHERE status = ?")
        .all(filters.status) as Record<string, unknown>[];
    } else {
      rows = db.prepare("SELECT * FROM blog_posts").all() as Record<string, unknown>[];
    }
    posts = rows.map(normalizeBlogRow);
  }

  if (filters?.category && filters.category !== "all") {
    posts = posts.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.focus_keyword.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.author_name.toLowerCase().includes(q),
    );
  }

  const sortBy = filters?.sort || "newest";
  posts.sort((a, b) => {
    if (sortBy === "oldest") {
      return (a.published_at || a.updated_at).localeCompare(b.published_at || b.updated_at);
    }
    if (sortBy === "seo_desc") return b.seo_score - a.seo_score;
    if (sortBy === "seo_asc") return a.seo_score - b.seo_score;
    if (sortBy === "title_asc") return a.title.localeCompare(b.title);
    return (b.published_at || b.updated_at).localeCompare(a.published_at || a.updated_at);
  });

  return posts;
}

export async function getBlogPostById(id: string): Promise<BlogPostRecord | null> {
  await promoteDueScheduledPosts();
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase.from("blog_posts").select("*").eq("id", id).maybeSingle();
    return data ? normalizeBlogRow(data as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const row = db.prepare("SELECT * FROM blog_posts WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? normalizeBlogRow(row) : null;
}

export async function getBlogPostBySlug(
  slug: string,
  options?: { includeUnpublished?: boolean },
): Promise<BlogPostRecord | null> {
  try {
    await promoteDueScheduledPosts();
    return await readPostBySlug(slug, options?.includeUnpublished);
  } catch {
    return null;
  }
}

async function readPostBySlug(slug: string, includeUnpublished = false) {
  const clean = slugify(slug) || slug.trim();
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase.from("blog_posts").select("*").eq("slug", clean);
    if (!includeUnpublished) query = query.eq("status", "published");
    const { data, error } = await query.maybeSingle();
    if (error) throw error;
    return data ? normalizeBlogRow(data) : null;
  }
  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const row = includeUnpublished
    ? db.prepare("SELECT * FROM blog_posts WHERE slug = ?").get(clean)
    : db.prepare("SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'").get(clean);
  return row ? normalizeBlogRow(row) : null;
}

export const getPublicBlogPost = cache(async (slug: string) => {
  await preparePublicBlog();
  return readPostBySlug(slug);
});

export interface UpsertBlogInput {
  id?: string;
  expectedRevision?: number;
  title: string;
  slug?: string;
  excerpt?: string;
  content_markdown: string;
  featured_image_url?: string;
  featured_image_alt?: string;
  featured_image_caption?: string;
  author_name?: string;
  author_role?: string;
  reviewer_name?: string;
  category?: string;
  tags?: string[];
  faqs?: BlogFaqItem[];
  key_takeaways?: string[];
  related_course_slug?: string;
  related_course_title?: string;
  actionMode: "draft" | "autosave" | "publish" | "schedule";
  scheduled_for?: string | null;
  seo_title?: string;
  meta_description?: string;
  focus_keyword?: string;
  secondary_keywords?: string[];
  canonical_url?: string;
  og_image?: string;
  noindex?: boolean;
  createRedirectOnSlugChange?: boolean;
  changeSummary?: string;
}

function cleanText(raw: string | undefined, maxLen = 400): string {
  return String(raw || "").replace(/<[^>]*>/g, "").trim().slice(0, maxLen);
}

async function createInternalRedirect(
  sourcePath: string,
  destinationPath: string,
  adminEmail: string,
  reason: string,
): Promise<void> {
  const src = normalizeRoutePath(sourcePath);
  const dest = normalizeRoutePath(destinationPath);
  if (!src || !dest || src === dest) return;
  const now = new Date().toISOString();
  const id = `redir_${crypto.randomUUID().slice(0, 12)}`;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("seo_redirects").upsert(
      {
        id,
        source_path: src,
        destination_path: dest,
        status_code: 301,
        is_active: true,
        reason,
        hit_count: 0,
        created_by: adminEmail,
        created_at: now,
        updated_at: now,
      },
      { onConflict: "source_path" },
    );
    return;
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  db.prepare(
    `INSERT INTO seo_redirects (id, source_path, destination_path, status_code, is_active, reason, hit_count, created_by, created_at, updated_at)
     VALUES (?, ?, ?, 301, 1, ?, 0, ?, ?, ?)
     ON CONFLICT(source_path) DO UPDATE SET
       destination_path = excluded.destination_path,
       status_code = 301,
       is_active = 1,
       reason = excluded.reason,
       updated_at = excluded.updated_at`,
  ).run(id, src, dest, reason, adminEmail, now, now);
}

async function recordBlogRevision(
  post: BlogPostRecord,
  admin: SafeAdminUser,
  changeSummary: string,
): Promise<void> {
  const revId = `rev_${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const snapshot = {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content_markdown: post.content_markdown,
    featured_image_url: post.featured_image_url,
    featured_image_alt: post.featured_image_alt,
    featured_image_caption: post.featured_image_caption,
    author_name: post.author_name,
    category: post.category,
    tags: post.tags,
    faqs: post.faqs,
    key_takeaways: post.key_takeaways,
    status: post.status,
    seo_title: post.seo_title,
    meta_description: post.meta_description,
    focus_keyword: post.focus_keyword,
    secondary_keywords: post.secondary_keywords,
    canonical_url: post.canonical_url,
    og_image: post.og_image,
    noindex: post.noindex,
    seo_score: post.seo_score,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("blog_revisions").insert({
      id: revId,
      post_id: post.id,
      revision_number: post.revision,
      title: post.title,
      slug: post.slug,
      status: post.status,
      seo_score: post.seo_score,
      snapshot_json: snapshot,
      change_summary: changeSummary,
      author_id: admin.id,
      author_name: admin.name || admin.email,
      created_at: now,
    });
    return;
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  db.prepare(
    `INSERT INTO blog_revisions (
      id, post_id, revision_number, title, slug, status, seo_score,
      snapshot_json, change_summary, author_id, author_name, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    revId,
    post.id,
    post.revision,
    post.title,
    post.slug,
    post.status,
    post.seo_score,
    JSON.stringify(snapshot),
    changeSummary,
    admin.id,
    admin.name || admin.email,
    now,
  );
}

export async function saveBlogPost(
  input: UpsertBlogInput,
  admin: SafeAdminUser,
): Promise<{ post: BlogPostRecord; createdRedirect?: string | null }> {
  await ensureBlogsSeeded();

  const existing = input.id ? await getBlogPostById(input.id) : null;
  if (input.id && !existing) {
    throw new CmsServiceError("Blog post not found.", 404, "NOT_FOUND");
  }

  if (
    existing &&
    typeof input.expectedRevision === "number" &&
    input.expectedRevision !== existing.revision
  ) {
    throw new CmsServiceError(
      `Stale edit detected for "${existing.title}". Reload revision ${existing.revision} before saving.`,
      409,
      "STALE_REVISION",
      { currentRevision: existing.revision, expectedRevision: input.expectedRevision },
    );
  }

  const title = cleanText(input.title, 220);
  const rawSlug = input.slug?.trim() || slugify(title);
  const slug = slugify(rawSlug) || `post-${crypto.randomUUID().slice(0, 8)}`;
  const excerpt = cleanText(input.excerpt, 600);
  const contentMarkdown = sanitizeMarkdownInput(input.content_markdown || "");

  const features = extractMarkdownFeatures(contentMarkdown);
  const featuredImageUrl = sanitizeImageUrl(input.featured_image_url || "");
  const featuredImageAlt = cleanText(input.featured_image_alt, 240);
  const featuredImageCaption = cleanText(input.featured_image_caption, 280);

  const seoTitle = cleanText(input.seo_title, 140) || title;
  const metaDescription = cleanText(input.meta_description, 320) || excerpt;
  const focusKeyword = cleanText(input.focus_keyword, 100);
  const secondaryKeywords = (input.secondary_keywords || [])
    .map((k) => cleanText(k, 80))
    .filter(Boolean)
    .slice(0, 12);

  // Check duplicate title/description across existing pages & peer blog posts
  const [allPosts, allPages] = await Promise.all([
    listBlogPosts(),
    listCmsPages(),
  ]);

  const slugConflict = allPosts.find((p) => p.slug === slug && p.id !== existing?.id);
  if (slugConflict) {
    throw new CmsServiceError(
      `Slug "/blog/${slug}" is already used by "${slugConflict.title}". Choose a unique slug.`,
      409,
      "DUPLICATE_SLUG",
    );
  }

  const dupTitles =
    allPosts.filter(
      (p) =>
        p.id !== existing?.id &&
        seoTitle &&
        p.seo_title.toLowerCase() === seoTitle.toLowerCase(),
    ).length +
    allPages.filter(
      (p) => seoTitle && p.seo.seoTitle.toLowerCase() === seoTitle.toLowerCase(),
    ).length;

  const dupDescs =
    allPosts.filter(
      (p) =>
        p.id !== existing?.id &&
        metaDescription &&
        p.meta_description.toLowerCase() === metaDescription.toLowerCase(),
    ).length +
    allPages.filter(
      (p) =>
        metaDescription &&
        p.seo.metaDescription.toLowerCase() === metaDescription.toLowerCase(),
    ).length;

  const seoAnalysis = evaluateSeoScore({
    entityType: "blog",
    slug,
    h1: title,
    seoTitle,
    metaDescription,
    focusKeyword,
    secondaryKeywords,
    contentMarkdown,
    featuredImageUrl,
    featuredImageAlt,
    duplicateTitleCount: dupTitles,
    duplicateDescriptionCount: dupDescs,
  });

  const readabilityAnalysis = evaluateReadability({
    entityType: "blog",
    contentMarkdown,
    focusKeyword,
  });

  const actionMode = input.actionMode || "draft";
  let targetStatus: BlogPostStatus = existing?.status || "draft";
  if (actionMode === "publish") targetStatus = "published";
  else if (actionMode === "schedule") targetStatus = "scheduled";
  else if (actionMode === "draft") targetStatus = "draft";

  // Server-side publishing & scheduling gate!
  if (targetStatus === "published" || targetStatus === "scheduled") {
    const blockingReasons: string[] = [];
    if (!title) blockingReasons.push("Article H1 title is required.");
    if (!slug) blockingReasons.push("Valid URL slug is required.");
    if (features.wordCount < 50) {
      blockingReasons.push("Article content must be written (at least 50 words).");
    }
    if (targetStatus === "scheduled") {
      if (!input.scheduled_for || Number.isNaN(Date.parse(input.scheduled_for))) {
        blockingReasons.push("A valid scheduled date and time is required.");
      }
    }
    if (seoAnalysis.score < BLOG_PUBLISH_MIN_SEO_SCORE) {
      const topFixes = seoAnalysis.checks
        .filter((c) => c.status !== "pass" && c.fix)
        .slice(0, 4)
        .map((c) => `${c.label}: ${c.fix}`);
      blockingReasons.push(
        `SEO score is ${seoAnalysis.score}% (minimum ${BLOG_PUBLISH_MIN_SEO_SCORE}% required to ${
          targetStatus === "scheduled" ? "schedule" : "publish"
        }).`,
        ...topFixes,
      );
    }

    if (blockingReasons.length > 0) {
      throw new CmsServiceError(
        blockingReasons[0] || "Publishing requirements not met.",
        422,
        "SEO_PUBLISH_BLOCKED",
        {
          seoScore: seoAnalysis.score,
          publishThreshold: BLOG_PUBLISH_MIN_SEO_SCORE,
          blockingReasons,
        },
      );
    }
  }

  const now = new Date().toISOString();
  const scheduledFor =
    targetStatus === "scheduled" && input.scheduled_for
      ? new Date(input.scheduled_for).toISOString()
      : null;

  const publishedAt =
    targetStatus === "published"
      ? existing?.published_at || now
      : existing?.published_at || null;

  const cleanTags = (input.tags || []).map((t) => cleanText(t, 48)).filter(Boolean).slice(0, 12);
  const cleanFaqs: BlogFaqItem[] = (input.faqs || [])
    .filter((f) => f && f.question?.trim() && f.answer?.trim())
    .map((f) => ({
      question: cleanText(f.question, 260),
      answer: cleanText(f.answer, 1200),
    }));
  const cleanTakeaways = (input.key_takeaways || [])
    .map((k) => cleanText(k, 280))
    .filter(Boolean)
    .slice(0, 10);

  const rawCanonical = (input.canonical_url || "").trim();
  const prevDefaultCanonical = existing
    ? `https://www.alkahafacademy.com/blog/${existing.slug}`
    : "";
  const canonicalChangedFromDefault =
    existing &&
    existing.slug !== slug &&
    (!rawCanonical || rawCanonical === prevDefaultCanonical);
  const canonicalUrl = canonicalChangedFromDefault
    ? `https://www.alkahafacademy.com/blog/${slug}`
    : rawCanonical
      ? sanitizeHref(rawCanonical, `https://www.alkahafacademy.com/blog/${slug}`)
      : `https://www.alkahafacademy.com/blog/${slug}`;
  const ogImage =
    sanitizeImageUrl(input.og_image || "") || featuredImageUrl || "/images/og-preview.png";

  const id = existing?.id || `blog_${crypto.randomUUID().slice(0, 12)}`;
  const nextRevision = (existing?.revision ?? 0) + 1;

  // Check if published slug changed -> auto 301 redirect
  let createdRedirect: string | null = null;
  if (
    existing &&
    existing.slug !== slug &&
    (existing.status === "published" || targetStatus === "published") &&
    input.createRedirectOnSlugChange !== false
  ) {
    const oldPath = `/blog/${existing.slug}`;
    const newPath = `/blog/${slug}`;
    await createInternalRedirect(
      oldPath,
      newPath,
      admin.email,
      `Automatic 301 redirect after slug change on "${title}"`,
    );
    createdRedirect = `${oldPath} → ${newPath}`;
  }

  const nextPost: BlogPostRecord = {
    id,
    slug,
    title,
    excerpt,
    content_markdown: contentMarkdown,
    featured_image_url: featuredImageUrl || "/images/quran-hero.png",
    featured_image_alt: featuredImageAlt,
    featured_image_caption: featuredImageCaption,
    author_name: cleanText(input.author_name, 100) || existing?.author_name || "Al Kahaf Editorial Team",
    author_role:
      cleanText(input.author_role, 120) ||
      existing?.author_role ||
      "Senior Quran & Tajweed Curriculum Team",
    reviewer_name:
      cleanText(input.reviewer_name, 100) ||
      existing?.reviewer_name ||
      "Certified Shariah & Tajweed Faculty",
    category: cleanText(input.category, 80) || existing?.category || "Tajweed & Recitation",
    tags: cleanTags,
    faqs: cleanFaqs,
    key_takeaways: cleanTakeaways,
    related_course_slug:
      slugify(input.related_course_slug || "") || existing?.related_course_slug || "tajweed",
    related_course_title:
      cleanText(input.related_course_title, 120) ||
      existing?.related_course_title ||
      "Quran with Tajweed Course",
    status: targetStatus,
    published_at: publishedAt,
    scheduled_for: scheduledFor,
    word_count: features.wordCount,
    read_time_minutes: features.readTimeMinutes,
    read_time: features.readTime,
    seo_title: seoTitle,
    meta_description: metaDescription,
    focus_keyword: focusKeyword,
    secondary_keywords: secondaryKeywords,
    canonical_url: canonicalUrl,
    og_image: ogImage,
    noindex: Boolean(input.noindex),
    seo_score: seoAnalysis.score,
    readability_score: readabilityAnalysis.score,
    seo_snapshot: seoAnalysis,
    revision: nextRevision,
    updated_by: admin.email,
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const rowPayload = {
      id: nextPost.id,
      slug: nextPost.slug,
      title: nextPost.title,
      excerpt: nextPost.excerpt,
      content_markdown: nextPost.content_markdown,
      featured_image_url: nextPost.featured_image_url,
      featured_image_alt: nextPost.featured_image_alt,
      featured_image_caption: nextPost.featured_image_caption,
      author_name: nextPost.author_name,
      author_role: nextPost.author_role,
      reviewer_name: nextPost.reviewer_name,
      category: nextPost.category,
      tags_json: nextPost.tags,
      faqs_json: nextPost.faqs,
      key_takeaways_json: nextPost.key_takeaways,
      related_course_slug: nextPost.related_course_slug,
      related_course_title: nextPost.related_course_title,
      status: nextPost.status,
      published_at: nextPost.published_at,
      scheduled_for: nextPost.scheduled_for,
      word_count: nextPost.word_count,
      read_time_minutes: nextPost.read_time_minutes,
      read_time: nextPost.read_time,
      seo_title: nextPost.seo_title,
      meta_description: nextPost.meta_description,
      focus_keyword: nextPost.focus_keyword,
      secondary_keywords_json: nextPost.secondary_keywords,
      canonical_url: nextPost.canonical_url,
      og_image: nextPost.og_image,
      noindex: nextPost.noindex,
      seo_score: nextPost.seo_score,
      readability_score: nextPost.readability_score,
      seo_snapshot_json: nextPost.seo_snapshot || {},
      revision: nextPost.revision,
      updated_by: nextPost.updated_by,
      created_at: nextPost.created_at,
      updated_at: nextPost.updated_at,
    };

    if (existing) {
      let query = supabase.from("blog_posts").update(rowPayload).eq("id", existing.id);
      if (typeof input.expectedRevision === "number") {
        query = query.eq("revision", input.expectedRevision);
      }
      const { data, error } = await query.select("*").maybeSingle();
      if (error) throw new CmsServiceError(error.message, 500, "DB_ERROR");
      if (!data) throw new CmsServiceError("Stale edit detected.", 409, "STALE_REVISION");
    } else {
      const { error } = await supabase.from("blog_posts").insert(rowPayload);
      if (error) throw new CmsServiceError(error.message, 500, "DB_ERROR");
    }
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    if (existing) {
      const res = db
        .prepare(
          `UPDATE blog_posts SET
            slug = ?, title = ?, excerpt = ?, content_markdown = ?, featured_image_url = ?,
            featured_image_alt = ?, featured_image_caption = ?, author_name = ?, author_role = ?,
            reviewer_name = ?, category = ?, tags_json = ?, faqs_json = ?, key_takeaways_json = ?,
            related_course_slug = ?, related_course_title = ?, status = ?, published_at = ?,
            scheduled_for = ?, word_count = ?, read_time_minutes = ?, read_time = ?, seo_title = ?,
            meta_description = ?, focus_keyword = ?, secondary_keywords_json = ?, canonical_url = ?,
            og_image = ?, noindex = ?, seo_score = ?, readability_score = ?, seo_snapshot_json = ?,
            revision = ?, updated_by = ?, updated_at = ?
           WHERE id = ? AND revision = ?`,
        )
        .run(
          nextPost.slug,
          nextPost.title,
          nextPost.excerpt,
          nextPost.content_markdown,
          nextPost.featured_image_url,
          nextPost.featured_image_alt,
          nextPost.featured_image_caption,
          nextPost.author_name,
          nextPost.author_role,
          nextPost.reviewer_name,
          nextPost.category,
          JSON.stringify(nextPost.tags),
          JSON.stringify(nextPost.faqs),
          JSON.stringify(nextPost.key_takeaways),
          nextPost.related_course_slug,
          nextPost.related_course_title,
          nextPost.status,
          nextPost.published_at,
          nextPost.scheduled_for,
          nextPost.word_count,
          nextPost.read_time_minutes,
          nextPost.read_time,
          nextPost.seo_title,
          nextPost.meta_description,
          nextPost.focus_keyword,
          JSON.stringify(nextPost.secondary_keywords),
          nextPost.canonical_url,
          nextPost.og_image,
          nextPost.noindex ? 1 : 0,
          nextPost.seo_score,
          nextPost.readability_score,
          JSON.stringify(nextPost.seo_snapshot || {}),
          nextPost.revision,
          nextPost.updated_by,
          nextPost.updated_at,
          existing.id,
          existing.revision,
        );
      if (Number(res.changes || 0) === 0) {
        throw new CmsServiceError("Stale edit detected.", 409, "STALE_REVISION");
      }
    } else {
      db.prepare(
        `INSERT INTO blog_posts (
          id, slug, title, excerpt, content_markdown, featured_image_url,
          featured_image_alt, featured_image_caption, author_name, author_role,
          reviewer_name, category, tags_json, faqs_json, key_takeaways_json,
          related_course_slug, related_course_title, status, published_at,
          scheduled_for, word_count, read_time_minutes, read_time, seo_title,
          meta_description, focus_keyword, secondary_keywords_json, canonical_url,
          og_image, noindex, seo_score, readability_score, seo_snapshot_json,
          revision, updated_by, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )`,
      ).run(
        nextPost.id,
        nextPost.slug,
        nextPost.title,
        nextPost.excerpt,
        nextPost.content_markdown,
        nextPost.featured_image_url,
        nextPost.featured_image_alt,
        nextPost.featured_image_caption,
        nextPost.author_name,
        nextPost.author_role,
        nextPost.reviewer_name,
        nextPost.category,
        JSON.stringify(nextPost.tags),
        JSON.stringify(nextPost.faqs),
        JSON.stringify(nextPost.key_takeaways),
        nextPost.related_course_slug,
        nextPost.related_course_title,
        nextPost.status,
        nextPost.published_at,
        nextPost.scheduled_for,
        nextPost.word_count,
        nextPost.read_time_minutes,
        nextPost.read_time,
        nextPost.seo_title,
        nextPost.meta_description,
        nextPost.focus_keyword,
        JSON.stringify(nextPost.secondary_keywords),
        nextPost.canonical_url,
        nextPost.og_image,
        nextPost.noindex ? 1 : 0,
        nextPost.seo_score,
        nextPost.readability_score,
        JSON.stringify(nextPost.seo_snapshot || {}),
        nextPost.revision,
        nextPost.updated_by,
        nextPost.created_at,
        nextPost.updated_at,
      );
    }
  }

  if (actionMode !== "autosave" || !existing) {
    const summary =
      input.changeSummary ||
      (actionMode === "publish"
        ? "Published article"
        : actionMode === "schedule"
          ? `Scheduled for ${scheduledFor}`
          : existing
            ? "Saved draft"
            : "Created draft");
    await recordBlogRevision(nextPost, admin, summary);
  }

  // Private drafts (including their autosaves) cannot change any public page.
  if (existing?.status === "published" || nextPost.status !== "draft") {
    const relatedChanged = (existing?.status === "published" || nextPost.status === "published") &&
      (!existing || existing.status !== nextPost.status ||
      existing.slug !== nextPost.slug || existing.title !== nextPost.title ||
      existing.category !== nextPost.category || existing.excerpt !== nextPost.excerpt ||
      existing.published_at !== nextPost.published_at);
    invalidateBlogCaches(nextPost.slug, relatedChanged);
    if (existing && existing.slug !== nextPost.slug) {
      invalidateBlogCaches(existing.slug, false);
    }
  }
  await clearSeoAuditCache();

  return { post: nextPost, createdRedirect };
}

export async function listBlogRevisions(postId: string): Promise<BlogRevisionRecord[]> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase
      .from("blog_revisions")
      .select("*")
      .eq("post_id", postId)
      .order("revision_number", { ascending: false })
      .limit(30);
    return (data || []).map((r) => ({
      id: String(r.id),
      post_id: String(r.post_id),
      revision_number: Number(r.revision_number),
      title: String(r.title),
      slug: String(r.slug),
      status: r.status as BlogPostStatus,
      seo_score: Number(r.seo_score ?? 0),
      snapshot: safeParseJson(r.snapshot_json, {}),
      change_summary: String(r.change_summary || ""),
      author_id: r.author_id ? String(r.author_id) : null,
      author_name: String(r.author_name || "Admin"),
      created_at: String(r.created_at),
    }));
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const rows = db
    .prepare(
      "SELECT * FROM blog_revisions WHERE post_id = ? ORDER BY revision_number DESC LIMIT 30",
    )
    .all(postId) as Record<string, unknown>[];

  return rows.map((r) => ({
    id: String(r.id),
    post_id: String(r.post_id),
    revision_number: Number(r.revision_number),
    title: String(r.title),
    slug: String(r.slug),
    status: r.status as BlogPostStatus,
    seo_score: Number(r.seo_score ?? 0),
    snapshot: safeParseJson(r.snapshot_json, {}),
    change_summary: String(r.change_summary || ""),
    author_id: r.author_id ? String(r.author_id) : null,
    author_name: String(r.author_name || "Admin"),
    created_at: String(r.created_at),
  }));
}

export async function restoreBlogRevision(
  postId: string,
  revisionId: string,
  admin: SafeAdminUser,
): Promise<BlogPostRecord> {
  const revisions = await listBlogRevisions(postId);
  const target = revisions.find((r) => r.id === revisionId);
  if (!target) {
    throw new CmsServiceError("Revision not found.", 404, "NOT_FOUND");
  }
  const existing = await getBlogPostById(postId);
  if (!existing) {
    throw new CmsServiceError("Blog post not found.", 404, "NOT_FOUND");
  }

  const snap = target.snapshot;
  const { post } = await saveBlogPost(
    {
      id: existing.id,
      expectedRevision: existing.revision,
      title: String(snap.title || existing.title),
      slug: String(snap.slug || existing.slug),
      excerpt: String(snap.excerpt ?? existing.excerpt),
      content_markdown: String(snap.content_markdown ?? existing.content_markdown),
      featured_image_url: String(snap.featured_image_url ?? existing.featured_image_url),
      featured_image_alt: String(snap.featured_image_alt ?? existing.featured_image_alt),
      featured_image_caption: String(snap.featured_image_caption ?? existing.featured_image_caption),
      author_name: String(snap.author_name ?? existing.author_name),
      category: String(snap.category ?? existing.category),
      tags: Array.isArray(snap.tags) ? snap.tags : existing.tags,
      faqs: Array.isArray(snap.faqs) ? snap.faqs : existing.faqs,
      key_takeaways: Array.isArray(snap.key_takeaways)
        ? snap.key_takeaways
        : existing.key_takeaways,
      actionMode: "draft",
      seo_title: String(snap.seo_title ?? existing.seo_title),
      meta_description: String(snap.meta_description ?? existing.meta_description),
      focus_keyword: String(snap.focus_keyword ?? existing.focus_keyword),
      secondary_keywords: Array.isArray(snap.secondary_keywords)
        ? snap.secondary_keywords
        : existing.secondary_keywords,
      canonical_url: String(snap.canonical_url ?? existing.canonical_url),
      og_image: String(snap.og_image ?? existing.og_image),
      noindex: Boolean(snap.noindex),
      changeSummary: `Restored revision #${target.revision_number}`,
    },
    admin,
  );
  return post;
}

export async function deleteBlogPost(postId: string): Promise<void> {
  const existing = await getBlogPostById(postId);
  if (!existing) {
    throw new CmsServiceError("Blog post not found.", 404, "NOT_FOUND");
  }
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("blog_posts").delete().eq("id", postId);
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare("DELETE FROM blog_posts WHERE id = ?").run(postId);
  }
  invalidateBlogCaches(existing.slug);
  await clearSeoAuditCache();
}

function invalidateBlogCaches(slug: string, relatedChanged = true) {
  try {
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    // Other articles embed Related Guides, including the old title and URL.
    if (relatedChanged) revalidatePath("/blog/[slug]", "page");
    revalidatePath("/sitemap.xml");
    revalidateTag("blog-posts", "max");
  } catch {
    // No-op outside Next runtime
  }
}
