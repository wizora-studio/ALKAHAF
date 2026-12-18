import { NextResponse } from "next/server";
import { lookupActiveRedirect } from "@/services/redirect-lookup";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetPath = searchParams.get("path");
  if (!targetPath) {
    return NextResponse.json({ redirect: null });
  }

  const found = await lookupActiveRedirect(targetPath);
  if (!found) {
    return NextResponse.json({ redirect: null });
  }

  return NextResponse.json({
    redirect: {
      destination: found.destination_path,
      statusCode: found.status_code,
    },
  });
}
