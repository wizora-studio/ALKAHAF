import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import module from "node:module";

// Register TypeScript + `@/` alias loader cleanly for Node 24 test execution
module.register(new URL("./ts-alias-loader.mjs", import.meta.url));

const TEST_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "alkahaf-cms-test-"));
process.env.ALKAHAF_FORCE_SQLITE = "1";
process.env.SQLITE_DB_PATH = path.join(TEST_DIR, "test.db");
process.env.CMS_UPLOADS_DIR = path.join(TEST_DIR, "uploads");
process.env.SESSION_SECRET = "test-session-secret-0123456789abcdef";

const { extractMarkdownFeatures, parseRichMarkdown, sanitizeHref, slugify } =
  await import("@/lib/rich-text");
const {
  BLOG_PUBLISH_MIN_SEO_SCORE,
  SEO_SCORE_WEIGHTS,
  evaluateSeoScore,
} = await import("@/lib/seo-scoring");
const { evaluateReadability } = await import("@/lib/readability");
const { checkExternalUrlSafely, isPrivateOrReservedIp } = await import(
  "@/lib/link-checker"
);
const {
  ensureBlogsSeeded,
  getBlogPostBySlug,
  getPublicBlogPost,
  listBlogPosts,
  listPublicBlogCards,
  listBlogRevisions,
  promoteDueScheduledPosts,
  restoreBlogRevision,
  saveBlogPost,
} = await import("@/services/blog.service");
const { getCmsPageBySlug, updateCmsPage } = await import("@/services/cms.service");
const {
  deleteMediaAsset,
  uploadMediaAsset,
} = await import("@/services/media.service");
const { lookupActiveRedirect } = await import("@/services/seo.service");

const ADMIN = {
  id: "adm_test",
  email: "tester@alkahafacademy.com",
  name: "Test Editor",
  role: "super_admin",
  authProvider: "local",
};

after(() => {
  try {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  } catch {
    // Ignore Windows file lock cleanup if SQLite handle lingers slightly
  }
});

describe("Rich Text Parser & Sanitizer", () => {
  it("strips dangerous scripts/schemes and parses H2-H4, lists, quotes, tables & links", () => {
    const md = [
      "# Extra Body H1",
      "## Valid Section Heading",
      "Welcome with **bold** and *italic* and <u>underline</u> plus [unsafe](javascript:alert(1)) and [Tajweed Course](/courses/tajweed).",
      "<script>alert('xss')</script>",
      "> Scholar quote here",
      "- Bullet one",
      "- Bullet two",
      "1. Step one",
      "| Day | Length |",
      "| --- | --- |",
      "| Mon | 30 min |",
    ].join("\n");

    const parsed = parseRichMarkdown(md);
    assert.equal(parsed.h1InBodyCount, 1);
    assert.ok(parsed.blocks.some((b) => b.type === "table"));
    assert.ok(parsed.blocks.some((b) => b.type === "blockquote"));
    assert.equal(sanitizeHref("javascript:alert(1)", "/"), "/");
    assert.equal(slugify("Learn Noorani Qaida Online!"), "learn-noorani-qaida-online");

    const feats = extractMarkdownFeatures(md);
    assert.equal(feats.internalLinks.length, 1);
    assert.equal(feats.internalLinks[0].normalizedPath, "/courses/tajweed");
  });
});

