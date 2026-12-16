import { adminHref } from "@/lib/admin-routes";
import type {
  BlogPostRecord,
  CmsPageRecord,
  ExternalLinkStatusRecord,
  InternalLinkSuggestion,
  SeoRedirectRecord,
  TechnicalSeoAuditReport,
  TechnicalSeoIssue,
} from "@/lib/cms-types";
import { COURSES_DATA } from "@/lib/courses-data";
import { extractMarkdownFeatures, normalizeRoutePath } from "@/lib/rich-text";

export function buildKnownPublicRoutes(
  pages: CmsPageRecord[],
  posts: BlogPostRecord[],
  redirects: SeoRedirectRecord[],
): Set<string> {
  const routes = new Set<string>([
    "/",
    "/about",
    "/programs",
    "/online-classes",
    "/online-hifz-classes",
    "/admissions",
    "/contact",
    "/pricing",
    "/schedule",
    "/enroll",
    "/free-trial",
    "/faq",
    "/teachers",
    "/courses",
    "/blog",
    "/privacy-policy",
    "/terms-conditions",
  ]);

  for (const c of COURSES_DATA) {
    routes.add(normalizeRoutePath(`/courses/${c.slug}`));
  }
  for (const page of pages) {
    if (page.is_published) {
      routes.add(normalizeRoutePath(page.route_path));
    }
  }
  for (const post of posts) {
    if (post.status === "published") {
      routes.add(normalizeRoutePath(`/blog/${post.slug}`));
    }
  }
  for (const r of redirects) {
    if (r.is_active) {
      routes.add(normalizeRoutePath(r.source_path));
    }
  }
  return routes;
}

