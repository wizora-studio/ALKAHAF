import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getImageProfiles } from "@/services/media-profiles";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;
  const urls = await request.json().catch(() => null);
  if (!Array.isArray(urls) || urls.length > 60 ||
    !urls.every(s => typeof s === "string" && s.length <= 512)) {
    return NextResponse.json({ error: "Invalid image list." }, { status: 400 });
  }
  try {
    return NextResponse.json(await getImageProfiles(urls));
  } catch {
    return NextResponse.json({ error: "Cannot check image sizes." }, { status: 503 });
  }
}