describe("Deterministic SEO Scoring & Exact 66% vs 67% Publish Gate", () => {
  it("has deterministic weights summing cleanly to 100", () => {
    const total = Object.values(SEO_SCORE_WEIGHTS).reduce((a, b) => a + b, 0);
    assert.equal(total, 100);
  });

  it("blocks publishing and scheduling at 66% or below while allowing draft saves, and permits 67%+", async () => {
    await ensureBlogsSeeded();

    // Craft base post and verify exact boundary score behavior
    const bodyWords = Array.from({ length: 140 }, (_, i) =>
      i % 20 === 0
        ? "learn tajweed online with certified tutors at Al Kahaf Academy."
        : "consistent daily recitation builds fluent pronunciation and lasting confidence.",
    ).join(" ");

    // Score below 67% (specifically push to <= 66% by leaving focus keyword out of description/slug/subheadings or thin content)
    const lowDraftRes = await saveBlogPost(
      {
        title: "Daily Recitation Practice Tips for Kids",
        slug: "daily-practice-guide-a",
        excerpt: "Short intro.",
        content_markdown: `## Overview\n\n${bodyWords}`,
        seo_title: "Daily Practice Guide",
        meta_description: "Learn helpful daily recitation habits with certified teachers online.",
        focus_keyword: "quran recitation habit",
        featured_image_url: "/images/quran-hero.png",
        featured_image_alt: "",
        actionMode: "draft",
      },
      ADMIN,
    );

    assert.equal(lowDraftRes.post.status, "draft");
    assert.ok(
      lowDraftRes.post.seo_score <= 66,
      `Expected <= 66 for low draft, got ${lowDraftRes.post.seo_score}`,
    );

    // Must block publish at <= 66%
    await assert.rejects(
      () =>
        saveBlogPost(
          {
            id: lowDraftRes.post.id,
            title: lowDraftRes.post.title,
            slug: lowDraftRes.post.slug,
            excerpt: lowDraftRes.post.excerpt,
            content_markdown: lowDraftRes.post.content_markdown,
            seo_title: lowDraftRes.post.seo_title,
            meta_description: lowDraftRes.post.meta_description,
            focus_keyword: lowDraftRes.post.focus_keyword,
            featured_image_url: lowDraftRes.post.featured_image_url,
            featured_image_alt: lowDraftRes.post.featured_image_alt,
            actionMode: "publish",
          },
          ADMIN,
        ),
      (err) => err?.code === "SEO_PUBLISH_BLOCKED" && err?.status === 422,
    );

    // Must ALSO block schedule at <= 66%
    await assert.rejects(
      () =>
        saveBlogPost(
          {
            id: lowDraftRes.post.id,
            title: lowDraftRes.post.title,
            slug: lowDraftRes.post.slug,
            content_markdown: lowDraftRes.post.content_markdown,
            seo_title: lowDraftRes.post.seo_title,
            meta_description: lowDraftRes.post.meta_description,
            focus_keyword: lowDraftRes.post.focus_keyword,
            scheduled_for: new Date(Date.now() + 86400000).toISOString(),
            actionMode: "schedule",
          },
          ADMIN,
        ),
      (err) => err?.code === "SEO_PUBLISH_BLOCKED" && err?.status === 422,
    );

    // Test exact 66 vs 67 deterministic boundary in evaluateSeoScore
    const kw = "tajweed rules kids";
    const strongParagraph = `${kw} make reading clear and accurate for every young Muslim child. `.repeat(8);
    const strongBody = [
      strongParagraph,
      `## Why ${kw} Matter`,
      `${strongParagraph} Explore our [Tajweed Program](/courses/tajweed) and [Free Trial](/free-trial). External ref: [Quran Resource](https://quran.com).`,
      `## Step by Step ${kw} Plan`,
      strongParagraph,
    ].join("\n\n");

    const passingScore = evaluateSeoScore({
      entityType: "blog",
      slug: "tajweed-rules-kids-guide",
      h1: "Essential Tajweed Rules Kids Should Master First",
      seoTitle: "Tajweed Rules Kids Guide for Young Beginners",
      metaDescription:
        "Discover essential tajweed rules kids can learn step by step online with certified teachers at Al Kahaf Academy in live sessions.",
      focusKeyword: kw,
      contentMarkdown: strongBody,
      featuredImageUrl: "/images/quran-hero.png",
      featuredImageAlt: "Student learning tajweed rules kids guide online",
    });

    assert.ok(passingScore.score >= BLOG_PUBLISH_MIN_SEO_SCORE, `Got ${passingScore.score}`);
    assert.equal(passingScore.canPublish, true);

    // Verify exact 66 vs 67 point integer boundary deterministically
    const baseAt69 = evaluateSeoScore({
      entityType: "blog",
      slug: "tajweed-kids-exact-boundary",
      h1: "Tajweed Guide for Muslim Kids at Home",
      seoTitle: "Tajweed Kids Guide", // < 25 chars -> 0/8? Actually check exact points cleanly below
      metaDescription:
        "Discover practical tajweed kids learning methods with live 1-on-1 tutors at Al Kahaf Academy.",
      focusKeyword: "tajweed kids",
      contentMarkdown: strongBody,
      featuredImageUrl: "/images/quran-hero.png",
      featuredImageAlt: "Tajweed kids online class preview",
    });
    // Construct deterministic exact-66 vs exact-67 inputs by finding exact check delta (+4 - 3 = +1)
    const test66Input = {
      entityType: "blog",
      slug: "quran-practice-plan-kids", // focus_in_slug fail (-5), readable (+4)
      h1: "Helping Young Students Recite Every Day", // focus_in_title_h1 (-8)
      seoTitle: "Tajweed Rules Guide", // 19 chars -> fail (-8)? Let's verify programmatically:
      metaDescription: "Simple guide for daily Quran learning at home with teachers.", // 60 chars -> fail (-8), focus_in_desc fail (-6)
      focusKeyword: "tajweed rules kids",
      contentMarkdown: [
        "tajweed rules kids builds fluent habits. ".repeat(14), // 84 words + intro has focus (+6)
        "## Overview Section\n\ntajweed rules kids helps daily practice. [Course](/courses/tajweed) [Trial](/free-trial) [Quran](https://quran.com).",
        "## Next Section\n\nMore helpful steps here for parents.",
      ].join("\n\n"),
      featuredImageUrl: "/images/quran-hero.png",
      featuredImageAlt: "Student reading tajweed rules kids guide",
    };
    const r66Check = evaluateSeoScore({
      ...test66Input,
      seoTitle: "Daily Tajweed Guide For Kids", // 28 chars -> warn (+4/8)
      metaDescription: "A clear daily guide for teaching children fluent recitation and consistent practice at home online.", // 99 chars -> warn (+4/8)
      slug: "tajweed-rules-kids-daily", // pass (+5 +4)
      h1: "Learn tajweed rules kids Can Practice", // h1 only (+4/8)
      contentMarkdown: [
        "tajweed rules kids matters for clear reading. ".repeat(12),
        "## Why Daily Study Helps",
        "tajweed rules kids improves confidence. [Course](/courses/tajweed) and [Trial](/free-trial).",
        "## Weekly Milestones",
        "Review lessons consistently.",
      ].join("\n\n"),
    });
    // Flip heading subheading OR external link vs warn to check 66 and 67 in server save!
    const buildExactPost = (targetScore) => {
      // Vary combination cleanly:
      const subFull = "## Why tajweed rules kids Helps";
      const subNone = "## Why Daily Practice Helps";
      const extYes = " Ref: [Quran](https://quran.com).";
      const extNo = "";
      const titleShort = "Tajweed Study"; // 0/8
      const titleWarn = "Daily Tajweed Rules For Kids"; // 4/8 (28 chars)
      const titleFull = "Best tajweed rules kids Practice Plan Online Guide"; // 8/8 (50 chars) & has kw!
      for (const t of [titleShort, titleWarn, titleFull]) {
        for (const sub of [subFull, subNone]) {
          for (const ext of [extYes, extNo]) {
            for (const desc of [
              "Short desc.",
              "Help young students master fluency online at Al Kahaf Academy with patient certified tutors daily.",
              "Discover step by step tajweed rules kids can follow online with certified tutors at Al Kahaf Academy for confident reading.",
            ]) {
              const md = [
                "tajweed rules kids builds accurate Quran reading. ".repeat(6),
                sub,
                `tajweed rules kids makes progress steady. [Course](/courses/tajweed) [Trial](/free-trial).${ext}`,
                "## Step Two Practice",
                "Short follow up steps.",
              ].join("\n\n");
              const res = evaluateSeoScore({
                entityType: "blog",
                slug: `tajweed-rules-kids-${targetScore}`,
                h1: "Mastering tajweed rules kids Daily",
                seoTitle: t,
                metaDescription: desc,
                focusKeyword: "tajweed rules kids",
                contentMarkdown: md,
                featuredImageUrl: "/images/quran-hero.png",
                featuredImageAlt: "Student reading tajweed rules kids",
              });
              if (res.score === targetScore) {
                return { res, md, seoTitle: t, metaDescription: desc, slug: `tajweed-rules-kids-${targetScore}` };
              }
            }
          }
        }
      }
      return null;
    };
    const exact66 = buildExactPost(66);
    const exact67 = buildExactPost(67);
    assert.ok(exact66, `Expected exact 66 combination (check probe had ${r66Check.score}, ${baseAt69.score})`);
    assert.ok(exact67, "Expected exact 67 combination");
    assert.equal(exact66.res.canPublish, false);
    assert.equal(exact67.res.canPublish, true);

    await assert.rejects(
      () =>
        saveBlogPost(
          {
            title: "Mastering tajweed rules kids Daily",
            slug: exact66.slug,
            content_markdown: exact66.md,
            seo_title: exact66.seoTitle,
            meta_description: exact66.metaDescription,
            focus_keyword: "tajweed rules kids",
            featured_image_url: "/images/quran-hero.png",
            featured_image_alt: "Student reading tajweed rules kids",
            actionMode: "publish",
          },
          ADMIN,
        ),
      (err) => err?.code === "SEO_PUBLISH_BLOCKED",
    );

    const exact67Saved = await saveBlogPost(
      {
        title: "Mastering tajweed rules kids Daily",
        slug: exact67.slug,
        content_markdown: exact67.md,
        seo_title: exact67.seoTitle,
        meta_description: exact67.metaDescription,
        focus_keyword: "tajweed rules kids",
        featured_image_url: "/images/quran-hero.png",
        featured_image_alt: "Student reading tajweed rules kids",
        actionMode: "publish",
      },
      ADMIN,
    );
    assert.equal(exact67Saved.post.seo_score, 67);
    assert.equal(exact67Saved.post.status, "published");

    // Save updated version as published AND verify revision history + 301 on slug change
    const publishedRes = await saveBlogPost(
      {
        id: lowDraftRes.post.id,
        expectedRevision: lowDraftRes.post.revision,
        title: "Essential Tajweed Rules Kids Should Master First",
        slug: "tajweed-rules-kids-guide",
        excerpt: "Essential tajweed rules kids guide.",
        content_markdown: strongBody,
        seo_title: "Tajweed Rules Kids Guide for Young Beginners",
        meta_description:
          "Discover essential tajweed rules kids can learn step by step online with certified teachers at Al Kahaf Academy in live sessions.",
        focus_keyword: kw,
        featured_image_url: "/images/quran-hero.png",
        featured_image_alt: "Student learning tajweed rules kids guide online",
        actionMode: "publish",
      },
      ADMIN,
    );

    assert.equal(publishedRes.post.status, "published");
    assert.ok(publishedRes.post.seo_score >= 67);

    // Rename published post slug -> verify 301 redirect created automatically
    const renamed = await saveBlogPost(
      {
        id: publishedRes.post.id,
        expectedRevision: publishedRes.post.revision,
        title: publishedRes.post.title,
        slug: "tajweed-rules-kids-updated",
        excerpt: publishedRes.post.excerpt,
        content_markdown: publishedRes.post.content_markdown,
        seo_title: publishedRes.post.seo_title,
        meta_description: publishedRes.post.meta_description,
        focus_keyword: publishedRes.post.focus_keyword,
        featured_image_url: publishedRes.post.featured_image_url,
        featured_image_alt: publishedRes.post.featured_image_alt,
        actionMode: "publish",
      },
      ADMIN,
    );

    assert.ok(renamed.createdRedirect?.includes("/blog/tajweed-rules-kids-guide"));
    const redir = await lookupActiveRedirect("/blog/tajweed-rules-kids-guide");
    assert.equal(redir?.status_code, 301);
    assert.equal(redir?.destination_path, "/blog/tajweed-rules-kids-updated");

    // Verify revision history & restore
    const revs = await listBlogRevisions(renamed.post.id);
    assert.ok(revs.length >= 2);
    const restored = await restoreBlogRevision(renamed.post.id, revs[revs.length - 1].id, ADMIN);
    assert.equal(restored.status, "draft");

    // Verify stale revision lock (409)
    await assert.rejects(
      () =>
        saveBlogPost(
          {
            id: restored.id,
            expectedRevision: 1,
            title: "Stale Conflict Attempt",
            content_markdown: restored.content_markdown,
            actionMode: "draft",
          },
          ADMIN,
        ),
      (err) => err?.code === "STALE_REVISION" && err?.status === 409,
    );
  });
});

