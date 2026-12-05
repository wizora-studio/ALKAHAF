import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const globalForSupabaseAdmin = globalThis as unknown as {
  __alkahafSupabaseAdmin?: SupabaseClient;
  __alkahafSupabaseAdminKey?: string;
};

export const createAdminClient = async (): Promise<SupabaseClient> => {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-key";
  const cacheKey = `${supabaseUrl}::${supabaseKey.slice(-12)}`;

  if (
    globalForSupabaseAdmin.__alkahafSupabaseAdmin &&
    globalForSupabaseAdmin.__alkahafSupabaseAdminKey === cacheKey
  ) {
    return globalForSupabaseAdmin.__alkahafSupabaseAdmin;
  }

  const client = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  globalForSupabaseAdmin.__alkahafSupabaseAdmin = client;
  globalForSupabaseAdmin.__alkahafSupabaseAdminKey = cacheKey;
  return client;
};
