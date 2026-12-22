import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import { ADMIN_BASE_PATH, ADMIN_LOGIN_PATH, adminHref } from "@/lib/admin-routes";
import { mayHaveRedirect } from "@/services/redirect-index";

async function checkIsAdminRequest(request: NextRequest): Promise<{
  isAuthenticated: boolean;
  supabaseResponse: NextResponse | null;
}> {
  const { ADMIN_SESSION_COOKIE_NAME, verifySessionToken } = await import(
    "@/lib/session"
  );
  const cookieToken = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const localSession = await verifySessionToken(cookieToken);

  if (localSession) {
    return { isAuthenticated: true, supabaseResponse: null };
  }

  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-"));

  if (hasSupabaseCookie) {
    const { updateSessionWithUser } = await import("@/utils/supabase/middleware");
    const result = await updateSessionWithUser(request);
    return {
      isAuthenticated: Boolean(result.user),
      supabaseResponse: result.response,
    };
  }

  return { isAuthenticated: false, supabaseResponse: null };
}

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const pathname = request.nextUrl.pathname;

  // ── Secret Admin Portal (/noor-desk-9402) ──────────────────────
  if (
    pathname === ADMIN_BASE_PATH ||
    pathname.startsWith(`${ADMIN_BASE_PATH}/`)
  ) {
    const { isAuthenticated, supabaseResponse } = await checkIsAdminRequest(request);
    const isLoginPage = pathname === ADMIN_LOGIN_PATH;

    // Already logged in → redirect away from login page to two-option entry hub
    if (isLoginPage && isAuthenticated) {
      return NextResponse.redirect(new URL(adminHref("/workspace"), request.url));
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

  // ── Dynamic CMS 301 Redirect Check for public GET pages ────────
  if (
    request.method === "GET" &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/_next/") &&
    pathname !== "/"
  ) {
    try {
      const signal = AbortSignal.timeout(700);
      const possible = await mayHaveRedirect(pathname, signal, work => event.waitUntil(work));
      if (!possible) return NextResponse.next();
      const { lookupActiveRedirect } = await import("@/services/redirect-lookup");
      const redirect = await lookupActiveRedirect(pathname, signal);
      if (redirect?.destination_path) {
        return NextResponse.redirect(new URL(redirect.destination_path, request.url), redirect.status_code);
      }
    } catch {
      // Fail open so slow startup never breaks normal public browsing
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // The home page and API routes never run CMS redirects or admin-page auth.
    "/((?!$|api/|_next/|favicon.ico|site\\.webmanifest|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|webmanifest|woff2?|ttf|otf|mp4|webm)$).*)",
  ],
};
