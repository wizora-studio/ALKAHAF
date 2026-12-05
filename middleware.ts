import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_BASE_PATH, ADMIN_LOGIN_PATH } from "@/lib/admin-routes";
import { updateSessionWithUser } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // ── Secret Admin Portal (/noor-desk-9402) ──────────────────────
  if (
    pathname === ADMIN_BASE_PATH ||
    pathname.startsWith(`${ADMIN_BASE_PATH}/`)
  ) {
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
    const isLoginPage = pathname === ADMIN_LOGIN_PATH;

    // Already logged in → redirect away from login page to secret dashboard
    if (isLoginPage && isAuthenticated) {
      return NextResponse.redirect(new URL(ADMIN_BASE_PATH, request.url));
    }

    // Not logged in → redirect to secret login page
    if (!isLoginPage && !isAuthenticated) {
      return NextResponse.redirect(new URL(ADMIN_LOGIN_PATH, request.url));
    }

    const response = supabaseResponse ?? NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  // ── Redirect legacy /fr and /en URLs to root clean URLs ────────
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
