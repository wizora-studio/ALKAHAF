import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { CmsServiceError } from "@/services/cms.service";
import {
  deleteRedirect,
  listRedirects,
  upsertRedirect,
} from "@/services/seo.service";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const redirects = await listRedirects();
    return NextResponse.json({ redirects });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading redirects." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.source_path !== "string" || typeof body.destination_path !== "string") {
    return NextResponse.json(
      { error: "Both source_path and destination_path are required." },
      { status: 400 },
    );
  }

  try {
    const redirect = await upsertRedirect(
      {
        id: typeof body.id === "string" ? body.id : undefined,
        source_path: body.source_path,
        destination_path: body.destination_path,
        status_code:
          typeof body.status_code === "number"
            ? (body.status_code as 301 | 302 | 307 | 308)
            : 301,
        is_active: typeof body.is_active === "boolean" ? body.is_active : true,
        reason: typeof body.reason === "string" ? body.reason : "",
      },
      auth.admin,
    );
    return NextResponse.json({ ok: true, redirect });
  } catch (err) {
    if (err instanceof CmsServiceError) {
      return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed saving redirect." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Redirect id is required." }, { status: 400 });
  }

  try {
    await deleteRedirect(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed deleting redirect." },
      { status: 500 },
    );
  }
}