describe("Public blog reads", () => {
  it("returns only published card fields in the original order and keeps drafts private", async () => {
    const { post } = await saveBlogPost({
      title: "Internal preview for cache testing",
      slug: "private-cache-test",
      content_markdown: "Unreleased draft text",
      actionMode: "draft",
    }, ADMIN);
    assert.equal((await getBlogPostBySlug(post.slug, { includeUnpublished: true }))?.id, post.id);
    assert.equal(await getPublicBlogPost(post.slug), null);
    const cards = await listPublicBlogCards();
    const full = await listBlogPosts({ publishedOnly: true });
    assert.ok(cards.length > 0);
    assert.ok(!cards.some((card) => card.slug === post.slug));
    const fields = [
      "slug", "title", "excerpt", "category", "author_name", "read_time",
      "published_at", "created_at", "updated_at", "noindex",
    ];
    assert.deepEqual(cards, full.map((entry) =>
      Object.fromEntries(fields.map((field) => [field, entry[field]]))
    ));
    assert.equal((await getPublicBlogPost(cards[0].slug))?.content_markdown, full[0].content_markdown);
  });
});

describe("Scheduled Post Promotion", () => {
  it("automatically publishes a due scheduled post (>= 67% SEO score) when due", async () => {
    const kw = "noorani qaida schedule";
    const para = `Follow our ${kw} with certified teachers for kids and adults worldwide. `.repeat(10);
    const md = [
      para,
      `## How ${kw} Helps Families`,
      `${para} Book on [Free Trial](/free-trial) or explore [Courses](/courses). Source: [Sunnah](https://sunnah.com).`,
      `## Flexible Daily Timings`,
      para,
    ].join("\n\n");

    const dueIso = new Date(Date.now() - 60_000).toISOString();
    const scheduled = await saveBlogPost(
      {
        title: "Noorani Qaida Schedule for Busy Families",
        slug: "noorani-qaida-schedule-families",
        excerpt: "Structured schedules for Noorani Qaida.",
        content_markdown: md,
        seo_title: "Noorani Qaida Schedule Guide for Kids & Parents",
        meta_description:
          "Build a consistent noorani qaida schedule with live 1-on-1 tutors at Al Kahaf Academy across global timezones.",
        focus_keyword: kw,
        featured_image_url: "/images/quran-hero.png",
        featured_image_alt: "Noorani Qaida Schedule lesson online",
        scheduled_for: dueIso,
        actionMode: "schedule",
      },
      ADMIN,
    );

    assert.equal(scheduled.post.status, "scheduled");

    const previousPhase = process.env.NEXT_PHASE;
    try {
      process.env.NEXT_PHASE = "phase-production-build";
      assert.equal(await getPublicBlogPost(scheduled.post.slug), null);
      assert.ok(!(await listPublicBlogCards()).some((card) => card.slug === scheduled.post.slug));
    } finally {
      if (previousPhase === undefined) delete process.env.NEXT_PHASE;
      else process.env.NEXT_PHASE = previousPhase;
    }

    const livePost = await getPublicBlogPost(scheduled.post.slug);
    assert.equal(livePost?.status, "published");
    assert.ok((await listPublicBlogCards()).some((card) => card.slug === livePost.slug));
    assert.deepEqual(await promoteDueScheduledPosts(), []);
  });
});

