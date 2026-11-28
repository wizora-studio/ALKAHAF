import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getDashboardOverview } from "@/services/leads.service";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const overview = await getDashboardOverview();
    return NextResponse.json(overview);
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json(
      { error: "Failed loading dashboard statistics." },
      { status: 500 },
    );
  }
}
