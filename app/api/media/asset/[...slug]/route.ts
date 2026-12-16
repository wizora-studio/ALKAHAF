import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getLocalMediaRootDir } from "@/services/media.service";

const MIME_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await context.params;
  if (!slug || slug.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  for (const segment of slug) {
    if (!segment || segment.includes("..") || segment.includes("\\") || segment.startsWith(".")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const root = path.resolve(getLocalMediaRootDir());
  const fullPath = path.resolve(root, ...slug);
  if (!fullPath.startsWith(root + path.sep) && fullPath !== root) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

  try {
    const data = await fs.readFile(fullPath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
