import assert from "node:assert/strict";
import { test } from "node:test";
import { register } from "node:module";
register(new URL("./ts-alias-loader.mjs", import.meta.url));

const { readLiveFields } = await import("@/lib/builder-live");
const { evaluateSeoScore } = await import("@/lib/seo-scoring");
const { evaluateReadability } = await import("@/lib/readability");

test("live homepage uses desktop copy, hero CTA and original Next image, excluding unrelated chrome", () => {
  const html = `<title>Kids &amp; Adults</title><meta name="description" content="Real description">
    <link rel="canonical" href="https://www.alkahafacademy.com">
    <nav><a href="/">Home</a></nav><section><div><p>Badge</p><img src="/bismillah.webp">
    <h1>Learn <span>Quran</span></h1><p>Live<span class="md:hidden">.</span><span class="hidden md:inline"> lessons.</span></p>
    <a href="/free-trial">Free Trial</a></div>
    <img src="/_next/image?url=%2Fhero.webp&amp;w=640" alt="Hero"></section>`;
  const data = readLiveFields(html, "/");
  assert.equal(data.h1, "Learn Quran");
  assert.equal(data.subtitle, "Live lessons.");
  assert.equal(data.primary_cta_href, "/free-trial");
  assert.equal(data.primary_cta_label, "Free Trial");
  assert.equal(data.hero_image_url, "/hero.webp");
  assert.equal(data.hero_image_alt, "Hero");
  assert.equal(data.seo.seoTitle, "Kids & Adults");
  assert.equal(data.seo.metaDescription, "Real description");
  assert.equal(data.seo.canonicalUrl, "https://www.alkahafacademy.com");
  assert.throws(() => readLiveFields("<h1>Error</h1>", "/"));
});

test("page density weights whole phrases and readability counts real heading elements", () => {
  const plainContentOverride = "Online\nQuran classes → " + "lesson ".repeat(112);
  const input = { entityType: "page", slug: "", h1: "Online Quran classes",
    seoTitle: "Quran", metaDescription: "Learn", plainContentOverride, headingLevels: [1,2,3],
    subheadingsOverride: ["Program", "Pricing"] };
  const score = focusKeyword => evaluateSeoScore({ ...input, focusKeyword }).metrics;
  assert.equal(score("Quran").wordCount, 115);
  assert.equal(score("Quran").focusKeywordDensity, 0.87);
  assert.equal(score("online Quran classes").focusKeywordDensity, 2.61);
  assert.equal(score("class").focusKeywordCount, 0);
  const readability = evaluateReadability({ contentMarkdown: "", renderedText: plainContentOverride, renderedSubheadings: 2 });
  assert.equal(readability.metrics.wordCount, 115);
  assert.match(readability.checks.find(c => c.id === "subheading_distribution").message, /^2 subheading/);
});

test("page transitions are measured on the whole preview and never cost points", () => {
  const page = renderedText => evaluateReadability({
    entityType: "page", contentMarkdown: "However ".repeat(115), renderedText,
  });
  const without = page("Lessons ".repeat(1603));
  const withTerms = page("Lessons ".repeat(1598) + "First then next for example");
  assert.equal(withTerms.metrics.transitionWordPct, 0.31);
  assert.equal(without.metrics.transitionWordPct, 0);
  assert.equal(without.score, withTerms.score);
  for (const result of [without, withTerms, page("Short page"), page(undefined)]) {
    const check = result.checks.find(c => c.id === "transition_words");
    assert.equal(check.status, "advisory");
    assert.equal(check.weight, 0);
    assert.equal(check.earned, 0);
    assert.equal(check.fix, undefined);
    assert.doesNotMatch(check.message, /20%/);
  }
});

test("only articles retain the 20% transition sentence target", () => {
  for (const [matches, status] of [[0, "fail"], [1, "warn"], [2, "pass"]]) {
    const contentMarkdown = Array.from({ length: 10 }, (_, i) =>
      (i < matches ? "However, " : "") + "Students practice reading in class."
    ).join(" ");
    const result = evaluateReadability({ entityType: "blog", contentMarkdown });
    const check = result.checks.find(c => c.id === "transition_words");
    assert.equal(check.status, status);
    assert.equal(check.weight, 10);
    assert.equal(result.metrics.transitionWordPct, matches * 10);
    assert.match(check.message, /20%/);
  }
});

test("clear page topics allow natural headings without hiding genuine SEO problems", () => {
  const page = {
    entityType: "page", slug: "", h1: "Online Quran Classes", focusKeyword: "Online Quran Classes",
    seoTitle: "Online Quran Classes for Families and Children",
    metaDescription: "Online Quran classes for families",
    plainContentOverride: "Online Quran Classes " + "lesson ".repeat(1000),
    subheadingsOverride: ["Pricing", "Our teachers"], headingLevels: [1, 2, 2],
    internalPaths: ["/pricing"], publishedRoutes: ["/pricing"],
  };
  const check = (id, changes = {}) => evaluateSeoScore({ ...page, ...changes }).checks.find(c => c.id === id);
  for (const id of ["focus_in_subheadings", "keyword_density"]) {
    assert.equal(check(id).status, "advisory");
    assert.equal(check(id).weight, 0);
    assert.notEqual(check(id, { entityType: "blog" }).status, "advisory");
    assert.notEqual(check(id, { h1: "Welcome" }).status, "advisory");
  }
  assert.equal(check("keyword_density", { secondaryKeywords: ["Online Quran Classes"] }).status, "fail");
  assert.equal(check("seo_title_length", { seoTitle: "" }).status, "fail");
  assert.equal(check("single_h1", { renderedH1CountOverride: 2 }).status, "fail");
  assert.equal(check("link_health").status, "pass");
  assert.equal(check("link_health", { internalPaths: ["/unknown"] }).status, "warn");
  assert.equal(check("link_health", { missingAnchors: ["#missing"] }).status, "fail");
});
