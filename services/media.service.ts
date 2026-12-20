import crypto from "node:crypto";
import fs from "node:fs/promises";
import sharp from "sharp";
import { revalidatePath } from "next/cache";
import path from "node:path";
import type {
  MediaAssetRecord,
  MediaUsageRef,
  MediaVariant,
  SafeAdminUser,
} from "@/lib/cms-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { ensureCmsSqliteSchema } from "@/lib/db/cms-schema";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { slugify } from "@/lib/rich-text";
import { listBlogPosts } from "@/services/blog.service";
import { CmsServiceError, listCmsPages } from "@/services/cms.service";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const SUPABASE_BUCKET = "cms-media";
const RESPONSIVE_WIDTHS = [
  { key: "sm", width: 480 },
  { key: "md", width: 800 },
  { key: "lg", width: 1200 },
] as const;

export function getLocalMediaRootDir(): string {
  return (
    process.env.CMS_UPLOADS_DIR?.trim() ||
    path.join(process.cwd(), "data", "cms-uploads")
  );
}

export function detectImageMimeFromMagicBytes(buf: Buffer): string | null {
  if (!buf || buf.length < 12) return null;
  // PNG
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // WEBP (RIFF....WEBP)
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  // GIF
  const head6 = buf.subarray(0, 6).toString("ascii");
  if (head6 === "GIF87a" || head6 === "GIF89a") {
    return "image/gif";
  }
  // AVIF / ISO BMFF ftyp
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buf.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis" || brand === "mif1") {
      return "image/avif";
    }
  }
  return null;
}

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

function normalizeMediaRow(row: Record<string, unknown>): MediaAssetRecord {
  return {
    id: String(row.id),
    filename: String(row.filename),
    original_filename: String(row.original_filename),
    storage_backend: (String(row.storage_backend || "local") as "local" | "supabase"),
    storage_path: String(row.storage_path),
    public_url: String(row.public_url),
    mime_type: String(row.mime_type),
    size_bytes: Number(row.size_bytes ?? 0),
    width: Number(row.width ?? 0),
    height: Number(row.height ?? 0),
    alt_text: String(row.alt_text || ""),
    caption: String(row.caption || ""),
    variants: safeParseJson<Record<string, MediaVariant>>(row.variants_json, {}),
    created_by: row.created_by ? String(row.created_by) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

async function storeFileBytes(
  storagePath: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(storagePath, buffer, {
        contentType,
        upsert: true,
        cacheControl: "31536000",
      });
    if (error) {
      throw new CmsServiceError(
        `Supabase Storage upload failed: ${error.message}`,
        500,
        "STORAGE_UPLOAD_FAILED",
      );
    }
    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(storagePath);
    return data.publicUrl;
  }

  const root = path.resolve(getLocalMediaRootDir());
  const fullPath = path.resolve(root, storagePath);
  if (!fullPath.startsWith(root)) {
    throw new CmsServiceError("Invalid storage path.", 400, "INVALID_PATH");
  }
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);
  return `/api/media/asset/${storagePath.replace(/\\/g, "/")}`;
}

async function removeFileBytes(
  storageBackend: "local" | "supabase",
  paths: string[],
): Promise<void> {
  const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
  if (uniquePaths.length === 0) return;

  if (storageBackend === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.storage.from(SUPABASE_BUCKET).remove(uniquePaths);
    return;
  }

  const root = path.resolve(getLocalMediaRootDir());
  for (const rel of uniquePaths) {
    const full = path.resolve(root, rel);
    if (!full.startsWith(root)) continue;
    await fs.unlink(full).catch(() => undefined);
  }
}

