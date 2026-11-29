export const ADMIN_SESSION_COOKIE_NAME = "alkahaf_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "super_admin" | "admin";
  exp: number;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function getSessionSecret(): string | null {
  const configured =
    process.env.SESSION_SECRET?.trim() ||
    process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  // Allow deterministic local development & test execution without requiring .env.local,
  // while refusing unsigned/default fallback secrets in production.
  if (process.env.NODE_ENV !== "production") {
    return "alkahaf-academy-local-dev-session-secret-only";
  }

  return null;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createSessionToken(
  user: Omit<AdminSessionPayload, "exp">,
  ttlSeconds = ADMIN_SESSION_TTL_SECONDS,
): Promise<string> {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error(
      "SESSION_SECRET environment variable (at least 16 chars) is required in production.",
    );
  }

  const payload: AdminSessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };

  const payloadEncoded = toBase64Url(textEncoder.encode(JSON.stringify(payload)));
  const data = `v1.${payloadEncoded}`;
  const key = await importHmacKey(secret);
  const signature = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    textEncoder.encode(data),
  );
  const sigEncoded = toBase64Url(new Uint8Array(signature));
  return `${data}.${sigEncoded}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return null;

  const [, payloadEncoded, sigEncoded] = parts;
  if (!payloadEncoded || !sigEncoded) return null;

  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sigEncoded);
    const sigBuffer = new Uint8Array(sigBytes).buffer;
    const valid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      sigBuffer,
      textEncoder.encode(`v1.${payloadEncoded}`),
    );
    if (!valid) return null;

    const payloadJson = textDecoder.decode(fromBase64Url(payloadEncoded));
    const parsed = JSON.parse(payloadJson) as Partial<AdminSessionPayload>;
    if (
      !parsed.userId ||
      !parsed.email ||
      !parsed.exp ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return {
      userId: parsed.userId,
      email: parsed.email,
      name: parsed.name || "Admin",
      role: parsed.role === "super_admin" ? "super_admin" : "admin",
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export function isSessionSecretConfigured(): boolean {
  return Boolean(getSessionSecret());
}
