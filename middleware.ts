import { type NextRequest, NextResponse } from "next/server";
import { updateSessionWithUser } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // ── Admin Routes ──────────────────────────────────────────────
  if (pathname.startsWith("/admin")) {
    const { ADMIN_SESSION_COOKIE_NAME, verifySessionToken } = await import(
      "@/lib/session"
    );
    const cookieToken = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    const localSession = await verifySessionToken(cookieToken);

    let supabaseUser = null;
    let supabaseResponse: NextResponse | null = null;

    if (!localSession) {
      const hasSupabaseCookie = request.cookies
        .getAll()
        .some((c) => c.name.startsWith("sb-"));

      if (hasSupabaseCookie) {
        const result = await updateSessionWithUser(request);
        supabaseUser = result.user;
        supabaseResponse = result.response;
      }
    }

    const isAuthenticated = Boolean(localSession || supabaseUser);

    // Already logged in → redirect away from login page to dashboard
    if (pathname === "/admin/login" && isAuthenticated) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    // Not logged in → redirect to login (except login page itself)
    if (pathname !== "/admin/login" && !isAuthenticated) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    if (supabaseResponse) {
      return supabaseResponse;
    }
    return NextResponse.next();
  }

  // ── Redirect legacy /fr and /en URLs to root clean URLs ───────
  if (
    pathname === "/fr" ||
    pathname === "/en" ||
    pathname.startsWith("/fr/") ||
    pathname.startsWith("/en/")
  ) {
    const cleanPath = pathname.replace(/^\/(?:fr|en)(\/|$)/, "/") || "/";
    const targetUrl = new URL(cleanPath, request.url);
    targetUrl.search = request.nextUrl.search;
    return NextResponse.redirect(targetUrl, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|site\\.webmanifest|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|webmanifest)$).*)",
  ],
};
