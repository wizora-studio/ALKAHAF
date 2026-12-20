import type { SeoRedirectRecord } from "@/lib/cms-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { normalizeRoutePath } from "@/lib/rich-text";

export function normalizeRedirectRow(row: Record<string, unknown>): SeoRedirectRecord {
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

export async function lookupActiveRedirect(
  requestPath: string,
  signal?: AbortSignal,
): Promise<SeoRedirectRecord | null> {
  try {
    const norm = normalizeRoutePath(requestPath);
    if (norm === "/" || norm.startsWith("/api/") || norm.startsWith("/noor-desk-9402")) {
      return null;
    }

    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const query = supabase
        .from("seo_redirects")
        .select("*")
        .eq("source_path", norm)
        .eq("is_active", true);
      if (signal) query.abortSignal(signal);
      const { data } = await query.maybeSingle();
      if (!data) return null;
      const rec = normalizeRedirectRow(data as Record<string, unknown>);
      const update = supabase
        .from("seo_redirects")
        .update({ hit_count: rec.hit_count + 1 })
        .eq("id", rec.id);
      if (signal) update.abortSignal(signal);
      await update;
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
