import crypto from "node:crypto";
import type {
  ExternalLinkStatusRecord,
  InternalLinkSuggestion,
  SafeAdminUser,
  SeoRedirectRecord,
  TechnicalSeoAuditReport,
} from "@/lib/cms-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { clearSeoAuditCache } from "@/lib/db/audit-cache";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { checkExternalUrlSafely } from "@/lib/link-checker";
import { extractMarkdownFeatures, normalizeRoutePath, sanitizeHref } from "@/lib/rich-text";
import {
  computeTechnicalSeoAudit,
  suggestInternalLinksForContent,
} from "@/lib/seo-audit";
import { listBlogPosts } from "@/services/blog.service";
import { CmsServiceError, listCmsPages } from "@/services/cms.service";

const AUDIT_CACHE_ID = "site_audit_default";
const AUDIT_CACHE_TTL_MS = 5 * 60 * 1000;

function normalizeRedirectRow(row: Record<string, unknown>): SeoRedirectRecord {
  return {
    id: String(row.id),
    source_path: String(row.source_path),
    destination_path: String(row.destination_path),
    status_code: (Number(row.status_code || 301) as 301 | 302 | 307 | 308),
    is_active: Boolean(row.is_active),
    reason: String(row.reason || ""),
    hit_count: Number(row.hit_count ?? 0),
    created_by: row.created_by ? String(row.created_by) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

export async function listRedirects(activeOnly = false): Promise<SeoRedirectRecord[]> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase
      .from("seo_redirects")
      .select("*")
      .order("updated_at", { ascending: false });
    if (activeOnly) query = query.eq("is_active", true);
    const { data } = await query;
    return (data || []).map((r) => normalizeRedirectRow(r as Record<string, unknown>));
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const rows = activeOnly
    ? (db
        .prepare("SELECT * FROM seo_redirects WHERE is_active = 1 ORDER BY updated_at DESC")
        .all() as Record<string, unknown>[])
    : (db
        .prepare("SELECT * FROM seo_redirects ORDER BY updated_at DESC")
        .all() as Record<string, unknown>[]);
  return rows.map(normalizeRedirectRow);
}

export async function lookupActiveRedirect(
  requestPath: string,
): Promise<SeoRedirectRecord | null> {
  try {
    const norm = normalizeRoutePath(requestPath);
    if (norm === "/" || norm.startsWith("/api/") || norm.startsWith("/noor-desk-9402")) {
      return null;
    }

    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const { data } = await supabase
        .from("seo_redirects")
        .select("*")
        .eq("source_path", norm)
        .eq("is_active", true)
        .maybeSingle();
      if (!data) return null;
      const rec = normalizeRedirectRow(data as Record<string, unknown>);
      await supabase
        .from("seo_redirects")
        .update({ hit_count: rec.hit_count + 1 })
        .eq("id", rec.id);
      return rec;
    }

    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    const row = db
      .prepare("SELECT * FROM seo_redirects WHERE source_path = ? AND is_active = 1")
      .get(norm) as Record<string, unknown> | undefined;
    if (!row) return null;
    const rec = normalizeRedirectRow(row);
    db.prepare("UPDATE seo_redirects SET hit_count = hit_count + 1 WHERE id = ?").run(rec.id);
    return rec;
  } catch {
    return null;
  }
}

