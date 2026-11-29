import { NextResponse } from "next/server";
import { authenticateAdminCredentials } from "@/lib/admin-auth";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import {
  ADMIN_SESSION_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  createSessionToken,
} from "@/lib/session";

export async function POST(request: Request) {
  try {
    const ip = getClientIpFromHeaders(request.headers);
    const ipRate = checkRateLimit(`login:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${ipRate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipRate.retryAfterSeconds) },
        },
      );
    }

    const body = (await request.json().catch(() => null)) as {
      email?: string;
      password?: string;
    } | null;

    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    const emailRate = checkRateLimit(`login:email:${ip}:${email}`, 8, 15 * 60 * 1000);
    if (!emailRate.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed attempts for this account. Try again in ${emailRate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(emailRate.retryAfterSeconds) },
        },
      );
    }

    const result = await authenticateAdminCredentials(email, password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const response = NextResponse.json({ user: result.user }, { status: 200 });

    if (result.provider === "local") {
      const token = await createSessionToken({
        userId: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
      });

      response.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: ADMIN_SESSION_TTL_SECONDS,
      });
    }

    return response;
  } catch (err) {
    console.error("Admin login route error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to sign in right now. Check server configuration.",
      },
      { status: 500 },
    );
  }
}
