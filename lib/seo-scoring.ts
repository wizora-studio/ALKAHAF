import { countOccurrences, pageWords } from "@/lib/keyword-metrics";
import type { SeoAnalysisResult, SeoCheckItem } from "@/lib/cms-types";
import { extractMarkdownFeatures, slugify } from "@/lib/rich-text";

export const BLOG_PUBLISH_MIN_SEO_SCORE = 67;
export const BLOG_BLOCK_MAX_SEO_SCORE = 66;

export const SEO_EDITORIAL_DISCLAIMER =
  "SEO scores are deterministic editorial guidance to help improve structure, clarity, and search readiness. They do not guarantee search rankings.";

export const SEO_SCORE_WEIGHTS = {
  focus_keyword_defined: 5,
  seo_title_length: 8,
  meta_description_length: 8,
  focus_in_title_h1: 8,
  focus_in_description: 6,
  focus_in_slug: 5,
  slug_readability: 4,
  focus_in_intro: 6,
  focus_in_subheadings: 6,
  keyword_density: 6,
  single_h1: 7,
  heading_order: 5,
  content_length: 8,
  image_alt_text: 6,
  internal_links: 5,
  external_links: 3,
  link_health: 2,
  duplicate_metadata: 2,
} as const;

export interface SeoEvaluationInput {
  entityType: "blog" | "page";
  slug: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords?: string[];
  contentMarkdown?: string;
  plainContentOverride?: string;
  headingLevels?: number[];
  subheadingsOverride?: string[];
  internalLinksCountOverride?: number;
  externalLinksCountOverride?: number;
  images?: Array<{ src?: string; alt?: string }>;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
  brokenLinksCount?: number;
  publishedRoutes?: string[];
  internalPaths?: string[];
  missingAnchors?: string[];
  duplicateTitleCount?: number;
  duplicateDescriptionCount?: number;
  renderedH1CountOverride?: number;
}

function isMeaningfulAlt(alt: string | undefined): boolean {
  const clean = String(alt || "").trim();
  if (clean.length < 5) return false;
  if (/^(image|img|photo|picture|dsc_?\d+|\d+\.(webp|png|jpe?g))$/i.test(clean)) {
    return false;
  }
  return true;
}

