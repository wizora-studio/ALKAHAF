import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { CmsServiceError } from "@/services/cms.service";
import {
  deleteMediaAsset,
  getMediaAssetById,
  replaceMediaAssetFile,
  updateMediaMetadata,
} from "@/services/media.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const asset = await getMediaAssetById(id);
  if (!asset) return NextResponse.json({ error: "Media not found." }, { status: 404 });
  return NextResponse.json({ asset });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Invalid payload." }, { status: 400 });

  try {
    const asset = await updateMediaMetadata(id, {
      alt_text: typeof body.alt_text === "string" ? body.alt_text : undefined,
      caption: typeof body.caption === "string" ? body.caption : undefined,
    });
    return NextResponse.json({ ok: true, asset });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed updating media metadata." }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Replacement image file is required." }, { status: 400 });
    }
    const altText = formData.get("altText");
    const buffer = Buffer.from(await file.arrayBuffer());
    const asset = await replaceMediaAssetFile({
      id,
      buffer,
      originalFilename: file.name || "replacement.png",
      altText: typeof altText === "string" ? altText : undefined,
    });
    return NextResponse.json({ ok: true, asset });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed replacing media file." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    await deleteMediaAsset(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json(
        { error: err.message, code: err.code, details: err.details },
        { status: err.status },
      );
    }
    return NextResponse.json({ error: "Failed deleting media asset." }, { status: 500 });
  }
}
