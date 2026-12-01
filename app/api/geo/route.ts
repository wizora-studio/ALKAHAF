import { NextRequest, NextResponse } from "next/server";
import { getCurrencyForCountry } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const country = (
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    request.headers.get("cloudfront-viewer-country") ||
    request.headers.get("x-country-code") ||
    ""
  )
    .trim()
    .toUpperCase();

  return NextResponse.json(
    {
      country: country || null,
      currency: country ? getCurrencyForCountry(country) : null,
    },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    },
  );
}
