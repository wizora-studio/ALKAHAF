import assert from "node:assert/strict";
import { register } from "node:module";
import { describe, it } from "node:test";
register(new URL("./ts-alias-loader.mjs", import.meta.url));
const {
  cmsImage,
  normalizeLocalImageToPng,
  normalizeLocalImagesInMarkdown,
} = await import("@/lib/cms-sections");

describe("Legacy local image URL normalization to PNG", () => {
  it("converts stale /images/ webp, avif, jpg, and jpeg paths to .png", () => {
    assert.equal(
      normalizeLocalImageToPng("/images/hero-quran-sanctuary-v2.webp"),
      "/images/hero-quran-sanctuary-v2.png",
    );
    assert.equal(
      normalizeLocalImageToPng("/images/mosques/uk.webp"),
      "/images/mosques/uk.png",
    );
    assert.equal(
      normalizeLocalImageToPng("/images/al-kahaf-academy-emblem.avif"),
      "/images/al-kahaf-academy-emblem.png",
    );
    assert.equal(
      normalizeLocalImageToPng("https://www.alkahafacademy.com/images/og-preview.jpg"),
      "https://www.alkahafacademy.com/images/og-preview.png",
    );
    assert.equal(
      normalizeLocalImageToPng("/images/banner-arabic.jpeg?v=1"),
      "/images/banner-arabic.png?v=1",
    );
    assert.equal(normalizeLocalImageToPng("/og-image.jpg"), "/og-image.png");
    assert.equal(
      cmsImage({ hero: "/images/alkahaf-logo.webp" }, "hero", "/images/fallback.png"),
      "/images/alkahaf-logo.png",
    );
  });

  it("leaves external URLs, /api/media/ uploads, svg, and png untouched", () => {
    assert.equal(
      normalizeLocalImageToPng("/api/media/asset/2026-12/sample.webp"),
      "/api/media/asset/2026-12/sample.webp",
    );
    assert.equal(
      normalizeLocalImageToPng("https://cdn.example.com/images/photo.jpg"),
      "https://cdn.example.com/images/photo.jpg",
    );
    assert.equal(
      normalizeLocalImageToPng("/images/academy-chat.svg"),
      "/images/academy-chat.svg",
    );
    assert.equal(
      normalizeLocalImageToPng("/images/hero-quran-sanctuary-v2.png"),
      "/images/hero-quran-sanctuary-v2.png",
    );
  });

  it("rewrites inline local markdown image paths without touching external ones", () => {
    const md =
      "![Hero](/images/online-quran-students.webp) ![Ext](https://example.com/images/a.jpg)";
    assert.equal(
      normalizeLocalImagesInMarkdown(md),
      "![Hero](/images/online-quran-students.png) ![Ext](https://example.com/images/a.jpg)",
    );
  });
});
