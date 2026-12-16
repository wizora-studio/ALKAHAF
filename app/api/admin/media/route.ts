import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { CmsServiceError } from "@/services/cms.service";
import { listMediaAssets, uploadMediaAsset } from "@/services/media.service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const usageFilter = (searchParams.get("usage") || "all") as "all" | "in_use" | "unused";

  try {
    const assets = await listMediaAssets({ search, usageFilter });
    return NextResponse.json({ assets });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading media library." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }
    const altText = String(formData.get("altText") || "");
    const caption = String(formData.get("caption") || "");
    const buffer = Buffer.from(await file.arrayBuffer());

    const asset = await uploadMediaAsset({
      buffer,
      originalFilename: file.name || "image.png",
      altText,
      caption,
      admin: auth.admin,
    });

    return NextResponse.json({ ok: true, asset, url: asset.public_url }, { status: 201 });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status },
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed uploading image." },
      { status: 500 },
    );
  }
}
