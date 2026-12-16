export type { SafeAdminUser } from "@/lib/crm-types";

export type CmsTemplateType =
  | "home"
  | "standard"
  | "country"
  | "audience"
  | "course"
  | "pricing"
  | "faq"
  | "blog-index";

export interface CmsPageSeo {
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  canonicalUrl: string;
  ogImage: string;
  noindex: boolean;
  schemaType?: "WebPage" | "Organization" | "FAQPage" | "Course";
}

export interface CmsPageRecord {
  id: string;
  slug: string;
  route_path: string;
  title: string;
  template_type: CmsTemplateType;
  is_published: boolean;
  h1: string;
  subtitle: string;
  hero_badge: string;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
  hero_image_url: string;
  hero_image_alt: string;
  sections: Record<string, string>;
  seo: CmsPageSeo;
  seo_score: number;
  readability_score: number;
  revision: number;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export type BlogPostStatus = "draft" | "published" | "scheduled";

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPostRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_markdown: string;
  featured_image_url: string;
  featured_image_alt: string;
  featured_image_caption: string;
  author_name: string;
  author_role: string;
  reviewer_name: string;
  category: string;
  tags: string[];
  faqs: BlogFaqItem[];
  key_takeaways: string[];
  related_course_slug: string;
  related_course_title: string;
  status: BlogPostStatus;
  published_at: string | null;
  scheduled_for: string | null;
  word_count: number;
  read_time_minutes: number;
  read_time: string;
  seo_title: string;
  meta_description: string;
  focus_keyword: string;
  secondary_keywords: string[];
  canonical_url: string;
  og_image: string;
  noindex: boolean;
  seo_score: number;
  readability_score: number;
  seo_snapshot: SeoAnalysisResult | null;
  revision: number;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface BlogRevisionRecord {
  id: string;
  post_id: string;
  revision_number: number;
  title: string;
  slug: string;
  status: BlogPostStatus;
  seo_score: number;
  snapshot: Partial<BlogPostRecord>;
  change_summary: string;
  author_id: string | null;
  author_name: string;
  created_at: string;
}

export interface SeoRedirectRecord {
  id: string;
  source_path: string;
  destination_path: string;
  status_code: 301 | 302 | 307 | 308;
  is_active: boolean;
  reason: string;
  hit_count: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaVariant {
  url: string;
  storage_path: string;
  width: number;
  height: number;
  size_bytes: number;
}

export interface MediaUsageRef {
  type: "page" | "blog";
  id: string;
  title: string;
  path: string;
  field: string;
}

export interface MediaAssetRecord {
  id: string;
  filename: string;
  original_filename: string;
  storage_backend: "local" | "supabase";
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  width: number;
  height: number;
  alt_text: string;
  caption: string;
  variants: Record<string, MediaVariant>;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  usage_count?: number;
  used_in?: MediaUsageRef[];
}

export interface SeoCheckItem {
  id: string;
  label: string;
  category: string;
  status: "pass" | "warn" | "fail" | "unavailable" | "advisory";
  weight: number;
  earned: number;
  message: string;
  fix?: string;
}

export interface SeoAnalysisResult {
  score: number;
  publishThreshold: number;
  canPublish: boolean;
  statusLabel: "Strong" | "Needs Improvement" | "Blocked for Publishing";
  editorialDisclaimer: string;
  summary: string;
  checks: SeoCheckItem[];
  metrics: {
    seoTitleLength: number;
    metaDescriptionLength: number;
    wordCount: number;
    h1Count: number;
    subheadingsCount: number;
    internalLinkCount: number;
    externalLinkCount: number;
    imageCount: number;
    missingAltCount: number;
    focusKeywordCount: number;
    focusKeywordDensity: number;
    duplicateKeywordsInContent: number;
  };
}

export interface ReadabilityAnalysisResult {
  score: number;
  statusLabel: "Easy to Read" | "Moderate" | "Needs Simplification";
  editorialDisclaimer: string;
  summary: string;
  language: "en" | "other";
  checks: SeoCheckItem[];
  metrics: {
    wordCount: number;
    sentenceCount: number;
    paragraphCount: number;
    avgSentenceLength: number;
    longSentencePct: number;
    longParagraphCount: number;
    passiveVoicePct: number | null;
    transitionWordPct: number | null;
    fleschReadingEase: number | null;
    fleschKincaidGrade: number | null;
    topRepeatedWords: Array<{ word: string; count: number; pct: number }>;
  };
}

export interface ExternalLinkStatusRecord {
  id: string;
  url: string;
  status: "pending" | "ok" | "broken" | "blocked" | "error";
  http_status: number | null;
  final_url: string | null;
  error_message: string | null;
  checked_at: string | null;
}

export interface InternalLinkSuggestion {
  targetType: "page" | "blog";
  targetId: string;
  title: string;
  url: string;
  anchorText: string;
  reason: string;
  relevanceScore: number;
}

export interface TechnicalSeoIssue {
  id: string;
  severity: "critical" | "warning" | "info";
  code: string;
  title: string;
  description: string;
  affectedUrl: string;
  editUrl: string | null;
  sourceType: "page" | "blog" | "redirect" | "system";
}

export interface TechnicalSeoAuditReport {
  healthScore: number;
  checkedAt: string;
  cached: boolean;
  stats: {
    totalPages: number;
    totalBlogs: number;
    publishedBlogs: number;
    draftBlogs: number;
    scheduledBlogs: number;
    activeRedirects: number;
    orphanPages: number;
    brokenLinks: number;
    pendingExternalLinks: number;
    sitemapCount: number;
    criticalIssues: number;
    warningIssues: number;
    infoIssues: number;
  };
  issues: TechnicalSeoIssue[];
  externalLinks: ExternalLinkStatusRecord[];
  orphanUrls: Array<{ title: string; url: string; editUrl: string }>;
}