export function suggestInternalLinksForContent(params: {
  currentSlug?: string;
  currentPath?: string;
  title: string;
  focusKeyword?: string;
  contentMarkdown: string;
  pages: CmsPageRecord[];
  posts: BlogPostRecord[];
  limit?: number;
}): InternalLinkSuggestion[] {
  const limit = params.limit ?? 8;
  const currentNorm = params.currentPath ? normalizeRoutePath(params.currentPath) : "";
  const features = extractMarkdownFeatures(params.contentMarkdown);
  const existingTargets = new Set(features.internalLinks.map((l) => l.normalizedPath));
  const queryTerms = new Set(
    `${params.title} ${params.focusKeyword || ""} ${features.plainText.slice(0, 600)}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4),
  );

  const candidates: InternalLinkSuggestion[] = [];

  for (const page of params.pages) {
    if (!page.is_published) continue;
    const norm = normalizeRoutePath(page.route_path);
    if (norm === currentNorm || norm === "/" || existingTargets.has(norm)) continue;
    const targetTerms = `${page.title} ${page.h1} ${page.seo.focusKeyword || ""} ${page.slug}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);
    let overlap = 0;
    for (const term of targetTerms) {
      if (queryTerms.has(term)) overlap += 1;
    }
    const baseBoost = ["/free-trial", "/courses", "/pricing", "/online-classes"].includes(norm)
      ? 2
      : 0;
    const relevanceScore = overlap * 10 + baseBoost;
    if (relevanceScore > 0) {
      candidates.push({
        targetType: "page",
        targetId: page.id,
        title: page.title,
        url: norm,
        anchorText: page.seo.focusKeyword || page.h1 || page.title,
        reason:
          overlap > 0
            ? `Matches ${overlap} key topic keyword(s) with this article.`
            : "Core conversion / curriculum landing page.",
        relevanceScore,
      });
    }
  }

  for (const post of params.posts) {
    if (post.status !== "published") continue;
    if (post.slug === params.currentSlug) continue;
    const norm = normalizeRoutePath(`/blog/${post.slug}`);
    if (existingTargets.has(norm)) continue;
    const targetTerms = `${post.title} ${post.focus_keyword} ${post.category} ${post.tags.join(" ")}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 4);
    let overlap = 0;
    for (const term of targetTerms) {
      if (queryTerms.has(term)) overlap += 1;
    }
    if (overlap > 0) {
      candidates.push({
        targetType: "blog",
        targetId: post.id,
        title: post.title,
        url: norm,
        anchorText: post.focus_keyword || post.title,
        reason: `Shares ${overlap} topical keyword(s) (${post.category}).`,
        relevanceScore: overlap * 12,
      });
    }
  }

  return candidates.sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, limit);
}

export function computeTechnicalSeoAudit(params: {
  pages: CmsPageRecord[];
  posts: BlogPostRecord[];
  redirects: SeoRedirectRecord[];
  externalLinks: ExternalLinkStatusRecord[];
  sitemapUrls: string[];
  cached?: boolean;
}): TechnicalSeoAuditReport {
  const { pages, posts, redirects, externalLinks, sitemapUrls, cached = false } = params;
  const issues: TechnicalSeoIssue[] = [];
  const knownRoutes = buildKnownPublicRoutes(pages, posts, redirects);
  const externalMap = new Map(externalLinks.map((e) => [e.url, e]));
  const sitemapSet = new Set(sitemapUrls.map((u) => normalizeRoutePath(u)));

  const inboundCounts = new Map<string, number>();
  // Navbar + Footer naturally link top navigation & footer links
  const navAndFooterSeeded = [
    "/",
    "/about",
    "/programs",
    "/online-classes",
    "/admissions",
    "/contact",
    "/free-trial",
    "/pricing",
    "/faq",
    "/teachers",
    "/courses",
    "/blog",
    "/schedule",
    "/privacy-policy",
    "/terms-conditions",
  ];
  for (const p of navAndFooterSeeded) {
    inboundCounts.set(p, 1);
  }
  for (const c of COURSES_DATA) {
    inboundCounts.set(`/courses/${c.slug}`, 1);
  }

  const titleCounts = new Map<string, string[]>();
  const descCounts = new Map<string, string[]>();

  // Inspect CMS Pages
  for (const page of pages) {
    const url = normalizeRoutePath(page.route_path);
    const editUrl = adminHref(`/builder?page=${encodeURIComponent(page.slug)}`);
    const seoTitle = (page.seo.seoTitle || "").trim();
    const metaDesc = (page.seo.metaDescription || "").trim();

    if (!seoTitle) {
      issues.push({
        id: `page-missing-title-${page.id}`,
        severity: "critical",
        code: "MISSING_META_TITLE",
        title: "Missing SEO title",
        description: `Page "${page.title}" has no SEO title configured.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    } else {
      const list = titleCounts.get(seoTitle.toLowerCase()) || [];
      list.push(url);
      titleCounts.set(seoTitle.toLowerCase(), list);
    }

    if (!metaDesc) {
      issues.push({
        id: `page-missing-desc-${page.id}`,
        severity: "critical",
        code: "MISSING_META_DESCRIPTION",
        title: "Missing meta description",
        description: `Page "${page.title}" is missing a meta description.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    } else {
      const list = descCounts.get(metaDesc.toLowerCase()) || [];
      list.push(url);
      descCounts.set(metaDesc.toLowerCase(), list);
    }

    if (!page.h1.trim()) {
      issues.push({
        id: `page-missing-h1-${page.id}`,
        severity: "critical",
        code: "MISSING_H1",
        title: "Missing primary H1",
        description: `Page "${page.title}" is missing its main H1 heading.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    }

    if (page.hero_image_url && (!page.hero_image_alt || page.hero_image_alt.trim().length < 5)) {
      issues.push({
        id: `page-missing-alt-${page.id}`,
        severity: "warning",
        code: "MISSING_IMAGE_ALT",
        title: "Missing hero image alt text",
        description: `Hero image on "${page.title}" needs descriptive alt text.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    }

    if (page.seo.noindex && page.is_published) {
      issues.push({
        id: `page-noindex-${page.id}`,
        severity: "warning",
        code: "PAGE_NOINDEX",
        title: "Page marked noindex",
        description: `Published page "${page.title}" is marked noindex and excluded from sitemap.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    } else if (page.is_published && !sitemapSet.has(url)) {
      issues.push({
        id: `page-sitemap-${page.id}`,
        severity: "warning",
        code: "NOT_IN_SITEMAP",
        title: "Published page missing from sitemap",
        description: `URL ${url} is published but not listed in dynamic sitemap.xml.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    }

    if (page.is_published && (!page.seo.schemaType || page.template_type === "course")) {
      // Informational structured data check for pages without explicit schema hint
      if (!page.seo.schemaType) {
        issues.push({
          id: `page-schema-${page.id}`,
          severity: "info",
          code: "SCHEMA_DEFAULTED",
          title: "Using default WebPage/Organization JSON-LD",
          description: `Page "${page.title}" can specify an explicit FAQ/Course schema if needed.`,
          affectedUrl: url,
          editUrl,
          sourceType: "page",
        });
      }
    }
  }

  // Inspect Blog Posts
  for (const post of posts) {
    const url = normalizeRoutePath(`/blog/${post.slug}`);
    const editUrl = adminHref(`/blogs/${post.id}`);
    const features = extractMarkdownFeatures(post.content_markdown);

    // Track outbound internal links for orphan detection + broken/repeated link audit
    const linkTargets = new Map<string, number>();
    for (const link of features.internalLinks) {
      linkTargets.set(link.normalizedPath, (linkTargets.get(link.normalizedPath) || 0) + 1);
      inboundCounts.set(
        link.normalizedPath,
        (inboundCounts.get(link.normalizedPath) || 0) + 1,
      );
      if (!knownRoutes.has(link.normalizedPath)) {
        issues.push({
          id: `blog-broken-int-${post.id}-${link.normalizedPath}`,
          severity: "critical",
          code: "BROKEN_INTERNAL_LINK",
          title: "Broken internal link",
          description: `Article "${post.title}" links to unknown route "${link.href}".`,
          affectedUrl: url,
          editUrl,
          sourceType: "blog",
        });
      }
    }
    for (const [targetPath, count] of linkTargets.entries()) {
      if (count > 2) {
        issues.push({
          id: `blog-rep-int-${post.id}-${targetPath}`,
          severity: "info",
          code: "REPEATED_INTERNAL_LINK",
          title: "Repeated identical internal link",
          description: `Article "${post.title}" links to "${targetPath}" ${count} times.`,
          affectedUrl: url,
          editUrl,
          sourceType: "blog",
        });
      }
    }

    // Track external link checks
    for (const ext of features.externalLinks) {
      const checked = externalMap.get(ext.href);
      if (checked && (checked.status === "broken" || checked.status === "blocked")) {
        issues.push({
          id: `blog-ext-broken-${post.id}-${ext.href}`,
          severity: "warning",
          code: checked.status === "blocked" ? "BLOCKED_EXTERNAL_LINK" : "BROKEN_EXTERNAL_LINK",
          title:
            checked.status === "blocked"
              ? "Blocked/unsafe external link target"
              : "Broken external link",
          description: `External URL "${ext.href}" on "${post.title}" returned ${checked.http_status || checked.error_message || checked.status}.`,
          affectedUrl: url,
          editUrl,
          sourceType: "blog",
        });
      }
    }

    if (post.status !== "published") continue;

    if (!post.seo_title.trim()) {
      issues.push({
        id: `blog-missing-title-${post.id}`,
        severity: "critical",
        code: "MISSING_META_TITLE",
        title: "Published article missing SEO title",
        description: `"${post.title}" has no SEO title.`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    } else {
      const list = titleCounts.get(post.seo_title.trim().toLowerCase()) || [];
      list.push(url);
      titleCounts.set(post.seo_title.trim().toLowerCase(), list);
    }

    if (!post.meta_description.trim()) {
      issues.push({
        id: `blog-missing-desc-${post.id}`,
        severity: "critical",
        code: "MISSING_META_DESCRIPTION",
        title: "Published article missing meta description",
        description: `"${post.title}" has no meta description.`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    } else {
      const list = descCounts.get(post.meta_description.trim().toLowerCase()) || [];
      list.push(url);
      descCounts.set(post.meta_description.trim().toLowerCase(), list);
    }

    if (features.h1OccurrencesInBody > 0 || !post.title.trim()) {
      issues.push({
        id: `blog-h1-${post.id}`,
        severity: "critical",
        code: features.h1OccurrencesInBody > 0 ? "MULTIPLE_H1" : "MISSING_H1",
        title:
          features.h1OccurrencesInBody > 0
            ? "Extra H1 inside article body"
            : "Missing H1 title",
        description:
          features.h1OccurrencesInBody > 0
            ? `Body of "${post.title}" contains '# H1' syntax alongside the template H1.`
            : "Article title (H1) is empty.",
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    }

    if (post.featured_image_url && (!post.featured_image_alt || post.featured_image_alt.trim().length < 5)) {
      issues.push({
        id: `blog-alt-${post.id}`,
        severity: "warning",
        code: "MISSING_IMAGE_ALT",
        title: "Missing featured image alt text",
        description: `Featured image on "${post.title}" lacks descriptive alt text.`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    }

    if (post.noindex) {
      issues.push({
        id: `blog-noindex-${post.id}`,
        severity: "warning",
        code: "POST_NOINDEX",
        title: "Published post set to noindex",
        description: `"${post.title}" is published but marked noindex.`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    } else if (!sitemapSet.has(url)) {
      issues.push({
        id: `blog-sitemap-${post.id}`,
        severity: "warning",
        code: "NOT_IN_SITEMAP",
        title: "Published post missing from sitemap",
        description: `URL ${url} is not present in sitemap.xml.`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    }

    if (post.canonical_url && !post.canonical_url.includes(post.slug)) {
      issues.push({
        id: `blog-canon-${post.id}`,
        severity: "info",
        code: "CUSTOM_CANONICAL",
        title: "Custom canonical URL set",
        description: `"${post.title}" points canonical to ${post.canonical_url}.`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    }
  }

  // Duplicate metadata checks
  for (const [title, urls] of titleCounts.entries()) {
    if (urls.length > 1) {
      issues.push({
        id: `dup-title-${title.slice(0, 24)}`,
        severity: "critical",
        code: "DUPLICATE_META_TITLE",
        title: "Duplicate SEO title",
        description: `SEO title "${title}" is shared by ${urls.length} URLs: ${urls.join(", ")}`,
        affectedUrl: urls[0] || "/",
        editUrl: adminHref("/seo"),
        sourceType: "system",
      });
    }
  }
  for (const [desc, urls] of descCounts.entries()) {
    if (urls.length > 1) {
      issues.push({
        id: `dup-desc-${desc.slice(0, 24)}`,
        severity: "warning",
        code: "DUPLICATE_META_DESCRIPTION",
        title: "Duplicate meta description",
        description: `Meta description is shared by ${urls.length} URLs: ${urls.join(", ")}`,
        affectedUrl: urls[0] || "/",
        editUrl: adminHref("/seo"),
        sourceType: "system",
      });
    }
  }

  // Orphan published URLs check
  const orphanUrls: Array<{ title: string; url: string; editUrl: string }> = [];
  for (const page of pages) {
    const url = normalizeRoutePath(page.route_path);
    if (page.is_published && (inboundCounts.get(url) || 0) === 0) {
      const editUrl = adminHref(`/builder?page=${encodeURIComponent(page.slug)}`);
      orphanUrls.push({ title: page.title, url, editUrl });
      issues.push({
        id: `orphan-page-${page.id}`,
        severity: "warning",
        code: "ORPHAN_PAGE",
        title: "Orphaned page",
        description: `Page "${page.title}" (${url}) has no internal links pointing to it.`,
        affectedUrl: url,
        editUrl,
        sourceType: "page",
      });
    }
  }
  for (const post of posts) {
    if (post.status !== "published") continue;
    const url = normalizeRoutePath(`/blog/${post.slug}`);
    // Blog index lists all published posts, so check if any peer post/page cross-links it too
    if ((inboundCounts.get(url) || 0) === 0 && posts.filter((p) => p.status === "published").length > 3) {
      // Note: blog index renders links to all posts, so flag as low-inbound orphan if zero editorial cross-links
      const editUrl = adminHref(`/blogs/${post.id}`);
      orphanUrls.push({ title: post.title, url, editUrl });
      issues.push({
        id: `orphan-blog-${post.id}`,
        severity: "info",
        code: "LOW_INTERNAL_INBOUND",
        title: "No editorial internal backlinks",
        description: `Article "${post.title}" has no contextual links from other articles yet (only listed on /blog).`,
        affectedUrl: url,
        editUrl,
        sourceType: "blog",
      });
    }
  }

  // Redirect chain / loop validation
  const activeRedirects = redirects.filter((r) => r.is_active);
  const redirectMap = new Map(activeRedirects.map((r) => [normalizeRoutePath(r.source_path), r]));
  for (const r of activeRedirects) {
    const src = normalizeRoutePath(r.source_path);
    const dest = normalizeRoutePath(r.destination_path);
    if (src === dest) {
      issues.push({
        id: `redirect-loop-${r.id}`,
        severity: "critical",
        code: "REDIRECT_LOOP",
        title: "301 Redirect self-loop",
        description: `Redirect ${src} points to itself.`,
        affectedUrl: src,
        editUrl: adminHref("/seo"),
        sourceType: "redirect",
      });
    } else if (redirectMap.has(dest)) {
      issues.push({
        id: `redirect-chain-${r.id}`,
        severity: "warning",
        code: "REDIRECT_CHAIN",
        title: "Redirect chain detected",
        description: `Redirect ${src} → ${dest} chains into another active redirect.`,
        affectedUrl: src,
        editUrl: adminHref("/seo"),
        sourceType: "redirect",
      });
    }
  }

  const criticalIssues = issues.filter((i) => i.severity === "critical").length;
  const warningIssues = issues.filter((i) => i.severity === "warning").length;
  const infoIssues = issues.filter((i) => i.severity === "info").length;

  const penalty = criticalIssues * 8 + warningIssues * 3 + infoIssues * 0.5;
  const healthScore = Math.max(0, Math.min(100, Math.round(100 - penalty)));

  return {
    healthScore,
    checkedAt: new Date().toISOString(),
    cached,
    stats: {
      totalPages: pages.length,
      totalBlogs: posts.length,
      publishedBlogs: posts.filter((p) => p.status === "published").length,
      draftBlogs: posts.filter((p) => p.status === "draft").length,
      scheduledBlogs: posts.filter((p) => p.status === "scheduled").length,
      activeRedirects: activeRedirects.length,
      orphanPages: orphanUrls.length,
      brokenLinks: issues.filter(
        (i) =>
          i.code === "BROKEN_INTERNAL_LINK" ||
          i.code === "BROKEN_EXTERNAL_LINK" ||
          i.code === "BLOCKED_EXTERNAL_LINK",
      ).length,
      pendingExternalLinks: externalLinks.filter((e) => e.status === "pending").length,
      sitemapCount: sitemapSet.size,
      criticalIssues,
      warningIssues,
      infoIssues,
    },
    issues,
    externalLinks,
    orphanUrls,
  };
}
