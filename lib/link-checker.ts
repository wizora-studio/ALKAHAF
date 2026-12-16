import dns from "node:dns/promises";
import net from "node:net";
import type { ExternalLinkStatusRecord } from "@/lib/cms-types";

const MAX_REDIRECT_HOPS = 5;
const REQUEST_TIMEOUT_MS = 6000;

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "169.254.169.254",
]);

function ipv4ToInt(ip: string): number {
  const parts = ip.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) {
    return -1;
  }
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = String(rawIp || "").trim().toLowerCase();
  if (!ip) return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (ip.startsWith("::ffff:")) {
    return isPrivateOrReservedIp(ip.slice(7));
  }

  const version = net.isIP(ip);
  if (version === 4) {
    const intVal = ipv4ToInt(ip);
    if (intVal < 0) return true;
    const first = (intVal >>> 24) & 0xff;
    const second = (intVal >>> 16) & 0xff;
    // 0.0.0.0/8 (this network), 10.0.0.0/8 (private), 127.0.0.0/8 (loopback)
    if (first === 0 || first === 10 || first === 127) return true;
    // 169.254.0.0/16 (link-local / cloud metadata)
    if (first === 169 && second === 254) return true;
    // 172.16.0.0/12 (private)
    if (first === 172 && second >= 16 && second <= 31) return true;
    // 192.168.0.0/16 (private)
    if (first === 192 && second === 168) return true;
    // 100.64.0.0/10 (CGNAT)
    if (first === 100 && second >= 64 && second <= 127) return true;
    // 192.0.0.0/24, 192.0.2.0/24, 198.18.0.0/15, 224.0.0.0/4 multicast/reserved
    if (first === 192 && second === 0) return true;
    if (first === 198 && (second === 18 || second === 19)) return true;
    if (first >= 224) return true;
    return false;
  }

  if (version === 6) {
    const clean = ip.split("%")[0];
    if (clean === "::" || clean === "::1") return true;
    // Unique local (fc00::/7)
    if (clean.startsWith("fc") || clean.startsWith("fd")) return true;
    // Link-local (fe80::/10)
    if (/^fe[89ab]/i.test(clean)) return true;
    // Multicast (ff00::/8)
    if (clean.startsWith("ff")) return true;
    return false;
  }

  return true;
}

export async function validateSafeExternalTarget(
  rawUrl: string,
  lookupFn: (hostname: string) => Promise<Array<{ address: string; family: number }>> = (host) =>
    dns.lookup(host, { all: true }),
): Promise<{ ok: true; url: URL } | { ok: false; reason: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: "Invalid URL format." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: `Disallowed protocol: ${parsed.protocol}` };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, reason: "Credentials in URL are blocked." };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return { ok: false, reason: "Missing hostname." };
  if (
    BLOCKED_HOSTNAMES.has(host) ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".localdomain")
  ) {
    return { ok: false, reason: `Blocked private or local hostname: ${host}` };
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      return { ok: false, reason: `Blocked private or reserved IP address: ${host}` };
    }
    return { ok: true, url: parsed };
  }

  try {
    const records = await lookupFn(host);
    if (!records || records.length === 0) {
      return { ok: false, reason: `DNS lookup returned no addresses for ${host}` };
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return {
          ok: false,
          reason: `DNS resolved ${host} to blocked private/local IP (${rec.address})`,
        };
      }
    }
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? `DNS lookup failed: ${err.message}` : "DNS lookup failed",
    };
  }

  return { ok: true, url: parsed };
}

export async function checkExternalUrlSafely(
  targetUrl: string,
  options?: {
    fetchImpl?: typeof fetch;
    lookupFn?: (hostname: string) => Promise<Array<{ address: string; family: number }>>;
  },
): Promise<Omit<ExternalLinkStatusRecord, "id">> {
  const fetchFn = options?.fetchImpl || fetch;
  const checkedAt = new Date().toISOString();
  let currentUrl = targetUrl;

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    const validation = await validateSafeExternalTarget(currentUrl, options?.lookupFn);
    if (!validation.ok) {
      return {
        url: targetUrl,
        status: "blocked",
        http_status: null,
        final_url: currentUrl,
        error_message: validation.reason,
        checked_at: checkedAt,
      };
    }

    try {
      let res = await fetchFn(validation.url.toString(), {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          "User-Agent": "AlKahaf-SEO-LinkChecker/1.0 (+https://www.alkahafacademy.com)",
        },
      });

      if (res.status === 405 || res.status === 501) {
        res = await fetchFn(validation.url.toString(), {
          method: "GET",
          redirect: "manual",
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          headers: {
            Range: "bytes=0-1024",
            "User-Agent": "AlKahaf-SEO-LinkChecker/1.0 (+https://www.alkahafacademy.com)",
          },
        });
      }

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("location");
        if (!location) {
          return {
            url: targetUrl,
            status: "broken",
            http_status: res.status,
            final_url: validation.url.toString(),
            error_message: `Redirect ${res.status} without Location header`,
            checked_at: checkedAt,
          };
        }
        currentUrl = new URL(location, validation.url).toString();
        continue;
      }

      if (res.status >= 200 && res.status < 400) {
        return {
          url: targetUrl,
          status: "ok",
          http_status: res.status,
          final_url: validation.url.toString(),
          error_message: null,
          checked_at: checkedAt,
        };
      }

      return {
        url: targetUrl,
        status: "broken",
        http_status: res.status,
        final_url: validation.url.toString(),
        error_message: `HTTP ${res.status}`,
        checked_at: checkedAt,
      };
    } catch (err) {
      return {
        url: targetUrl,
        status: "error",
        http_status: null,
        final_url: currentUrl,
        error_message: err instanceof Error ? err.message : "Network request failed",
        checked_at: checkedAt,
      };
    }
  }

  return {
    url: targetUrl,
    status: "error",
    http_status: null,
    final_url: currentUrl,
    error_message: `Exceeded maximum ${MAX_REDIRECT_HOPS} redirect hops`,
    checked_at: checkedAt,
  };
}