async function buildOptimizedAssetPayload(
  rawBuffer: Buffer,
  originalFilename: string,
  baseKey: string,
) {
  const detectedMime = detectImageMimeFromMagicBytes(rawBuffer);
  if (!detectedMime) {
    throw new CmsServiceError(
      "Unsupported or invalid image file. Upload valid PNG, JPEG, WebP, GIF, or AVIF files only.",
      400,
      "INVALID_IMAGE",
    );
  }
  if (rawBuffer.length > MAX_UPLOAD_BYTES) {
    throw new CmsServiceError(
      "Image exceeds 10 MB maximum upload size.",
      400,
      "FILE_TOO_LARGE",
    );
  }

  const decode = () => sharp(rawBuffer, { limitInputPixels: 32_000_000, animated: true });
  const meta = await decode().metadata().catch(() => null);
  if (!meta?.width || !meta.height || (meta.pages || 1) > 100) {
    throw new CmsServiceError("Cannot read this image. Use a valid image up to 32 megapixels.", 422, "INVALID_IMAGE");
  }

  // Encode each size from the upload, never from another WebP. Preserve
  // transparency and use lossless encoding for small graphics and logos.
  const encode = async (maxWidth: number) => {
    const pipeline = decode().rotate().resize({
      width: maxWidth, withoutEnlargement: true, kernel: "lanczos3",
    });
    const graphic = !!meta.isPalette || Math.max(meta.width, meta.height) <= 512;
    const result = await pipeline.webp({
      lossless: graphic, quality: 90, alphaQuality: 100, smartSubsample: true, effort: 4,
      loop: meta.loop, delay: meta.delay,
    }).toBuffer({ resolveWithObject: true }).catch(() => null);
    if (!result) throw new CmsServiceError(
      "Image processing failed. Try exporting a fresh PNG, JPEG or WebP.", 422, "IMAGE_PROCESSING_FAILED",
    );
    const { width, height, pageHeight } = result.info;
    if (result.data.length > (width <= 800 ? 600 : 1600) * 1024) {
      throw new CmsServiceError(
        "This image is still too large at high quality. Crop unused space or upload a simpler version.", 422, "HEAVY_IMAGE",
      );
    }
    return { data: result.data, width, height: pageHeight || height };
  };

  const { data: primaryBuffer, width, height } = await encode(1600);
  const primaryExt = "webp";
  const primaryMime = "image/webp";
  const variants: Record<string, MediaVariant> = {};
  const smaller = [];
  for (const preset of RESPONSIVE_WIDTHS) {
    if (preset.width < width) smaller.push({ key: preset.key, ...await encode(preset.width) });
  }
  // Never publish an original or partially encoded file on conversion failure.
  for (const image of smaller) {
    const storage_path = `${baseKey}-${image.width}w.webp`;
    const url = await storeFileBytes(storage_path, image.data, primaryMime);
    variants[image.key] = {
      url, storage_path, width: image.width, height: image.height, size_bytes: image.data.length,
    };
  }

  const primaryStoragePath = `${baseKey}.${primaryExt}`;
  const publicUrl = await storeFileBytes(primaryStoragePath, primaryBuffer, primaryMime);
  const safeBaseName = `${slugify(path.parse(originalFilename).name) || "image"}.${primaryExt}`;

  return {
    filename: safeBaseName,
    storagePath: primaryStoragePath,
    publicUrl,
    mimeType: primaryMime,
    sizeBytes: primaryBuffer.length,
    width,
    height,
    variants,
  };
}

export async function getMediaUsageReferences(): Promise<Map<string, MediaUsageRef[]>> {
  const [pages, posts] = await Promise.all([listCmsPages({ includeGlobal: true }), listBlogPosts()]);
  const usages = new Map<string, MediaUsageRef[]>();

  const addRef = (rawUrl: string | undefined, ref: MediaUsageRef) => {
    const clean = String(rawUrl || "").trim();
    if (!clean) return;
    const list = usages.get(clean) || [];
    list.push(ref);
    usages.set(clean, list);
  };

  for (const page of pages) {
    for (const [field, value] of Object.entries(page.sections)) {
      if (typeof value === "string" && (value.startsWith("/") || value.startsWith("https://"))) {
        addRef(value, { type: "page", id: page.id, title: page.title, path: page.route_path, field });
      }
    }
    addRef(page.hero_image_url, {
      type: "page",
      id: page.id,
      title: page.title,
      path: page.route_path,
      field: "hero_image_url",
    });
    addRef(page.seo.ogImage, {
      type: "page",
      id: page.id,
      title: page.title,
      path: page.route_path,
      field: "seo.ogImage",
    });
  }

  for (const post of posts) {
    addRef(post.featured_image_url, {
      type: "blog",
      id: post.id,
      title: post.title,
      path: `/blog/${post.slug}`,
      field: "featured_image_url",
    });
    addRef(post.og_image, {
      type: "blog",
      id: post.id,
      title: post.title,
      path: `/blog/${post.slug}`,
      field: "og_image",
    });
    const inlineMatches = post.content_markdown.matchAll(/!\[[^\]]*\]\(([^)\s"]+)/g);
    for (const m of inlineMatches) {
      addRef(m[1], {
        type: "blog",
        id: post.id,
        title: post.title,
        path: `/blog/${post.slug}`,
        field: "content_markdown",
      });
    }
  }

  return usages;
}

function attachUsage(asset: MediaAssetRecord, usageMap: Map<string, MediaUsageRef[]>): MediaAssetRecord {
  const matched = new Map<string, MediaUsageRef>();
  const urlsToCheck = [
    asset.public_url,
    ...Object.values(asset.variants || {}).map((v) => v.url),
  ];
  for (const u of urlsToCheck) {
    for (const ref of usageMap.get(u) || []) {
      matched.set(`${ref.type}:${ref.id}:${ref.field}`, ref);
    }
  }
  const usedIn = Array.from(matched.values());
  return {
    ...asset,
    used_in: usedIn,
    usage_count: usedIn.length,
  };
}

export async function listMediaAssets(filters?: {
  search?: string;
  usageFilter?: "all" | "in_use" | "unused";
}): Promise<MediaAssetRecord[]> {
  let rows: Record<string, unknown>[];
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false });
    rows = (data || []) as Record<string, unknown>[];
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    rows = db
      .prepare("SELECT * FROM media_assets ORDER BY created_at DESC")
      .all() as Record<string, unknown>[];
  }

  const usageMap = await getMediaUsageReferences();
  let items = rows.map(normalizeMediaRow).map((item) => attachUsage(item, usageMap));

  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    items = items.filter(
      (i) =>
        i.filename.toLowerCase().includes(q) ||
        i.original_filename.toLowerCase().includes(q) ||
        i.alt_text.toLowerCase().includes(q) ||
        i.caption.toLowerCase().includes(q),
    );
  }
  if (filters?.usageFilter === "in_use") {
    items = items.filter((i) => (i.usage_count ?? 0) > 0);
  } else if (filters?.usageFilter === "unused") {
    items = items.filter((i) => (i.usage_count ?? 0) === 0);
  }

  return items;
}

