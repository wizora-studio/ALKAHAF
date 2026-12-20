import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const tmpBuildDir = fs.mkdtempSync(path.join(os.tmpdir(), "alkahaf-unit-js-"));

async function loadTsModule(relPath) {
  const srcPath = path.join(process.cwd(), relPath);
  const src = fs.readFileSync(srcPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const outName = relPath.replace(/[\\/]/g, "_").replace(/\.ts$/, ".mjs");
  const outPath = path.join(tmpBuildDir, outName);
  fs.writeFileSync(outPath, outputText, "utf8");
  return import(pathToFileURL(outPath).href);
}

const { buildBusinessWhatsAppUrl, buildCustomerWhatsAppUrl, normalizePhoneNumber } =
  await loadTsModule("lib/phone.ts");
const { hashPassword, verifyPassword } = await loadTsModule("lib/password.ts");
const { checkRateLimit, resetRateLimitBuckets } = await loadTsModule(
  "lib/rate-limit.ts",
);
const { createSessionToken, verifySessionToken } = await loadTsModule(
  "lib/session.ts",
);
const { getCurrencyForCountry } = await loadTsModule("lib/currency.ts");
const {
  QURAN_PRICES,
  LANGUAGE_PRICES,
  SAUDI_QURAN_PRICES,
  SAUDI_LANGUAGE_PRICES,
  getCurrencySymbol,
  getQuranPrices,
  buildQuranPlans,
  buildLanguagePlans,
} = await loadTsModule("lib/pricing-plans.ts");

after(() => {
  try {
    fs.rmSync(tmpBuildDir, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors
  }
});

describe("Phone Normalization & WhatsApp Routing Safety", () => {
  it("normalizes international and local numbers to E.164", () => {
    const pk = normalizePhoneNumber("0300-1234567");
    assert.equal(pk.valid, true);
    assert.equal(pk.e164, "+923001234567");
    assert.equal(pk.digits, "923001234567");

    const uk = normalizePhoneNumber("+44 7700 900123");
    assert.equal(uk.valid, true);
    assert.equal(uk.e164, "+447700900123");
    assert.equal(uk.digits, "447700900123");

    const invalid = normalizePhoneNumber("123");
    assert.equal(invalid.valid, false);
  });

  it("always points website inquiries to Al Kahaf business WhatsApp, never customer phone", () => {
    const url = buildBusinessWhatsAppUrl({
      businessWhatsAppNumber: "+92 322 2597066",
      customerName: "Zainab Tariq",
      customerPhone: "+447700900123",
      topic: "Online Quran & Tajweed",
      leadCode: "AKA-261127-AB12",
    });

    assert.ok(url.startsWith("https://wa.me/923222597066?text="));
    const decoded = decodeURIComponent(url.split("?text=")[1]);
    assert.match(decoded, /AKA-261127-AB12/);
    assert.match(decoded, /Zainab Tariq/);
    assert.match(decoded, /\+447700900123/);
    assert.match(decoded, /Online Quran & Tajweed/);

    const customerChat = buildCustomerWhatsAppUrl(
      "+447700900123",
      "Assalamu Alaikum",
    );
    assert.ok(customerChat.startsWith("https://wa.me/447700900123?text="));
  });
});

describe("Password Hashing & Session Tokens", () => {
  it("hashes passwords with scrypt and verifies timing-safe matches", async () => {
    const hash = await hashPassword("AlKahafSecure!2026");
    assert.ok(hash.startsWith("scrypt$"));
    assert.equal(await verifyPassword("AlKahafSecure!2026", hash), true);
    assert.equal(await verifyPassword("WrongPassword123", hash), false);
  });

  it("creates and verifies HMAC-SHA256 admin session tokens and rejects tampering", async () => {
    process.env.SESSION_SECRET = "test-secret-for-alkahaf-unit-suite-1234";
    const token = await createSessionToken({
      userId: crypto.randomUUID(),
      email: "admin@alkahafacademy.com",
      name: "Admin User",
      role: "super_admin",
    });

    const verified = await verifySessionToken(token);
    assert.ok(verified);
    assert.equal(verified.email, "admin@alkahafacademy.com");
    assert.equal(verified.role, "super_admin");

    const tampered = `${token.slice(0, -4)}zzzz`;
    assert.equal(await verifySessionToken(tampered), null);
  });
});

describe("Sliding Window Rate Limiter", () => {
  it("blocks requests exceeding threshold within window", () => {
    resetRateLimitBuckets();
    for (let i = 0; i < 3; i += 1) {
      const r = checkRateLimit("test:ip:1.2.3.4", 3, 60_000);
      assert.equal(r.allowed, true);
    }
    const blocked = checkRateLimit("test:ip:1.2.3.4", 3, 60_000);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.remaining, 0);
  });
});

describe("Separate Quran & Language Pricing Plans", () => {
  it("keeps the approved USD, Saudi and Canadian plans and currency routing", () => {
    assert.deepEqual([...QURAN_PRICES], [30, 40, 55]);
    assert.deepEqual([...LANGUAGE_PRICES], [30, 40, 55]);
    assert.deepEqual([...SAUDI_QURAN_PRICES], [100, 130, 150]);
    assert.deepEqual([...SAUDI_LANGUAGE_PRICES], [140, 185, 230]);
    assert.deepEqual([...getQuranPrices("USD")], [30, 40, 55]);
    assert.deepEqual([...getQuranPrices("SAR")], [100, 130, 150]);
    assert.deepEqual([...getQuranPrices("CAD")], [35, 45, 60]);
    assert.equal(getCurrencySymbol("USD"), "$");
    assert.equal(getCurrencySymbol("EUR"), "€");
    assert.equal(getCurrencySymbol("SAR"), "SAR ");
    assert.equal(getCurrencyForCountry("SA"), "SAR");
    assert.equal(getCurrencyForCountry("FR"), "USD");
    assert.equal(getCurrencyForCountry("CA"), "CAD");
    assert.equal(getCurrencyForCountry("US"), "USD");
  });

  it("builds separate Urdu & Arabic plans with preselected admission URLs and dictionary fallbacks", () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "dictionaries/en.json"), "utf8"),
    );

    const quran = buildQuranPlans(dict.pricing, "/admissions#admission-form");
    assert.equal(quran.length, 3);
    assert.deepEqual(
      quran.map((p) => p.price),
      [30, 40, 55],
    );
    assert.equal(quran[1].popular, true);
    assert.equal(quran[0].enrollHref, "/admissions#admission-form");

    const saudiQuran = buildQuranPlans(
      dict.pricing,
      "/admissions#admission-form",
      "SAR",
    );
    assert.deepEqual(
      saudiQuran.map((p) => p.price),
      [100, 130, 150],
    );
    assert.equal(saudiQuran[1].popular, true);

    const urdu = buildLanguagePlans(
      dict.pricing,
      "urdu",
      "/admissions#admission-form",
    );
    assert.deepEqual(
      urdu.map((p) => p.price),
      [35, 45, 60],
    );
    assert.equal(urdu[1].popular, true);
    assert.equal(urdu[2].enrollHref, "/admissions?program=urdu#admission-form");

    const arabicFallback = buildLanguagePlans({}, "arabic", "/admissions");
    assert.deepEqual(
      arabicFallback.map((p) => p.price),
      [30, 40, 55],
    );
    assert.equal(arabicFallback[0].enrollHref, "/admissions?program=arabic");
    assert.ok(arabicFallback[0].features.length >= 4);
  });
});
