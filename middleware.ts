import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_BASE_PATH, ADMIN_LOGIN_PATH, adminHref } from "@/lib/admin-routes";
import { updateSessionWithUser } from "@/utils/supabase/middleware";

// Avoid a second HTTP request on repeated public navigations. Always look up
// active redirects so their destination and hit counter stay current.
const redirectMisses = new Map<string, number>();
const redirectMissTtl = 15_000;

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
    const result = await updateSessionWithUser(request);
    return {
      isAuthenticated: Boolean(result.user),
      supabaseResponse: result.response,
    };
  }

  return { isAuthenticated: false, supabaseResponse: null };
}

export async function middleware(request: NextRequest) {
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
  const routeKey = request.nextUrl.origin + pathname;
  if (
    request.method === "GET" &&
    !pathname.startsWith("/api/") &&
    !pathname.startsWith("/_next/") &&
    pathname !== "/" &&
    (redirectMisses.get(routeKey) ?? 0) <= Date.now()
  ) {
    try {
      const lookupUrl = new URL(
        `/api/public/redirect?path=${encodeURIComponent(pathname)}`,
        request.url,
      );
      const res = await fetch(lookupUrl, {
        signal: AbortSignal.timeout(700),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          redirect?: { destination: string; statusCode?: number } | null;
        };
        if (data?.redirect?.destination) {
          const dest = data.redirect.destination;
          const destUrl =
            dest.startsWith("http://") || dest.startsWith("https://")
              ? new URL(dest)
              : new URL(dest, request.url);
          const code = data.redirect.statusCode || 301;
          return NextResponse.redirect(destUrl, code);
        }
        if (data.redirect === null && process.env.NODE_ENV === "production") {
          if (redirectMisses.size >= 256) redirectMisses.clear();
          redirectMisses.set(routeKey, Date.now() + redirectMissTtl);
        }
      }
    } catch {
      // Fail open so slow startup never breaks normal public browsing
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|site\\.webmanifest|robots\\.txt|sitemap\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|webmanifest)$).*)",
  ],
};
