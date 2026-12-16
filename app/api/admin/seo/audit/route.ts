import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getTechnicalSeoAudit,
  runBoundedExternalLinkChecks,
} from "@/services/seo.service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const refresh = searchParams.get("refresh") === "1";

  try {
    const report = await getTechnicalSeoAudit(refresh);
    return NextResponse.json({ report });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed running SEO audit." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => ({}))) as { checkExternalLinks?: boolean };
  try {
    if (body.checkExternalLinks) {
      await runBoundedExternalLinkChecks();
    }
    const report = await getTechnicalSeoAudit(true);
    return NextResponse.json({ ok: true, report });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed refreshing SEO audit." },
      { status: 500 },
    );
  }
}
