import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { promoteDueScheduledPosts } from "@/services/blog.service";

async function isAuthorizedCron(request: Request): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
    return true;
  }
  const auth = await requireAdminApi();
  return !auth.errorResponse;
}

export async function GET(request: Request) {
  if (!(await isAuthorizedCron(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const promotedSlugs = await promoteDueScheduledPosts();
    return NextResponse.json({
      ok: true,
      checkedAt: new Date().toISOString(),
      promotedCount: promotedSlugs.length,
      promotedSlugs,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron promotion failed." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  return GET(request);
}