describe("Readability Engine & Unavailable Checks", () => {
  it("evaluates English readability and marks linguistics unavailable for Arabic/short text", () => {
    const ar = evaluateReadability({
      contentMarkdown: "## مقدمة\n\nتعلم القرآن الكريم بالتجويد مع معلمين مجازين عبر الإنترنت بسهولة.",
    });
    assert.equal(ar.language, "other");
    assert.equal(
      ar.checks.find((c) => c.id === "passive_voice")?.status,
      "unavailable",
    );

    const enText = [
      "## Helping Children Love Recitation",
      "First, set a calm 30-minute daily window after school. Next, sit near your child for the opening week so confidence builds steadily.",
      "Moreover, short daily sessions work better than long weekend classes because memory strengthens through repetition. For example, reading five lines daily creates real fluency.",
    ].join("\n\n");
    const enRes = evaluateReadability({ contentMarkdown: enText });
    assert.equal(enRes.language, "en");
    assert.notEqual(
      enRes.checks.find((c) => c.id === "flesch" || c.id === "reading_difficulty")?.status,
      "unavailable",
    );
  });
});

describe("SSRF Protection in External Link Checker", () => {
  it("blocks localhost, private IPs, metadata IPs, and external redirects targeting private hosts", async () => {
    assert.equal(isPrivateOrReservedIp("127.0.0.1"), true);
    assert.equal(isPrivateOrReservedIp("169.254.169.254"), true);
    assert.equal(isPrivateOrReservedIp("::1"), true);
    assert.equal(isPrivateOrReservedIp("::ffff:10.0.0.1"), true);
    assert.equal(isPrivateOrReservedIp("93.184.216.34"), false);

    const directLocal = await checkExternalUrlSafely("http://127.0.0.1:3000/admin");
    assert.equal(directLocal.status, "blocked");

    const redirectToPrivate = await checkExternalUrlSafely(
      "https://public-example.org/out",
      {
        lookupFn: async (host) => {
          if (host === "public-example.org") {
            return [{ address: "93.184.216.34", family: 4 }];
          }
          return [{ address: "192.168.1.10", family: 4 }];
        },
        fetchImpl: async () =>
          new Response(null, {
            status: 302,
            headers: { location: "http://internal-router.home/secret" },
          }),
      },
    );
    assert.equal(redirectToPrivate.status, "blocked");
    assert.match(redirectToPrivate.error_message || "", /private|local/i);
  });
});

