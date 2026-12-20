import { cache } from "react";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { imageProfile, isManagedPhoto, type ImageProfile } from "@/lib/media-performance";
import type { MediaVariant } from "@/lib/cms-types";

const columns = "public_url,width,height,size_bytes,variants_json,updated_at";
const readBatch = cache(async (key: string) => {
  const urls: string[] = JSON.parse(key);
  let rows: Record<string, unknown>[];
  if (getDbBackendMode() === "supabase") {
    const db = await getSupabaseAdmin();
    const {data, error} = await db.from("media_assets").select(columns).in("public_url", urls);
    if (error) throw error;
    rows = data;
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    rows = db.prepare(
      "SELECT " + columns + " FROM media_assets WHERE public_url IN (" + urls.map(() => "?").join(",") + ")"
    ).all(...urls);
  }
  return rows.map(row => {
    const variants: Record<string, MediaVariant> = typeof row.variants_json === "string"
      ? JSON.parse(row.variants_json) : (row.variants_json || {}) as Record<string, MediaVariant>;
    const url = String(row.public_url);
    return [url, imageProfile({
      public_url: url, variants, width: Number(row.width), height: Number(row.height),
      size_bytes: Number(row.size_bytes), updated_at: String(row.updated_at),
    })] as const;
  });
});

// Most pages use static Next images and do not need any extra database reads.
export async function getImageProfiles(sources: (string | undefined)[]): Promise<Record<string, ImageProfile>> {
  const urls = [...new Set(sources.filter((s): s is string => !!s && isManagedPhoto(s)))];
  const profiles: Record<string, ImageProfile> = {};
  for (let i = 0; i < urls.length; i += 15) {
    for (const [url, profile] of await readBatch(JSON.stringify(urls.slice(i, i + 15)))) {
      profiles[url] = profile;
    }
  }
  return profiles;
}