export async function getMediaAssetById(id: string): Promise<MediaAssetRecord | null> {
  let row: Record<string, unknown> | undefined;
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase.from("media_assets").select("*").eq("id", id).maybeSingle();
    row = data ? (data as Record<string, unknown>) : undefined;
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    row = db.prepare("SELECT * FROM media_assets WHERE id = ?").get(id) as
      | Record<string, unknown>
      | undefined;
  }
  if (!row) return null;
  const usageMap = await getMediaUsageReferences();
  return attachUsage(normalizeMediaRow(row), usageMap);
}

export async function uploadMediaAsset(params: {
  buffer: Buffer;
  originalFilename: string;
  altText?: string;
  caption?: string;
  admin: SafeAdminUser;
}): Promise<MediaAssetRecord> {
  const id = `media_${crypto.randomUUID().slice(0, 12)}`;
  const now = new Date().toISOString();
  const datePrefix = now.slice(0, 7);
  const slugBase = slugify(path.parse(params.originalFilename).name) || "upload";
  const baseKey = `${datePrefix}/${slugBase.slice(0, 90)}-${id.slice(6)}`;

  const built = await buildOptimizedAssetPayload(
    params.buffer,
    params.originalFilename,
    baseKey,
  );
  const storageBackend = getDbBackendMode() === "supabase" ? "supabase" : "local";
  const altText = String(params.altText || "").replace(/<[^>]*>/g, "").trim().slice(0, 240);
  const caption = String(params.caption || "").replace(/<[^>]*>/g, "").trim().slice(0, 280);

  if (storageBackend === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.from("media_assets").insert({
      id,
      filename: built.filename,
      original_filename: params.originalFilename.slice(0, 180),
      storage_backend: storageBackend,
      storage_path: built.storagePath,
      public_url: built.publicUrl,
      mime_type: built.mimeType,
      size_bytes: built.sizeBytes,
      width: built.width,
      height: built.height,
      alt_text: altText,
      caption,
      variants_json: built.variants,
      created_by: params.admin.email,
      created_at: now,
      updated_at: now,
    });
    if (error) throw new CmsServiceError(error.message, 500, "DB_ERROR");
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare(
      `INSERT INTO media_assets (
        id, filename, original_filename, storage_backend, storage_path, public_url,
        mime_type, size_bytes, width, height, alt_text, caption, variants_json,
        created_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      id,
      built.filename,
      params.originalFilename.slice(0, 180),
      storageBackend,
      built.storagePath,
      built.publicUrl,
      built.mimeType,
      built.sizeBytes,
      built.width,
      built.height,
      altText,
      caption,
      JSON.stringify(built.variants),
      params.admin.email,
      now,
      now,
    );
  }

  return {
    id,
    filename: built.filename,
    original_filename: params.originalFilename.slice(0, 180),
    storage_backend: storageBackend,
    storage_path: built.storagePath,
    public_url: built.publicUrl,
    mime_type: built.mimeType,
    size_bytes: built.sizeBytes,
    width: built.width,
    height: built.height,
    alt_text: altText,
    caption,
    variants: built.variants,
    created_by: params.admin.email,
    created_at: now,
    updated_at: now,
    usage_count: 0,
    used_in: [],
  };
}

export async function updateMediaMetadata(
  id: string,
  updates: { alt_text?: string; caption?: string },
): Promise<MediaAssetRecord> {
  const current = await getMediaAssetById(id);
  if (!current) throw new CmsServiceError("Media asset not found.", 404, "NOT_FOUND");
  const now = new Date().toISOString();
  const altText =
    updates.alt_text !== undefined
      ? updates.alt_text.replace(/<[^>]*>/g, "").trim().slice(0, 240)
      : current.alt_text;
  const caption =
    updates.caption !== undefined
      ? updates.caption.replace(/<[^>]*>/g, "").trim().slice(0, 280)
      : current.caption;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase
      .from("media_assets")
      .update({ alt_text: altText, caption, updated_at: now })
      .eq("id", id);
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare(
      "UPDATE media_assets SET alt_text = ?, caption = ?, updated_at = ? WHERE id = ?",
    ).run(altText, caption, now, id);
  }

  const updated = await getMediaAssetById(id);
  if (!updated) throw new CmsServiceError("Media reload failed.", 500, "DB_ERROR");
  return updated;
}

export async function replaceMediaAssetFile(params: {
  id: string;
  buffer: Buffer;
  originalFilename: string;
  altText?: string;
}): Promise<MediaAssetRecord> {
  const current = await getMediaAssetById(params.id);
  if (!current) throw new CmsServiceError("Media asset not found.", 404, "NOT_FOUND");

  const parsedCurrent = path.posix.parse(current.storage_path);
  const baseKey = path.posix.join(parsedCurrent.dir || "replaced", parsedCurrent.name);
  const built = await buildOptimizedAssetPayload(
    params.buffer,
    params.originalFilename,
    baseKey,
  );
  const now = new Date().toISOString();
  const nextAlt =
    params.altText !== undefined
      ? params.altText.replace(/<[^>]*>/g, "").trim().slice(0, 240)
      : current.alt_text;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase
      .from("media_assets")
      .update({
        filename: built.filename,
        original_filename: params.originalFilename.slice(0, 180),
        storage_path: built.storagePath,
        public_url: built.publicUrl,
        mime_type: built.mimeType,
        size_bytes: built.sizeBytes,
        width: built.width,
        height: built.height,
        alt_text: nextAlt,
        variants_json: built.variants,
        updated_at: now,
      })
      .eq("id", current.id);
    if (error) throw new CmsServiceError(error.message, 500, "DB_ERROR");
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare(
      `UPDATE media_assets SET
        filename = ?, original_filename = ?, storage_path = ?, public_url = ?,
        mime_type = ?, size_bytes = ?, width = ?, height = ?, alt_text = ?,
        variants_json = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      built.filename,
      params.originalFilename.slice(0, 180),
      built.storagePath,
      built.publicUrl,
      built.mimeType,
      built.sizeBytes,
      built.width,
      built.height,
      nextAlt,
      JSON.stringify(built.variants),
      now,
      current.id,
    );
  }

  for (const route of new Set(current.used_in?.map(ref => ref.path))) {
    try {
      if (route === "/__global__") revalidatePath("/", "layout");
      else revalidatePath(route);
    } catch { /* Outside the Next request lifecycle, e.g. SQLite integration tests. */ }
  }
  const updated = await getMediaAssetById(current.id);
  if (!updated) throw new CmsServiceError("Failed reloading replaced asset", 500, "DB_ERROR");
  return updated;
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const current = await getMediaAssetById(id);
  if (!current) {
    throw new CmsServiceError("Media asset not found.", 404, "NOT_FOUND");
  }
  if ((current.usage_count ?? 0) > 0) {
    throw new CmsServiceError(
      `Cannot delete "${current.filename}": it is currently used by ${current.usage_count} page/post reference(s). Replace or remove those references first.`,
      409,
      "MEDIA_IN_USE",
      { usedIn: current.used_in },
    );
  }

  const pathsToDelete = [
    current.storage_path,
    ...Object.values(current.variants || {}).map((v) => v.storage_path),
  ];
  await removeFileBytes(current.storage_backend, pathsToDelete);

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("media_assets").delete().eq("id", id);
  } else {
    const db = getSqliteDb();
    ensureCmsSqliteSchema(db);
    db.prepare("DELETE FROM media_assets WHERE id = ?").run(id);
  }
}
