import assert from "node:assert/strict";
import { register } from "node:module";
import { describe, it } from "node:test";
register(new URL("./ts-alias-loader.mjs", import.meta.url));
const { getCountryFromTimeZone, resolveVisitorCountry } = await import("@/lib/visitor-country");

describe("Automatic visitor country detection for WhatsApp widget", () => {
  it("prioritizes URL override, then IP geo header, then timezone, then locale, then US default", () => {
    assert.equal(
      resolveVisitorCountry({
        urlCountry: "UK",
        geoCountry: "PK",
        timeZone: "Asia/Riyadh",
        locales: ["en-US"],
      }).code,
      "GB",
    );

    assert.equal(
      resolveVisitorCountry({
        geoCountry: "GB",
        timeZone: "Asia/Karachi",
        locales: ["en-US"],
      }).code,
      "GB",
    );

    assert.equal(
      resolveVisitorCountry({
        geoCountry: null,
        timeZone: "Asia/Karachi",
        locales: ["en-US"],
      }).code,
      "PK",
    );

    assert.equal(
      resolveVisitorCountry({
        geoCountry: "XX",
        timeZone: "UTC",
        locales: ["en-AE"],
      }).code,
      "AE",
    );

    assert.equal(
      resolveVisitorCountry({
        geoCountry: "T1",
        timeZone: "Etc/UTC",
        locales: ["en"],
      }).code,
      "US",
    );
  });

  it("maps major markets' timezones to exact ISO codes and dial codes", () => {
    const cases = [
      ["Asia/Karachi", "PK", "+92"],
      ["Europe/London", "GB", "+44"],
      ["Asia/Riyadh", "SA", "+966"],
      ["Asia/Dubai", "AE", "+971"],
      ["America/Toronto", "CA", "+1"],
      ["America/New_York", "US", "+1"],
      ["Australia/Sydney", "AU", "+61"],
      ["Australia/Perth", "AU", "+61"],
      ["Europe/Berlin", "DE", "+49"],
      ["Europe/Paris", "FR", "+33"],
      ["Europe/Amsterdam", "NL", "+31"],
      ["Europe/Dublin", "IE", "+353"],
      ["Europe/Madrid", "ES", "+34"],
      ["Europe/Rome", "IT", "+39"],
      ["Asia/Kolkata", "IN", "+91"],
      ["Asia/Dhaka", "BD", "+880"],
      ["Asia/Kuala_Lumpur", "MY", "+60"],
      ["Europe/Istanbul", "TR", "+90"],
      ["Asia/Qatar", "QA", "+974"],
    ];
    for (const [tz, expectedCode, expectedDial] of cases) {
      const c = getCountryFromTimeZone(tz);
      assert.ok(c, `Expected country for timezone ${tz}`);
      assert.equal(c.code, expectedCode);
      assert.equal(c.dialCode, expectedDial);
    }
  });
});
