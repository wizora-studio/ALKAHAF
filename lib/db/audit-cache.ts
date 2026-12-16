import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";

export async function clearSeoAuditCache(): Promise<void> {
  try {
    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      await supabase.from("seo_audit_cache").delete().eq("id", "site_audit_default");
      return;
    }
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare("DELETE FROM seo_audit_cache WHERE id = 'site_audit_default'").run();
  } catch {
    // Best-effort cache invalidation
  }
}