export function evaluateSeoScore(input: SeoEvaluationInput): SeoAnalysisResult {
  const isBlog = input.entityType === "blog";
  const features = extractMarkdownFeatures(input.contentMarkdown || "");
  const plainText = (input.plainContentOverride || features.plainText || "").trim();
  const wordCount = input.headingLevels ? pageWords(plainText).length : plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;

  const focus = String(input.focusKeyword || "").trim();
  const focusLower = focus.toLowerCase();
  const focusTokens = focusLower
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  const seoTitle = String(input.seoTitle || (isBlog ? input.h1 : "") || "").trim();
  const metaDesc = String(input.metaDescription || "").trim();
  const h1 = String(input.h1 || "").trim();
  const slug = String(input.slug || "").trim();
  const intro = features.introText || plainText.split(/\s+/).slice(0, 120).join(" ");
  const subheadings =
    input.subheadingsOverride && input.subheadingsOverride.length > 0
      ? input.subheadingsOverride
      : features.headings.map((h) => h.text);

  const h1Count =
    input.renderedH1CountOverride !== undefined
      ? input.renderedH1CountOverride
      : (h1 ? 1 : 0) + (isBlog ? features.h1OccurrencesInBody : 0);

  const internalLinkCount =
    input.internalLinksCountOverride ?? features.internalLinks.length;
  const externalLinkCount =
    input.externalLinksCountOverride ?? features.externalLinks.length;

  const collectedImages: Array<{ src: string; alt: string }> = [];
  if (input.featuredImageUrl?.trim()) {
    collectedImages.push({
      src: input.featuredImageUrl.trim(),
      alt: (input.featuredImageAlt || "").trim(),
    });
  }
  for (const img of input.images || []) {
    if (img?.src?.trim()) {
      collectedImages.push({ src: img.src.trim(), alt: (img.alt || "").trim() });
    }
  }
  for (const img of features.images) {
    collectedImages.push({ src: img.src, alt: img.alt });
  }
  const missingAltCount = collectedImages.filter((i) => !isMeaningfulAlt(i.alt)).length;

  const secondary = (input.secondaryKeywords || [])
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  const hasDuplicateKeywordsInInput =
    new Set(secondary).size !== secondary.length ||
    (Boolean(focusLower) && secondary.includes(focusLower));

  const focusCountInContent = focusLower ? countOccurrences(plainText, focusLower) : 0;
  const focusWordSpan = Math.max(1, focusLower.split(/\s+/).filter(Boolean).length);
  const focusKeywordDensity =
    wordCount > 0 ? Number((((focusCountInContent * focusWordSpan) / wordCount) * 100).toFixed(2)) : 0;

  const checks: SeoCheckItem[] = [];

  // 1. Focus keyword defined
  checks.push({
    id: "focus_keyword_defined",
    label: "Focus keyword selected",
    category: "Keywords",
    status: focus.length >= 2 ? "pass" : "fail",
    weight: SEO_SCORE_WEIGHTS.focus_keyword_defined,
    earned: focus.length >= 2 ? SEO_SCORE_WEIGHTS.focus_keyword_defined : 0,
    message:
      focus.length >= 2
        ? `Target focus keyword is "${focus}".`
        : "No focus keyword set yet.",
    fix:
      focus.length >= 2
        ? undefined
        : "Enter a specific 2–5 word focus keyword phrase describing the main search intent.",
  });

  // 2. SEO title length
  const titleLen = seoTitle.length;
  const titleIdeal = titleLen >= 40 && titleLen <= 60;
  const titleAcceptable = titleLen >= 25 && titleLen <= 68;
  checks.push({
    id: "seo_title_length",
    label: "SEO title length",
    category: "Metadata",
    status: titleIdeal ? "pass" : titleAcceptable ? "warn" : "fail",
    weight: SEO_SCORE_WEIGHTS.seo_title_length,
    earned: titleIdeal
      ? SEO_SCORE_WEIGHTS.seo_title_length
      : titleAcceptable
        ? Math.round(SEO_SCORE_WEIGHTS.seo_title_length / 2)
        : 0,
    message: `SEO title is ${titleLen} characters (recommended 40–60 characters).`,
    fix: titleIdeal
      ? undefined
      : titleLen < 40
        ? "Expand the SEO title to 40–60 characters with clear topical context."
        : "Trim the SEO title to 60 characters or fewer so Google does not truncate it.",
  });

  // 3. Meta description length
  const descLen = metaDesc.length;
  const descIdeal = descLen >= 120 && descLen <= 160;
  const descAcceptable = descLen >= 80 && descLen <= 175;
  checks.push({
    id: "meta_description_length",
    label: "Meta description length",
    category: "Metadata",
    status: descIdeal ? "pass" : descAcceptable ? "warn" : "fail",
    weight: SEO_SCORE_WEIGHTS.meta_description_length,
    earned: descIdeal
      ? SEO_SCORE_WEIGHTS.meta_description_length
      : descAcceptable
        ? Math.round(SEO_SCORE_WEIGHTS.meta_description_length / 2)
        : 0,
    message: `Meta description is ${descLen} characters (recommended 120–160 characters).`,
    fix: descIdeal
      ? undefined
      : descLen < 120
        ? "Write a compelling 120–160 character meta description summarizing the benefit and CTA."
        : "Shorten the meta description below 160 characters.",
  });

  // 4. Focus keyword in SEO title & H1
  if (!focus) {
    checks.push({
      id: "focus_in_title_h1",
      label: "Focus keyword in SEO title & H1",
      category: "Keywords",
      status: "fail",
      weight: SEO_SCORE_WEIGHTS.focus_in_title_h1,
      earned: 0,
      message: "Cannot verify title & H1 alignment until a focus keyword is entered.",
      fix: "Set a focus keyword and include it naturally in both your SEO title and H1 heading.",
    });
  } else {
    const inTitle = countOccurrences(seoTitle, focusLower) > 0;
    const inH1 = countOccurrences(h1, focusLower) > 0;
    const earned = inTitle && inH1 ? 8 : inTitle || inH1 ? 4 : 0;
    checks.push({
      id: "focus_in_title_h1",
      label: "Focus keyword in SEO title & H1",
      category: "Keywords",
      status: inTitle && inH1 ? "pass" : inTitle || inH1 ? "warn" : "fail",
      weight: SEO_SCORE_WEIGHTS.focus_in_title_h1,
      earned,
      message:
        inTitle && inH1
          ? "Focus keyword appears in both the SEO title and rendered H1."
          : inTitle
            ? "Focus keyword appears in the SEO title, but is missing from the rendered H1."
            : inH1
              ? "Focus keyword appears in H1, but is missing from the SEO title."
              : "Focus keyword is missing from both SEO title and H1.",
      fix:
        inTitle && inH1
          ? undefined
          : "Include the exact focus keyword naturally in both the SEO title and main H1.",
    });
  }

  // 5. Focus keyword in meta description
  const inDesc = Boolean(focusLower) && countOccurrences(metaDesc, focusLower) > 0;
  checks.push({
    id: "focus_in_description",
    label: "Focus keyword in meta description",
    category: "Keywords",
    status: !focus ? "fail" : inDesc ? "pass" : "fail",
    weight: SEO_SCORE_WEIGHTS.focus_in_description,
    earned: inDesc ? SEO_SCORE_WEIGHTS.focus_in_description : 0,
    message: !focus
      ? "Set a focus keyword first."
      : inDesc
        ? "Focus keyword appears in the meta description."
        : "Focus keyword is missing from the meta description.",
    fix: inDesc
      ? undefined
      : `Add "${focus || "your focus keyword"}" naturally inside the meta description.`,
  });

  // 6. Focus keyword in slug
  const cleanSlug = slug.replace(/^\/+/, "").toLowerCase();
  const isHomepage = cleanSlug === "" || cleanSlug === "home";
  const allFocusSlugHit =
    isHomepage ||
    (focusTokens.length > 0 && focusTokens.every((t) => cleanSlug.includes(t)));
  const partialFocusSlugHit =
    focusTokens.length > 0 && focusTokens.some((t) => cleanSlug.includes(t));
  checks.push({
    id: "focus_in_slug",
    label: "Focus keyword in URL slug",
    category: "URL & Metadata",
    status: !focus && !isHomepage ? "fail" : allFocusSlugHit ? "pass" : partialFocusSlugHit ? "warn" : "fail",
    weight: SEO_SCORE_WEIGHTS.focus_in_slug,
    earned: isHomepage
      ? SEO_SCORE_WEIGHTS.focus_in_slug
      : !focus
        ? 0
        : allFocusSlugHit
          ? SEO_SCORE_WEIGHTS.focus_in_slug
          : partialFocusSlugHit
            ? 3
            : 0,
    message: isHomepage
      ? "Root homepage `/` uses the canonical root URL."
      : allFocusSlugHit
        ? `URL slug "${slug}" includes key focus keyword words.`
        : `URL slug "${slug}" does not clearly reflect "${focus}".`,
    fix:
      isHomepage || allFocusSlugHit
        ? undefined
        : `Use a short descriptive slug containing "${slugify(focus || h1)}".`,
  });

  // 7. Slug readability
  const slugReadable =
    isHomepage ||
    (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug.replace(/^courses\//, "")) &&
      cleanSlug.length >= 3 &&
      cleanSlug.length <= 75);
  checks.push({
    id: "slug_readability",
    label: "Clean readable URL slug",
    category: "URL & Metadata",
    status: slugReadable ? "pass" : "fail",
    weight: SEO_SCORE_WEIGHTS.slug_readability,
    earned: slugReadable ? SEO_SCORE_WEIGHTS.slug_readability : 0,
    message: slugReadable
      ? "Slug is lowercase, hyphen-separated, and concise."
      : "Slug contains invalid characters, underscores, or exceeds 75 characters.",
    fix: slugReadable
      ? undefined
      : "Keep slugs lowercase, hyphenated, and under 75 characters.",
  });

  // 8. Focus keyword in introduction
  const inIntro = Boolean(focusLower) && countOccurrences(intro, focusLower) > 0;
  checks.push({
    id: "focus_in_intro",
    label: "Focus keyword in introduction",
    category: "Keywords",
    status: !focus ? "fail" : inIntro ? "pass" : "fail",
    weight: SEO_SCORE_WEIGHTS.focus_in_intro,
    earned: inIntro ? SEO_SCORE_WEIGHTS.focus_in_intro : 0,
    message: inIntro
      ? "Focus keyword appears in the opening paragraph."
      : "Focus keyword does not appear in the opening paragraph.",
    fix: inIntro
      ? undefined
      : `Mention "${focus || "your focus keyword"}" naturally in the first paragraph.`,
  });

  // 9. Focus keyword in subheadings
  const subheadingsJoined = subheadings.join(" | ");
  const exactInSub = Boolean(focusLower) && countOccurrences(subheadingsJoined, focusLower) > 0;
  const partialInSub =
    Boolean(focusTokens.length > 0) &&
    subheadings.some((sh) =>
      focusTokens.filter((t) => countOccurrences(sh, t) > 0).length >=
      Math.max(1, Math.ceil(focusTokens.length * 0.6)),
    );
  // A page may use short navigational headings and include pricing, FAQs and
  // footer text. Repetition is optional when the main topic is already clear.
  const pageTopicClear = !isBlog && !!focus && h1Count === 1 && inIntro &&
    countOccurrences(seoTitle, focus) > 0 && countOccurrences(h1, focus) > 0;
  checks.push(pageTopicClear && subheadings.length && !exactInSub ? {
    id: "focus_in_subheadings",
    label: "Focus keyword in subheadings (H2–H3)",
    category: "Structure",
    status: "advisory",
    weight: 0,
    earned: 0,
    message: "The exact phrase is absent from H2/H3 headings. The title and H1 already identify the topic. Keep section labels descriptive.",
  } : {
    id: "focus_in_subheadings",
    label: "Focus keyword in subheadings (H2–H3)",
    category: "Structure",
    status: !focus ? "fail" : exactInSub ? "pass" : partialInSub ? "warn" : "fail",
    weight: SEO_SCORE_WEIGHTS.focus_in_subheadings,
    earned: !focus ? 0 : exactInSub ? 6 : partialInSub ? 3 : 0,
    message: exactInSub
      ? "Focus keyword appears in at least one subheading."
      : partialInSub
        ? "Key terms appear in subheadings, though not the full exact phrase."
        : "Focus keyword does not appear in any H2–H3 subheading.",
    fix: exactInSub
      ? undefined
      : `Add "${focus || "your focus keyword"}" to at least one H2 or H3 subheading.`,
  });

  // 10. Keyword density & repeated keyword check
  const goodDensity =
    Boolean(focus) && focusKeywordDensity >= 0.4 && focusKeywordDensity <= 2.5 && !hasDuplicateKeywordsInInput;
  const acceptableDensity =
    Boolean(focus) &&
    ((focusKeywordDensity > 0 && focusKeywordDensity < 0.4) ||
      (focusKeywordDensity > 2.5 && focusKeywordDensity <= 3.2)) &&
    !hasDuplicateKeywordsInInput;
  const lowPageDensity = pageTopicClear && focusCountInContent > 0 &&
    focusKeywordDensity < 0.4 && !hasDuplicateKeywordsInInput;
  checks.push(lowPageDensity ? {
    id: "keyword_density",
    label: "Keyword frequency",
    category: "Keywords",
    status: "advisory",
    weight: 0,
    earned: 0,
    message: `${focusKeywordDensity}% across the full page (${focusCountInContent} uses in ${wordCount} words). No minimum repetition target for an established page topic.`,
  } : {
    id: "keyword_density",
    label: "Keyword frequency & no keyword repetition",
    category: "Keywords",
    status: !focus
      ? "fail"
      : goodDensity
        ? "pass"
        : acceptableDensity
          ? "warn"
          : "fail",
    weight: SEO_SCORE_WEIGHTS.keyword_density,
    earned: !focus ? 0 : goodDensity ? 6 : acceptableDensity ? 3 : 0,
    message: hasDuplicateKeywordsInInput
      ? "Duplicate keywords found across focus/secondary keywords."
      : !focus
        ? "No focus keyword set."
        : `Focus keyword density is ${focusKeywordDensity}% (${focusCountInContent} uses × ${focusWordSpan} keyword words ÷ ${wordCount} words × 100). Target 0.4%–2.5%.`,
    fix:
      goodDensity && !hasDuplicateKeywordsInInput
        ? undefined
        : hasDuplicateKeywordsInInput
          ? "Remove duplicate entries between focus and secondary keywords."
          : focusKeywordDensity > 2.5
            ? "Reduce repetitive use of the focus keyword to prevent keyword stuffing."
            : "Weave the focus keyword naturally into body sections.",
  });

  // 11. Exactly one rendered H1
  const singleH1Ok = h1Count === 1;
  checks.push({
    id: "single_h1",
    label: "Exactly one rendered H1 heading",
    category: "Structure",
    status: singleH1Ok ? "pass" : "fail",
    weight: SEO_SCORE_WEIGHTS.single_h1,
    earned: singleH1Ok ? SEO_SCORE_WEIGHTS.single_h1 : 0,
    message: singleH1Ok
      ? "Exactly 1 rendered H1 heading detected."
      : h1Count === 0
        ? "Missing rendered H1 heading."
        : `Multiple (${h1Count}) H1 headings detected; keep the page title as the single H1.`,
    fix: singleH1Ok
      ? undefined
      : h1Count === 0
        ? "Provide a clear primary H1 title."
        : "Convert body `# ` H1 headings to `## ` H2 so the page renders a single H1.",
  });

  // 12. Heading hierarchy / order
  let headingOrderOk = true;
  const levels = input.headingLevels ?? features.headings.map(h => h.level);
  if (levels.length > 0) {
    let prevLevel = 1;
    for (const level of levels) {
      if (level - prevLevel > 1) {
        headingOrderOk = false;
        break;
      }
      prevLevel = level;
    }
  }
  const enoughSubheadings = isBlog ? subheadings.length >= 2 || wordCount < 250 : true;
  checks.push({
    id: "heading_order",
    label: "Logical heading hierarchy (H1 → H2 → H3)",
    category: "Structure",
    status: headingOrderOk && enoughSubheadings ? "pass" : headingOrderOk ? "warn" : "fail",
    weight: SEO_SCORE_WEIGHTS.heading_order,
    earned:
      headingOrderOk && enoughSubheadings
        ? SEO_SCORE_WEIGHTS.heading_order
        : headingOrderOk
          ? 2
          : 0,
    message:
      headingOrderOk && enoughSubheadings
        ? `Heading order is clean across ${subheadings.length} subheadings.`
        : !headingOrderOk
          ? "Heading hierarchy skips levels (e.g., jumping H1/H2 straight to H4)."
          : "Add at least 2 H2 subheadings to structure long-form content.",
    fix:
      headingOrderOk && enoughSubheadings
        ? undefined
        : "Keep heading levels sequential (H1 -> H2 -> H3 -> H4) with zero skipped levels.",
  });

  // 13. Content length
  const fullWordTarget = isBlog ? 500 : 180;
  const minWordTarget = isBlog ? 280 : 80;
  const lengthStatus =
    wordCount >= fullWordTarget ? "pass" : wordCount >= minWordTarget ? "warn" : "fail";
  checks.push({
    id: "content_length",
    label: "Content depth & word count",
    category: "Content",
    status: lengthStatus,
    weight: SEO_SCORE_WEIGHTS.content_length,
    earned:
      lengthStatus === "pass"
        ? SEO_SCORE_WEIGHTS.content_length
        : lengthStatus === "warn"
          ? 4
          : 0,
    message: `Content has ${wordCount} words (target ${fullWordTarget}+ words for thorough coverage).`,
    fix:
      lengthStatus === "pass"
        ? undefined
        : `Expand helpful explanations, examples, or FAQs to at least ${fullWordTarget} words.`,
  });

  // 14. Image alt text
  const hasAnyImage = collectedImages.length > 0;
  const allAltsOk = hasAnyImage && missingAltCount === 0;
  checks.push({
    id: "image_alt_text",
    label: "Descriptive image alt text",
    category: "Media",
    status: allAltsOk ? "pass" : hasAnyImage && missingAltCount < collectedImages.length ? "warn" : "fail",
    weight: SEO_SCORE_WEIGHTS.image_alt_text,
    earned: allAltsOk
      ? SEO_SCORE_WEIGHTS.image_alt_text
      : hasAnyImage && missingAltCount < collectedImages.length
        ? 3
        : 0,
    message: !hasAnyImage
      ? "No image or alt text found yet."
      : missingAltCount === 0
        ? `All ${collectedImages.length} image(s) have descriptive alt text.`
        : `${missingAltCount} of ${collectedImages.length} image(s) are missing meaningful alt text.`,
    fix: allAltsOk
      ? undefined
      : "Add a clear, descriptive alt attribute (>= 5 chars) to your featured/hero and inline images.",
  });

  // 15. Internal links
  const targetInternal = isBlog ? 2 : 1;
  checks.push({
    id: "internal_links",
    label: "Internal links to academy pages/guides",
    category: "Links",
    status:
      internalLinkCount >= targetInternal
        ? "pass"
        : internalLinkCount >= 1
          ? "warn"
          : "fail",
    weight: SEO_SCORE_WEIGHTS.internal_links,
    earned:
      internalLinkCount >= targetInternal
        ? SEO_SCORE_WEIGHTS.internal_links
        : internalLinkCount >= 1
          ? 2
          : 0,
    message: `Found ${internalLinkCount} internal link(s) (recommended ${targetInternal}+).`,
    fix:
      internalLinkCount >= targetInternal
        ? undefined
        : "Link naturally to relevant courses, pricing, or related blog guides (minimum 2 internal links for articles).",
  });

  // 16. External links
  checks.push({
    id: "external_links",
    label: "External links",
    category: "Links",
    status: externalLinkCount >= 1 ? "pass" : "warn",
    weight: SEO_SCORE_WEIGHTS.external_links,
    earned: externalLinkCount >= 1 ? SEO_SCORE_WEIGHTS.external_links : 0,
    message:
      externalLinkCount >= 1
        ? `Found ${externalLinkCount} external link(s). Destination quality is not assessed.`
        : "No external links found.",
    fix:
      externalLinkCount >= 1
        ? undefined
        : "Add at least 1 credible external resource link where helpful to readers.",
  });

  // 17. Link health
  const brokenLinksCount = input.brokenLinksCount ?? 0;
  if (!isBlog && input.internalPaths && input.publishedRoutes) {
    const known = new Set(input.publishedRoutes);
    const unknown = input.internalPaths.filter(path => !known.has(path === "/enroll" ? "/admissions" : path));
    const missing = input.missingAnchors ?? [];
    const broken = missing.length > 0 || brokenLinksCount > 0;
    const message = [
      `${input.internalPaths.length - unknown.length} of ${input.internalPaths.length} distinct internal paths match published CMS routes.`,
      missing.length ? "Missing on-page targets: " + missing.join(", ") : "",
      unknown.length ? "Unconfirmed routes (check redirects or posts): " + unknown.join(", ") : "",
      brokenLinksCount ? `${brokenLinksCount} reported broken links.` : "",
      "External destinations and anchors on other pages require a separate check.",
    ].filter(Boolean).join(" ");
    checks.push({
      id: "link_health",
      label: "Internal routes and on-page anchors",
      category: "Links",
      status: broken ? "fail" : unknown.length ? "warn" : "pass",
      weight: SEO_SCORE_WEIGHTS.link_health,
      earned: broken || unknown.length ? 0 : SEO_SCORE_WEIGHTS.link_health,
      message,
    });
  } else {
    const unverified = !!input.headingLevels && input.brokenLinksCount === undefined;
    checks.push({
      id: "link_health",
      label: "Link health",
      category: "Links",
      status: unverified ? "warn" : brokenLinksCount === 0 ? "pass" : "fail",
      weight: SEO_SCORE_WEIGHTS.link_health,
      earned: !unverified && brokenLinksCount === 0 ? SEO_SCORE_WEIGHTS.link_health : 0,
      message: unverified ? "Link destinations have not been checked." :
        brokenLinksCount === 0
          ? "Zero broken links flagged in this content."
          : `${brokenLinksCount} broken or unreachable link(s) detected.`,
      fix: brokenLinksCount ? "Fix or remove broken URLs highlighted in the audit." : undefined,
    });
  }

  // 18. Duplicate metadata
  const dupTitles = input.duplicateTitleCount ?? 0;
  const dupDesc = input.duplicateDescriptionCount ?? 0;
  const dupOk = dupTitles === 0 && dupDesc === 0;
  checks.push({
    id: "duplicate_metadata",
    label: "Unique SEO title & meta description",
    category: "Metadata",
    status: dupOk ? "pass" : "fail",
    weight: SEO_SCORE_WEIGHTS.duplicate_metadata,
    earned: dupOk ? SEO_SCORE_WEIGHTS.duplicate_metadata : 0,
    message: dupOk
      ? "No duplicates found in the records compared."
      : `Duplicate metadata detected (${dupTitles} matching titles, ${dupDesc} matching descriptions).`,
    fix: dupOk
      ? undefined
      : "Rewrite the SEO title or meta description so it is unique across all pages and posts.",
  });

  const available = checks.reduce((sum, item) => sum + item.weight, 0);
  const earned = checks.reduce((sum, item) => sum + item.earned, 0);
  const score = available ? Math.round(100 * earned / available) : 0;
  const canPublish = !isBlog || score >= BLOG_PUBLISH_MIN_SEO_SCORE;
  const statusLabel: SeoAnalysisResult["statusLabel"] =
    isBlog && score <= BLOG_BLOCK_MAX_SEO_SCORE
      ? "Blocked for Publishing"
      : score >= 80
        ? "Strong"
        : "Needs Improvement";

  const summary =
    !isBlog
      ? `Page SEO score: ${score}%. This editorial score does not determine indexing or publishing.`
      : !canPublish
      ? `SEO score is ${score}%. Publishing and scheduling are blocked until the score reaches at least ${BLOG_PUBLISH_MIN_SEO_SCORE}% (${BLOG_PUBLISH_MIN_SEO_SCORE - score} points needed). Draft saves remain enabled.`
      : score >= 80
        ? `Strong SEO score (${score}%). Ready for search engines and readers.`
        : `SEO score is ${score}%. Eligible to publish (${BLOG_PUBLISH_MIN_SEO_SCORE}%+), though a few quick wins remain.`;

  return {
    score,
    publishThreshold: BLOG_PUBLISH_MIN_SEO_SCORE,
    canPublish,
    statusLabel,
    editorialDisclaimer: SEO_EDITORIAL_DISCLAIMER,
    summary,
    checks,
    metrics: {
      seoTitleLength: titleLen,
      metaDescriptionLength: descLen,
      wordCount,
      h1Count,
      subheadingsCount: subheadings.length,
      internalLinkCount,
      externalLinkCount,
      imageCount: collectedImages.length,
      missingAltCount,
      focusKeywordCount: focusCountInContent,
      focusKeywordDensity,
      duplicateKeywordsInContent: hasDuplicateKeywordsInInput ? 1 : 0,
    },
  };
}
