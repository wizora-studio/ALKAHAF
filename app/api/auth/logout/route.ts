import { NextResponse } from "next/server";
import { isSupabasePublicAuthConfigured } from "@/lib/db/backend";
import { ADMIN_SESSION_COOKIE_NAME } from "@/lib/session";
import { createClient } from "@/utils/supabase/server";

export async function POST() {
  if (isSupabasePublicAuthConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if not signed in via Supabase.
    }
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.cookies.set(ADMIN_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
