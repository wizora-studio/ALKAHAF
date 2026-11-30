import { createAdminClient } from "@/utils/supabase/admin";

export type DbBackendMode = "supabase" | "sqlite";

export function isSupabaseServiceConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function isSupabasePublicAuthConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim(),
  );
}

export function getDbBackendMode(): DbBackendMode {
  if (process.env.ALKAHAF_FORCE_SQLITE === "1") {
    return "sqlite";
  }
  return isSupabaseServiceConfigured() ? "supabase" : "sqlite";
}

/**
 * Returns true when a real database (SQLite or Supabase) is available.
 * Returns false on Vercel without Supabase configured (env-only mode).
 */
export function getIsDbAvailable(): boolean {
  if (isSupabaseServiceConfigured()) return true;
  // On Vercel without a custom SQLITE_DB_PATH, the filesystem is read-only.
  if (
    !process.env.SQLITE_DB_PATH?.trim() &&
    (process.env.VERCEL === "1" || process.cwd().startsWith("/var/task"))
  ) {
    return false;
  }
  return true;
}

export async function getSupabaseAdmin() {
  if (!isSupabaseServiceConfigured()) {
    throw new Error("Supabase service credentials are not configured.");
  }
  return await createAdminClient();
}
