import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { AdminUserRecord, SafeAdminUser } from "@/lib/crm-types";
import {
  getDbBackendMode,
  getIsDbAvailable,
  getSupabaseAdmin,
  isSupabasePublicAuthConfigured,
} from "@/lib/db/backend";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { ADMIN_LOGIN_PATH } from "@/lib/admin-routes";
import { verifyPassword } from "@/lib/password";
import { ADMIN_SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";
import { createClient as createSupabaseServerClient } from "@/utils/supabase/server";

export function isAllowedSupabaseAdminEmail(email?: string | null): boolean {
  const normalized = email?.trim().toLowerCase();
  if (!normalized) return false;

  const allowlistRaw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!allowlistRaw) {
    return true;
  }

  const allowed = allowlistRaw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  return allowed.length === 0 ? true : allowed.includes(normalized);
}

export async function findAdminUserByEmail(
  email: string,
): Promise<AdminUserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("admin_users")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    if (error || !data) return null;
    return {
      ...data,
      is_active: Boolean(data.is_active),
    } as AdminUserRecord;
  }

  const db = getSqliteDb();
  const row = db
    .prepare("SELECT * FROM admin_users WHERE email = ?")
    .get<Record<string, unknown>>(normalized);
  if (!row) return null;
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    password_hash: String(row.password_hash),
    role: row.role === "super_admin" ? "super_admin" : "admin",
    is_active: Boolean(Number(row.is_active)),
    last_login_at: row.last_login_at ? String(row.last_login_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

const ADMIN_USER_CACHE_TTL_MS = 30_000;
const globalForAdminCache = globalThis as unknown as {
  __alkahafAdminUserCache?: Map<
    string,
    { expiresAt: number; user: AdminUserRecord }
  >;
};

export async function findActiveAdminUserById(
  userId: string,
): Promise<AdminUserRecord | null> {
  if (!userId) return null;

  const mode = getDbBackendMode();
  const dbScope =
    mode === "sqlite" ? process.env.SQLITE_DB_PATH?.trim() || "default" : "sb";
  const cacheKey = `${mode}:${dbScope}:${userId}`;
  const cacheMap =
    globalForAdminCache.__alkahafAdminUserCache ??
    (globalForAdminCache.__alkahafAdminUserCache = new Map());
  const cached = cacheMap.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.user;
  }

  if (mode === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("admin_users")
      .select("id, email, name, role, is_active, last_login_at, created_at, updated_at")
      .eq("id", userId)
      .eq("is_active", true)
      .maybeSingle();
    if (error || !data) return null;
    const record = {
      ...data,
      password_hash: "",
      is_active: Boolean(data.is_active),
    } as AdminUserRecord;
    cacheMap.set(cacheKey, {
      expiresAt: Date.now() + ADMIN_USER_CACHE_TTL_MS,
      user: record,
    });
    return record;
  }

  const db = getSqliteDb();
  const row = db
    .prepare(
      "SELECT id, email, name, role, is_active, last_login_at, created_at, updated_at FROM admin_users WHERE id = ? AND is_active = 1",
    )
    .get<Record<string, unknown>>(userId);
  if (!row) return null;
  const record: AdminUserRecord = {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    password_hash: "",
    role: row.role === "super_admin" ? "super_admin" : "admin",
    is_active: true,
    last_login_at: row.last_login_at ? String(row.last_login_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
  cacheMap.set(cacheKey, {
    expiresAt: Date.now() + ADMIN_USER_CACHE_TTL_MS,
    user: record,
  });
  return record;
}

export async function recordAdminLoginTimestamp(userId: string): Promise<void> {
  const now = new Date().toISOString();
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase
      .from("admin_users")
      .update({ last_login_at: now, updated_at: now })
      .eq("id", userId);
    return;
  }

  const db = getSqliteDb();
  db.prepare("UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?").run(
    now,
    now,
    userId,
  );
}

export async function authenticateAdminCredentials(
  email: string,
  password: string,
): Promise<
  | { ok: true; user: SafeAdminUser; provider: "local" | "supabase" }
  | { ok: false; error: string }
> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  // 0. ENV-VAR based admin — works on Vercel without any database
  //    Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel environment variables.
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (envEmail && envPassword) {
    if (normalizedEmail === envEmail && password === envPassword) {
      return {
        ok: true,
        provider: "local",
        user: {
          id: "env-admin",
          email: envEmail,
          name: process.env.ADMIN_NAME?.trim() || "Al Kahaf Admin",
          role: "super_admin",
          authProvider: "local",
        },
      };
    }
    // If env admin is configured but credentials don't match, return invalid immediately.
    // Don't fall through to DB (which may not exist on Vercel).
    if (!getIsDbAvailable()) {
      return { ok: false, error: "Invalid email or password." };
    }
  }

  // 1. Check CRM admin_users table (scrypt hashed passwords)
  let adminRecord: AdminUserRecord | null = null;
  let dbConfigError: string | null = null;
  try {
    adminRecord = await findAdminUserByEmail(normalizedEmail);
  } catch (err) {
    dbConfigError = err instanceof Error ? err.message : null;
  }

  if (adminRecord) {
    if (!adminRecord.is_active) {
      return { ok: false, error: "This admin account has been deactivated." };
    }
    const matches = await verifyPassword(password, adminRecord.password_hash);
    if (matches) {
      await recordAdminLoginTimestamp(adminRecord.id);
      return {
        ok: true,
        provider: "local",
        user: {
          id: adminRecord.id,
          email: adminRecord.email,
          name: adminRecord.name,
          role: adminRecord.role,
          authProvider: "local",
        },
      };
    }
  }

  // 2. Fallback to existing Supabase Auth (if configured for existing project accounts)
  if (isSupabasePublicAuthConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (!error && data.user && isAllowedSupabaseAdminEmail(data.user.email)) {
        const displayName =
          typeof data.user.user_metadata?.name === "string" &&
          data.user.user_metadata.name.trim()
            ? data.user.user_metadata.name.trim()
            : (data.user.email?.split("@")[0] ?? "Admin");

        return {
          ok: true,
          provider: "supabase",
          user: {
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            name: displayName,
            role: "super_admin",
            authProvider: "supabase",
          },
        };
      }
    } catch {
      // Fall through to generic invalid credentials error.
    }
  }

  if (dbConfigError) {
    // On Vercel without DB and without env-admin, give a helpful message.
    if (
      process.env.VERCEL === "1" ||
      process.cwd().startsWith("/var/task")
    ) {
      return {
        ok: false,
        error:
          "No database configured. Set ADMIN_EMAIL and ADMIN_PASSWORD in Vercel Environment Variables to log in.",
      };
    }
  }

  return { ok: false, error: "Invalid email or password." };
}

