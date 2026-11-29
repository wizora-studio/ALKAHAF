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

export async function getSupabaseAdmin() {
  if (!isSupabaseServiceConfigured()) {
    throw new Error("Supabase service credentials are not configured.");
  }
  return await createAdminClient();
}
