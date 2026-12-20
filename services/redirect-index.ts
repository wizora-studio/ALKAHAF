// One bounded source list per warm proxy instance instead of a DB lookup
// per URL. Never cache targets: redirects still validate status and count hits.
const maxSources = 256;
const ttl = 15_000;

async function readSources(signal: AbortSignal) {
  const { getSupabaseAdmin } = await import("@/lib/db/backend");
  const db = await getSupabaseAdmin();
  const { data, count, error } = await db.from("seo_redirects")
    .select("source_path", { count: "exact" })
    .eq("is_active", true)
    .limit(maxSources)
    .abortSignal(signal);
  if (error || !data) throw error ?? new Error("Redirect index unavailable");
  // If PostgREST truncated the response, fall back to direct lookups.
  return count === data.length ? new Set(data.map(row => String(row.source_path))) : null;
}

export function createRedirectIndex(load: typeof readSources, now = Date.now) {
  let snapshot: { sources: Set<string> | null; expires: number } | undefined;
  let pending: ReturnType<typeof readSources> | undefined;
  return async (path: string, signal: AbortSignal) => {
    if (!snapshot || snapshot.expires <= now()) {
      pending ??= load(signal).then(sources => {
        snapshot = { sources, expires: now() + ttl };
        return sources;
      }).finally(() => { pending = undefined; });
      const sources = await pending;
      return sources?.has(path) ?? true;
    }
    return snapshot.sources?.has(path) ?? true;
  };
}

const contains = createRedirectIndex(readSources);

export async function mayHaveRedirect(path: string, signal: AbortSignal) {
  if (process.env.NODE_ENV !== "production" || process.env.ALKAHAF_FORCE_SQLITE === "1" ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return true;
  try {
    return await contains(path.replace(/\/+$/, "") || "/", signal);
  } catch {
    // Don't persist an empty index after an error. Try the ordinary lookup
    // within the same deadline if the index could not be loaded.
    return true;
  }
}