describe("CMS Page Optimistic Concurrency & Media WebP + In-Use Delete Guard", () => {
  it("converts uploaded PNG to WebP, blocks delete while referenced on CMS page, and allows delete after unlink", async () => {
    // 1x1 valid PNG buffer
    const png1x1 = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
      "base64",
    );

    const fakeUpload = Buffer.from("not-an-image-exe-mz");
    await assert.rejects(
      () =>
        uploadMediaAsset({
          buffer: fakeUpload,
          originalFilename: "bad.png",
          admin: ADMIN,
        }),
      (err) => err?.code === "INVALID_IMAGE",
    );

    const uploaded = await uploadMediaAsset({
      buffer: png1x1,
      originalFilename: "test-badge.png",
      altText: "Test sanctuary thumbnail badge",
      admin: ADMIN,
    });
    assert.equal(uploaded.mime_type, "image/webp");

    // Reference asset inside about CMS page
    const aboutPage = await getCmsPageBySlug("about");
    assert.ok(aboutPage);
    const updatedAbout = await updateCmsPage(
      {
        slug: "about",
        expectedRevision: aboutPage.revision,
        hero_image_url: uploaded.public_url,
        hero_image_alt: "Updated about image",
      },
      ADMIN,
    );

    // Must reject stale revision
    await assert.rejects(
      () =>
        updateCmsPage(
          {
            slug: "about",
            expectedRevision: aboutPage.revision,
            h1: "Outdated revision edit",
          },
          ADMIN,
        ),
      (err) => err?.code === "STALE_REVISION" && err?.status === 409,
    );

    // Must block delete while referenced
    await assert.rejects(
      () => deleteMediaAsset(uploaded.id),
      (err) => err?.code === "MEDIA_IN_USE" && err?.status === 409,
    );

    // Unlink and verify delete now succeeds
    await updateCmsPage(
      {
        slug: "about",
        expectedRevision: updatedAbout.revision,
        hero_image_url: "/images/islamic-academy-hall.png",
      },
      ADMIN,
    );
    await deleteMediaAsset(uploaded.id);
  });
});