export const getAuthenticatedAdmin = cache(
  async (): Promise<SafeAdminUser | null> => {
    // 1. Verify HMAC-signed admin session cookie
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
      if (token) {
        const payload = await verifySessionToken(token);
        if (payload) {
          // ENV-ADMIN: session created for env-var based admin — no DB lookup needed.
          if (payload.userId === "env-admin") {
            const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
            if (envEmail && payload.email === envEmail) {
              return {
                id: "env-admin",
                email: payload.email,
                name: payload.name,
                role: payload.role,
                authProvider: "local",
              };
            }
            // env vars changed/removed — invalidate session
            return null;
          }

          // DB-backed admin lookup
          try {
            const activeUser = await findActiveAdminUserById(payload.userId);
            if (activeUser) {
              return {
                id: activeUser.id,
                email: activeUser.email,
                name: activeUser.name,
                role: activeUser.role,
                authProvider: "local",
              };
            }
          } catch {
            // DB not available (e.g. Vercel without DB) — session payload is enough
            if (!getIsDbAvailable()) {
              return {
                id: payload.userId,
                email: payload.email,
                name: payload.name,
                role: payload.role,
                authProvider: "local",
              };
            }
          }
        }
      }
    } catch {
      // cookies() may be unavailable outside request lifecycle
    }

    // 2. Verify existing Supabase Auth cookie session if configured
    if (isSupabasePublicAuthConfigured()) {
      try {
        const supabase = await createSupabaseServerClient();
        const { data } = await supabase.auth.getUser();
        const user = data?.user;
        if (user?.email && isAllowedSupabaseAdminEmail(user.email)) {
          const displayName =
            typeof user.user_metadata?.name === "string" &&
            user.user_metadata.name.trim()
              ? user.user_metadata.name.trim()
              : user.email.split("@")[0];
          return {
            id: user.id,
            email: user.email,
            name: displayName,
            role: "super_admin",
            authProvider: "supabase",
          };
        }
      } catch {
        return null;
      }
    }

    return null;
  },
);

export async function requireAdminPage(): Promise<SafeAdminUser> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect(ADMIN_LOGIN_PATH);
  }
  return admin;
}

export async function requireAdminApi(): Promise<
  { admin: SafeAdminUser; errorResponse?: never } | { admin?: never; errorResponse: NextResponse }
> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      ),
    };
  }
  return { admin };
}

export async function hasAnyAdminAccount(): Promise<boolean> {
  // ENV-ADMIN check — works without DB
  if (process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()) {
    return true;
  }

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { count, error } = await supabase
      .from("admin_users")
      .select("id", { count: "exact", head: true });
    if (error) return isSupabasePublicAuthConfigured();
    return (count || 0) > 0 || isSupabasePublicAuthConfigured();
  }

  try {
    const db = getSqliteDb();
    const row = db
      .prepare("SELECT COUNT(*) as count FROM admin_users WHERE is_active = 1")
      .get<{ count: number }>();
    return Number(row?.count || 0) > 0;
  } catch {
    return false;
  }
}