export async function upsertRedirect(
  input: {
    id?: string;
    source_path: string;
    destination_path: string;
    status_code?: 301 | 302 | 307 | 308;
    is_active?: boolean;
    reason?: string;
  },
  admin: SafeAdminUser,
): Promise<SeoRedirectRecord> {
  const sourcePath = normalizeRoutePath(input.source_path);
  const destTrimmed = String(input.destination_path || "").trim();
  const destinationPath =
    destTrimmed.startsWith("http://") || destTrimmed.startsWith("https://")
      ? sanitizeHref(destTrimmed, "/")
      : normalizeRoutePath(destTrimmed);

  if (!sourcePath || sourcePath === "/") {
    throw new CmsServiceError("Source path cannot be empty or root '/'.", 400, "INVALID_REDIRECT");
  }
  if (sourcePath.startsWith("/noor-desk-9402") || sourcePath.startsWith("/api")) {
    throw new CmsServiceError("Cannot redirect reserved admin or API routes.", 400, "INVALID_REDIRECT");
  }
  if (sourcePath === destinationPath) {
    throw new CmsServiceError("Redirect loop: source and destination cannot be identical.", 400, "REDIRECT_LOOP");
  }

  const statusCode = input.status_code && [301, 302, 307, 308].includes(input.status_code)
    ? input.status_code
    : 301;
  const isActive = input.is_active ?? true;
  const reason = String(input.reason || "").replace(/<[^>]*>/g, "").trim().slice(0, 240);
  const now = new Date().toISOString();
  const id = input.id || `redir_${crypto.randomUUID().slice(0, 12)}`;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("seo_redirects")
      .upsert(
        {
          id,
          source_path: sourcePath,
          destination_path: destinationPath,
          status_code: statusCode,
          is_active: isActive,
          reason,
          created_by: admin.email,
          updated_at: now,
        },
        { onConflict: "source_path" },
      )
      .select("*")
      .single();
    if (error || !data) {
      throw new CmsServiceError(error?.message || "Failed saving redirect", 400, "DB_ERROR");
    }
    await clearSeoAuditCache();
    return normalizeRedirectRow(data as Record<string, unknown>);
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  if (input.id) {
    db.prepare(
      `UPDATE seo_redirects
       SET source_path = ?, destination_path = ?, status_code = ?, is_active = ?, reason = ?, updated_at = ?
       WHERE id = ?`,
    ).run(sourcePath, destinationPath, statusCode, isActive ? 1 : 0, reason, now, input.id);
  } else {
    db.prepare(
      `INSERT INTO seo_redirects (id, source_path, destination_path, status_code, is_active, reason, hit_count, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
       ON CONFLICT(source_path) DO UPDATE SET
         destination_path = excluded.destination_path,
         status_code = excluded.status_code,
         is_active = excluded.is_active,
         reason = excluded.reason,
         updated_at = excluded.updated_at`,
    ).run(id, sourcePath, destinationPath, statusCode, isActive ? 1 : 0, reason, admin.email, now, now);
  }
  const row = db
    .prepare("SELECT * FROM seo_redirects WHERE source_path = ?")
    .get(sourcePath) as Record<string, unknown>;
  await clearSeoAuditCache();
  return normalizeRedirectRow(row);
}

export async function deleteRedirect(id: string): Promise<void> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("seo_redirects").delete().eq("id", id);
    await clearSeoAuditCache();
    return;
  }
  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  db.prepare("DELETE FROM seo_redirects WHERE id = ?").run(id);
  await clearSeoAuditCache();
}

export async function listExternalLinkStatuses(): Promise<ExternalLinkStatusRecord[]> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase
      .from("seo_link_checks")
      .select("*")
      .order("updated_at", { ascending: false });
    return (data || []).map((r) => ({
      id: String(r.id),
      url: String(r.url),
      status: r.status as ExternalLinkStatusRecord["status"],
      http_status: r.http_status !== null ? Number(r.http_status) : null,
      final_url: r.final_url ? String(r.final_url) : null,
      error_message: r.error_message ? String(r.error_message) : null,
      checked_at: r.checked_at ? String(r.checked_at) : null,
    }));
  }

  const db = getSqliteDb();
  ensureCmsSqliteSchema(db);
  const rows = db
    .prepare("SELECT * FROM seo_link_checks ORDER BY updated_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    url: String(r.url),
    status: r.status as ExternalLinkStatusRecord["status"],
    http_status: r.http_status !== null && r.http_status !== undefined ? Number(r.http_status) : null,
    final_url: r.final_url ? String(r.final_url) : null,
    error_message: r.error_message ? String(r.error_message) : null,
    checked_at: r.checked_at ? String(r.checked_at) : null,
  }));
}

export async function runBoundedExternalLinkChecks(
  urlsToCheck?: string[],
): Promise<ExternalLinkStatusRecord[]> {
  const posts = await listBlogPosts();
  const discovered = new Set<string>(urlsToCheck || []);
  if (!urlsToCheck || urlsToCheck.length === 0) {
    for (const post of posts) {
      const features = extractMarkdownFeatures(post.content_markdown);
      for (const link of features.externalLinks) {
        discovered.add(link.href);
      }
    }
  }

  const targets = Array.from(discovered).slice(0, 30);
  const now = new Date().toISOString();
  const concurrency = 4;
  const results: ExternalLinkStatusRecord[] = [];

  for (let i = 0; i < targets.length; i += concurrency) {
    const batch = targets.slice(i, i + concurrency);
    const checkedBatch = await Promise.all(
      batch.map(async (url) => {
        const res = await checkExternalUrlSafely(url);
        return {
          id: `ext_${crypto.createHash("sha1").update(url).digest("hex").slice(0, 14)}`,
          ...res,
        };
      }),
    );

    for (const item of checkedBatch) {
      results.push(item);
      if (getDbBackendMode() === "supabase") {
        const supabase = await getSupabaseAdmin();
        await supabase.from("seo_link_checks").upsert(
          {
            id: item.id,
            url: item.url,
            status: item.status,
            http_status: item.http_status,
            final_url: item.final_url,
            error_message: item.error_message,
            checked_at: item.checked_at,
            created_at: now,
            updated_at: now,
          },
          { onConflict: "url" },
        );
      } else {
        const db = getSqliteDb();
        ensureCmsSqliteSchema(db);
        db.prepare(
          `INSERT INTO seo_link_checks (id, url, status, http_status, final_url, error_message, checked_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(url) DO UPDATE SET
             status = excluded.status,
             http_status = excluded.http_status,
             final_url = excluded.final_url,
             error_message = excluded.error_message,
             checked_at = excluded.checked_at,
             updated_at = excluded.updated_at`,
        ).run(
          item.id,
          item.url,
          item.status,
          item.http_status,
          item.final_url,
          item.error_message,
          item.checked_at,
          now,
          now,
        );
      }
    }
  }

  return results;
}

