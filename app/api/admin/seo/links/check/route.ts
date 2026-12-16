import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getTechnicalSeoAudit,
  runBoundedExternalLinkChecks,
} from "@/services/seo.service";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => ({}))) as { urls?: string[] };
  try {
    const urls = Array.isArray(body.urls)
      ? body.urls.map(String).filter(Boolean).slice(0, 30)
      : undefined;
    const results = await runBoundedExternalLinkChecks(urls);
    const report = await getTechnicalSeoAudit(true);
    return NextResponse.json({ ok: true, results, report });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed checking external links." },
      { status: 500 },
    );
  }
}