export async function getDynamicSitemapPaths(): Promise<string[]> {
  const [pages, posts] = await Promise.all([
    listCmsPages({ publishedOnly: true }),
    listBlogPosts({ publishedOnly: true }),
  ]);

  const urls = new Set<string>();
  for (const p of pages) {
    if (!p.seo.noindex) {
      urls.add(normalizeRoutePath(p.route_path));
    }
  }
  for (const b of posts) {
    if (!b.noindex) {
      urls.add(normalizeRoutePath(`/blog/${b.slug}`));
    }
  }
  return Array.from(urls);
}

export async function getTechnicalSeoAudit(
  forceRefresh = false,
): Promise<TechnicalSeoAuditReport> {
  if (!forceRefresh) {
    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const { data } = await supabase
        .from("seo_audit_cache")
        .select("*")
        .eq("id", AUDIT_CACHE_ID)
        .maybeSingle();
      if (data && Date.now() - Date.parse(String(data.updated_at)) < AUDIT_CACHE_TTL_MS) {
        const parsed =
          typeof data.summary_json === "string"
            ? JSON.parse(data.summary_json)
            : data.summary_json;
        return { ...(parsed as TechnicalSeoAuditReport), cached: true };
      }
    } else {
      const db = getSqliteDb();
      ensureCmsSqliteSchema(db);
      const row = db
        .prepare("SELECT * FROM seo_audit_cache WHERE id = ?")
        .get(AUDIT_CACHE_ID) as { summary_json: string; updated_at: string } | undefined;
      if (row && Date.now() - Date.parse(row.updated_at) < AUDIT_CACHE_TTL_MS) {
        const parsed = JSON.parse(row.summary_json) as TechnicalSeoAuditReport;
        return { ...parsed, cached: true };
      }
    }
  }

  const [pages, posts, redirects, externalLinks, sitemapUrls] = await Promise.all([
    listCmsPages(),
    listBlogPosts(),
    listRedirects(),
    listExternalLinkStatuses(),
    getDynamicSitemapPaths(),
  ]);

  // Register any new external links as pending so admin sees exact pending/checked status
  const existingUrlSet = new Set(externalLinks.map((e) => e.url));
  const pendingToInsert: ExternalLinkStatusRecord[] = [];
  for (const post of posts) {
    for (const ext of extractMarkdownFeatures(post.content_markdown).externalLinks) {
      if (!existingUrlSet.has(ext.href)) {
        existingUrlSet.add(ext.href);
        pendingToInsert.push({
          id: `ext_${crypto.createHash("sha1").update(ext.href).digest("hex").slice(0, 14)}`,
          url: ext.href,
          status: "pending",
          http_status: null,
          final_url: null,
          error_message: null,
          checked_at: null,
        });
      }
    }
  }

  const allExternal = [...externalLinks, ...pendingToInsert];
  const report = computeTechnicalSeoAudit({
    pages,
    posts,
    redirects,
    externalLinks: allExternal,
    sitemapUrls,
    cached: false,
  });

  const now = new Date().toISOString();
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("seo_audit_cache").upsert(
      { id: AUDIT_CACHE_ID, summary_json: report, updated_at: now },
      { onConflict: "id" },
    );
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare(
      `INSERT INTO seo_audit_cache (id, summary_json, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET summary_json = excluded.summary_json, updated_at = excluded.updated_at`,
    ).run(AUDIT_CACHE_ID, JSON.stringify(report), now);
  }

  return report;
}

export async function getSuggestionsForBlogDraft(params: {
  slug?: string;
  title: string;
  focusKeyword?: string;
  contentMarkdown: string;
}): Promise<InternalLinkSuggestion[]> {
  const [pages, posts] = await Promise.all([
    listCmsPages({ publishedOnly: true }),
    listBlogPosts({ publishedOnly: true }),
  ]);
  return suggestInternalLinksForContent({
    currentSlug: params.slug,
    currentPath: params.slug ? `/blog/${params.slug}` : undefined,
    title: params.title,
    focusKeyword: params.focusKeyword,
    contentMarkdown: params.contentMarkdown,
    pages,
    posts,
  });
}
