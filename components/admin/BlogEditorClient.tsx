"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Send,
  Clock,
  Eye,
  Heading2,
  Heading3,
  Heading4,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Table,
  Link2,
  Image as ImageIcon,
  History,
  RotateCcw,
  Sparkles,
  Check,
  AlertOctagon,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  ExpandableChecksPanel,
  SerpAndSocialPreview,
} from "@/components/admin/AdminSharedWidgets";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { PageSpeedPanel } from "./PageSpeedPanel";
import { RichMarkdownContent } from "@/components/blog/RichMarkdownContent";
import { adminHref } from "@/lib/admin-routes";
import type {
  BlogFaqItem,
  BlogPostRecord,
  BlogRevisionRecord,
  InternalLinkSuggestion,
} from "@/lib/cms-types";
import { evaluateReadability } from "@/lib/readability";
import {
  extractMarkdownFeatures,
  sanitizeHref,
  slugify,
} from "@/lib/rich-text";
import {
  BLOG_PUBLISH_MIN_SEO_SCORE,
  evaluateSeoScore,
} from "@/lib/seo-scoring";

interface DraftBlogForm {
  title: string;
  slug: string;
  excerpt: string;
  content_markdown: string;
  featured_image_url: string;
  featured_image_alt: string;
  featured_image_caption: string;
  author_name: string;
  author_role: string;
  reviewer_name: string;
  category: string;
  tagsText: string;
  related_course_slug: string;
  related_course_title: string;
  key_takeaways: string[];
  faqs: BlogFaqItem[];
  seo_title: string;
  meta_description: string;
  focus_keyword: string;
  secondaryKeywordsText: string;
  canonical_url: string;
  og_image: string;
  noindex: boolean;
  scheduled_for: string;
}

function toLocalDatetimeValue(iso: string | null): string {
  if (!iso) {
    const dt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  }
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function toInitialForm(post: BlogPostRecord | null): DraftBlogForm {
  if (!post) {
    return {
      title: "",
      slug: "",
      excerpt: "",
      content_markdown: "## Introduction\n\nWrite your article introduction here.",
      featured_image_url: "/images/quran-hero.png",
      featured_image_alt: "",
      featured_image_caption: "",
      author_name: "Al Kahaf Editorial Team",
      author_role: "Senior Quran & Tajweed Curriculum Team",
      reviewer_name: "Certified Shariah & Tajweed Faculty",
      category: "Tajweed & Recitation",
      tagsText: "",
      related_course_slug: "tajweed",
      related_course_title: "Quran with Tajweed Course",
      key_takeaways: [],
      faqs: [],
      seo_title: "",
      meta_description: "",
      focus_keyword: "",
      secondaryKeywordsText: "",
      canonical_url: "",
      og_image: "",
      noindex: false,
      scheduled_for: toLocalDatetimeValue(null),
    };
  }
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    content_markdown: post.content_markdown,
    featured_image_url: post.featured_image_url,
    featured_image_alt: post.featured_image_alt,
    featured_image_caption: post.featured_image_caption,
    author_name: post.author_name,
    author_role: post.author_role,
    reviewer_name: post.reviewer_name,
    category: post.category,
    tagsText: post.tags.join(", "),
    related_course_slug: post.related_course_slug,
    related_course_title: post.related_course_title,
    key_takeaways: post.key_takeaways,
    faqs: post.faqs,
    seo_title: post.seo_title,
    meta_description: post.meta_description,
    focus_keyword: post.focus_keyword,
    secondaryKeywordsText: post.secondary_keywords.join(", "),
    canonical_url: post.canonical_url,
    og_image: post.og_image,
    noindex: post.noindex,
    scheduled_for: toLocalDatetimeValue(post.scheduled_for),
  };
}

export default function BlogEditorClient({
  initialPost,
  initialRevisions = [],
  initialSuggestions = [],
  peerPostsMeta = [],
}: {
  initialPost: BlogPostRecord | null;
  initialRevisions?: BlogRevisionRecord[];
  initialSuggestions?: InternalLinkSuggestion[];
  peerPostsMeta?: Array<{ id: string; seo_title: string; meta_description: string }>;
}) {
  const router = useRouter();
  const [savedPost, setSavedPost] = useState<BlogPostRecord | null>(initialPost);
  const [form, setForm] = useState<DraftBlogForm>(() => toInitialForm(initialPost));
  const [slugLocked, setSlugLocked] = useState<boolean>(Boolean(initialPost?.slug));
  const [createRedirect, setCreateRedirect] = useState(true);
  const [revisions, setRevisions] = useState<BlogRevisionRecord[]>(initialRevisions);
  const [suggestions, setSuggestions] = useState<InternalLinkSuggestion[]>(initialSuggestions);
  const [editorMode, setEditorMode] = useState<"write" | "preview" | "split">("write");
  const [saving, setSaving] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>("");
  const [serverBlockError, setServerBlockError] = useState<string[] | null>(null);
  const [showRevisions, setShowRevisions] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<"featured" | "inline" | null>(null);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkTextInput, setLinkTextInput] = useState("");
  const [linkUrlInput, setLinkUrlInput] = useState("/courses/tajweed");

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastSavedSnapshotRef = useRef<string>(JSON.stringify(toInitialForm(initialPost)));
  const savedPostRef = useRef<BlogPostRecord | null>(initialPost);
  savedPostRef.current = savedPost;
  const formRef = useRef<DraftBlogForm>(form);
  formRef.current = form;
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightSaveRef = useRef<Promise<void> | null>(null);

  const updateForm = (patch: Partial<DraftBlogForm>) => {
    setForm((prev) => {
      const next = { ...prev, ...patch };
      if (patch.title !== undefined && !slugLocked) {
        next.slug = slugify(patch.title);
      }
      if (
        next.slug !== prev.slug &&
        patch.canonical_url === undefined &&
        (!prev.canonical_url.trim() ||
          prev.canonical_url.trim() ===
            `https://www.alkahafacademy.com/blog/${prev.slug}`)
      ) {
        next.canonical_url = `https://www.alkahafacademy.com/blog/${next.slug}`;
      }
      return next;
    });
  };

  // Debounced live SEO, readability & feature evaluation
  const features = useMemo(
    () => extractMarkdownFeatures(form.content_markdown),
    [form.content_markdown],
  );

  const seoResult = useMemo(() => {
    const seoTitle = form.seo_title.trim() || form.title.trim();
    const metaDesc = form.meta_description.trim() || form.excerpt.trim();
    const dupTitleCount = peerPostsMeta.filter(
      (p) =>
        p.id !== savedPost?.id &&
        seoTitle &&
        p.seo_title.toLowerCase() === seoTitle.toLowerCase(),
    ).length;
    const dupDescCount = peerPostsMeta.filter(
      (p) =>
        p.id !== savedPost?.id &&
        metaDesc &&
        p.meta_description.toLowerCase() === metaDesc.toLowerCase(),
    ).length;

    return evaluateSeoScore({
      entityType: "blog",
      slug: form.slug || slugify(form.title),
      h1: form.title,
      seoTitle,
      metaDescription: metaDesc,
      focusKeyword: form.focus_keyword,
      secondaryKeywords: form.secondaryKeywordsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      contentMarkdown: form.content_markdown,
      featuredImageUrl: form.featured_image_url,
      featuredImageAlt: form.featured_image_alt,
      duplicateTitleCount: dupTitleCount,
      duplicateDescriptionCount: dupDescCount,
    });
  }, [form, peerPostsMeta, savedPost?.id]);

  const readabilityResult = useMemo(
    () =>
      evaluateReadability({
        entityType: "blog",
        contentMarkdown: form.content_markdown,
        focusKeyword: form.focus_keyword,
      }),
    [form.content_markdown, form.focus_keyword],
  );

  const isDirty = useMemo(
    () => JSON.stringify(form) !== lastSavedSnapshotRef.current,
    [form],
  );

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const buildPayload = useCallback(
    (actionMode: "draft" | "autosave" | "publish" | "schedule") => {
      const f = formRef.current;
      const latestSaved = savedPostRef.current;
      return {
        expectedRevision: latestSaved?.revision,
        title: f.title,
        slug: f.slug || slugify(f.title),
        excerpt: f.excerpt,
        content_markdown: f.content_markdown,
        featured_image_url: f.featured_image_url,
        featured_image_alt: f.featured_image_alt,
        featured_image_caption: f.featured_image_caption,
        author_name: f.author_name,
        author_role: f.author_role,
        reviewer_name: f.reviewer_name,
        category: f.category,
        tags: f.tagsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        related_course_slug: f.related_course_slug,
        related_course_title: f.related_course_title,
        key_takeaways: f.key_takeaways.filter((k) => k.trim()),
        faqs: f.faqs.filter((item) => item.question.trim() && item.answer.trim()),
        actionMode,
        scheduled_for:
          actionMode === "schedule" && f.scheduled_for
            ? new Date(f.scheduled_for).toISOString()
            : null,
        seo_title: f.seo_title,
        meta_description: f.meta_description,
        focus_keyword: f.focus_keyword,
        secondary_keywords: f.secondaryKeywordsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        canonical_url: f.canonical_url,
        og_image: f.og_image,
        noindex: f.noindex,
        createRedirectOnSlugChange: createRedirect,
      };
    },
    [createRedirect],
  );

  const submitSave = useCallback(
    async (actionMode: "draft" | "autosave" | "publish" | "schedule") => {
      if (!formRef.current.title.trim()) {
        if (actionMode !== "autosave") {
          toast.error("Article title (H1) is required.");
        }
        return;
      }

      if (actionMode !== "autosave") {
        if (autosaveTimerRef.current) {
          clearTimeout(autosaveTimerRef.current);
          autosaveTimerRef.current = null;
        }
        if (inFlightSaveRef.current) {
          await inFlightSaveRef.current.catch(() => {});
        }
        setSaving(true);
        setServerBlockError(null);
      } else if (inFlightSaveRef.current) {
        return;
      }

      const execPromise = (async () => {
        try {
          const latestSaved = savedPostRef.current;
          const endpoint = latestSaved
            ? `/api/admin/blogs/${latestSaved.id}`
            : "/api/admin/blogs";
          const method = latestSaved ? "PUT" : "POST";
          const res = await fetch(endpoint, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(buildPayload(actionMode)),
          });
          const data = await res.json();

          if (!res.ok) {
            if (actionMode !== "autosave") {
              const reasons = Array.isArray(data?.details?.blockingReasons)
                ? (data.details.blockingReasons as string[])
                : [data.error || "Unable to save article."];
              setServerBlockError(reasons);
              toast.error(data.error || "Save blocked.");
            }
            return;
          }

          const nextPost = data.post as BlogPostRecord;
          savedPostRef.current = nextPost;
          setSavedPost(nextPost);
          if (Array.isArray(data.revisions)) setRevisions(data.revisions);
          lastSavedSnapshotRef.current = JSON.stringify(formRef.current);

          if (actionMode === "autosave") {
            setAutosaveStatus(`Autosaved at ${new Date().toLocaleTimeString()}`);
          } else {
            setAutosaveStatus("");
            if (data.createdRedirect) {
              toast.success(`Saved! Created 301 redirect: ${data.createdRedirect}`);
            } else if (actionMode === "publish") {
              toast.success("Article published live!");
            } else if (actionMode === "schedule") {
              toast.success("Article scheduled for automatic publishing!");
            } else {
              toast.success("Draft saved.");
            }
            if (!initialPost) {
              router.replace(adminHref(`/blogs/${nextPost.id}`));
            }
          }
        } catch {
          if (actionMode !== "autosave") toast.error("Network error saving article.");
        } finally {
          inFlightSaveRef.current = null;
          if (actionMode !== "autosave") setSaving(false);
        }
      })();

      inFlightSaveRef.current = execPromise;
      await execPromise;
    },
    [buildPayload, initialPost, router],
  );

  // Debounced autosave for existing drafts
  useEffect(() => {
    if (!savedPost || !isDirty || !form.title.trim() || saving) return;
    // Autosave only for draft edits (never auto-overwrite live status changes unexpectedly)
    const mode = savedPost.status === "draft" ? "autosave" : null;
    if (!mode) return;
    autosaveTimerRef.current = setTimeout(() => {
      submitSave("autosave");
    }, 3500);
    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
    };
  }, [form, isDirty, savedPost, saving, submitSave]);

  const refreshSuggestions = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/seo/links/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: form.slug,
          title: form.title,
          focusKeyword: form.focus_keyword,
          contentMarkdown: form.content_markdown,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.suggestions)) {
        setSuggestions(data.suggestions);
      }
    } catch {
      // Ignore silent suggestion fetch failure
    }
  }, [form.slug, form.title, form.focus_keyword, form.content_markdown]);

  useEffect(() => {
    const t = setTimeout(refreshSuggestions, 1200);
    return () => clearTimeout(t);
  }, [refreshSuggestions]);

  function insertAtCursor(snippet: string) {
    const ta = textareaRef.current;
    if (!ta) {
      updateForm({
        content_markdown: `${form.content_markdown}\n${snippet}`.trim(),
      });
      return;
    }
    const start = ta.selectionStart ?? form.content_markdown.length;
    const end = ta.selectionEnd ?? form.content_markdown.length;
    const next =
      form.content_markdown.slice(0, start) +
      snippet +
      form.content_markdown.slice(end);
    updateForm({ content_markdown: next });
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  }

  function wrapSelection(prefix: string, suffix: string, placeholder: string) {
    const ta = textareaRef.current;
    if (!ta) {
      insertAtCursor(`${prefix}${placeholder}${suffix}`);
      return;
    }
    const start = ta.selectionStart ?? 0;
    const end = ta.selectionEnd ?? 0;
    const selected = form.content_markdown.slice(start, end) || placeholder;
    const replacement = `${prefix}${selected}${suffix}`;
    const next =
      form.content_markdown.slice(0, start) +
      replacement +
      form.content_markdown.slice(end);
    updateForm({ content_markdown: next });
  }

  async function handleRestoreRevision(revisionId: string) {
    if (!savedPost) return;
    if (!window.confirm("Restore this historical revision into your editor?")) return;
    const res = await fetch(`/api/admin/blogs/${savedPost.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restoreRevisionId: revisionId }),
    });
    const data = await res.json();
    if (!res.ok || !data.post) {
      toast.error(data.error || "Failed restoring revision.");
      return;
    }
    const restored = data.post as BlogPostRecord;
    setSavedPost(restored);
    const nextForm = toInitialForm(restored);
    setForm(nextForm);
    lastSavedSnapshotRef.current = JSON.stringify(nextForm);
    if (Array.isArray(data.revisions)) setRevisions(data.revisions);
    toast.success("Revision restored into draft.");
    setShowRevisions(false);
  }

  const isPublishBlocked = seoResult.score < BLOG_PUBLISH_MIN_SEO_SCORE;
  const slugChangedFromPublished =
    savedPost &&
    savedPost.status === "published" &&
    form.slug.trim() !== savedPost.slug;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Sticky Action Bar */}
      <div className="sticky top-0 z-30 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#EAE3D6] -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={adminHref("/blogs")}
            onClick={(e) => {
              if (isDirty && !window.confirm("Leave without saving unsaved changes?")) {
                e.preventDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13] hover:bg-[#FAF7F2]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Articles
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
                {savedPost ? `Rev ${savedPost.revision} • ${savedPost.status}` : "New Draft"}
              </span>
              {autosaveStatus && (
                <span className="text-[11px] text-emerald-700 font-medium">
                  {autosaveStatus}
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B5E55] truncate">
              {features.wordCount} words &bull; {features.readTime} &bull; SEO {seoResult.score}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedPost && (
            <>
              <button
                type="button"
                onClick={() => setShowRevisions((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13]"
              >
                <History className="w-3.5 h-3.5 text-[#9F7A38]" /> Revisions ({revisions.length})
              </button>
              <Link
                href={
                  savedPost.status === "published"
                    ? `/blog/${savedPost.slug}`
                    : adminHref(`/blogs/preview/${savedPost.id}`)
                }
                target="_blank"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13]"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </Link>
            </>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={() => submitSave("draft")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#2D1C13]/25 bg-white hover:bg-[#FAF7F2] text-xs font-bold text-[#2D1C13]"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => submitSave("publish")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow transition-all ${
              isPublishBlocked
                ? "bg-red-100 text-red-800 border border-red-300"
                : "bg-[#2D1C13] hover:bg-[#1a0a05] text-white"
            }`}
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5 text-[#C5A059]" />}
            <span>{savedPost?.status === "published" ? "Update Live" : "Publish"}</span>
          </button>
        </div>
      </div>

      {/* Publishing Gate Warning / Server Blocker Reasons */}
      {(isPublishBlocked || serverBlockError) && (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-4 text-xs text-red-900 space-y-1.5"
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertOctagon className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              Publishing Blocked (SEO Score: {seoResult.score}% — Minimum {BLOG_PUBLISH_MIN_SEO_SCORE}% Required)
            </span>
          </div>
          <p>
            Draft saves are always allowed at any SEO score. Resolve enough checklist items below to reach {BLOG_PUBLISH_MIN_SEO_SCORE}%+ before publishing or scheduling:
          </p>
          <ul className="list-disc pl-5 space-y-0.5">
            {(serverBlockError ||
              seoResult.checks
                .filter((c) => c.status === "fail" && c.fix)
                .slice(0, 5)
                .map((c) => `${c.label}: ${c.fix}`)
            ).map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Grid: Editor (Left 7 cols) + SEO & Readability Panels (Right 5 cols) */}
      <div className="grid xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 min-w-0 space-y-5">
          {/* Article Title, Slug & Excerpt */}
          <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 space-y-4 shadow-2xs">
            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Article Title (Single Rendered H1)
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateForm({ title: e.target.value })}
                placeholder="e.g. How to Teach Your Child Noorani Qaida Online"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-base font-serif font-bold text-[#2D1C13]"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  URL Slug (/blog/...)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugLocked(true);
                      updateForm({ slug: slugify(e.target.value) });
                    }}
                    placeholder="auto-generated-from-title"
                    className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSlugLocked(false);
                      updateForm({ slug: slugify(form.title) });
                    }}
                    title="Regenerate slug from title"
                    className="px-2.5 py-2 rounded-xl border border-[#EAE3D6] bg-[#FAF7F2] text-xs font-semibold"
                  >
                    Auto
                  </button>
                </div>
                {slugChangedFromPublished && (
                  <label className="flex items-center gap-2 mt-1.5 text-[11px] font-semibold text-amber-800">
                    <input
                      type="checkbox"
                      checked={createRedirect}
                      onChange={(e) => setCreateRedirect(e.target.checked)}
                    />
                    <span>Create 301 redirect from /blog/{savedPost?.slug}</span>
                  </label>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => updateForm({ category: e.target.value })}
                  placeholder="Tajweed & Recitation"
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Excerpt / Summary
              </label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => updateForm({ excerpt: e.target.value })}
                placeholder="Brief summary shown on the blog index cards..."
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
              />
            </div>

            {/* Metadata & Featured Image */}
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Author Name
                </label>
                <input
                  type="text"
                  value={form.author_name}
                  onChange={(e) => updateForm({ author_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => updateForm({ tagsText: e.target.value })}
                  placeholder="tajweed, kids, beginners"
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Related Course Slug
                </label>
                <select
                  value={form.related_course_slug}
                  onChange={(e) => updateForm({ related_course_slug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                >
                  <option value="noorani-qaida">noorani-qaida</option>
                  <option value="tajweed">tajweed</option>
                  <option value="hifz">hifz</option>
                  <option value="arabic">arabic</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAE3D6] bg-[#FAF7F2] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#2D1C13]">Featured Image</span>
                <button
                  type="button"
                  onClick={() => setMediaTarget("featured")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2D1C13] text-white text-xs font-semibold"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#C5A059]" /> Choose / Upload
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={form.featured_image_alt}
                  onChange={(e) => updateForm({ featured_image_alt: e.target.value })}
                  placeholder="Featured image alt text (required for SEO)..."
                  className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs"
                />
                <input
                  type="text"
                  value={form.featured_image_caption}
                  onChange={(e) => updateForm({ featured_image_caption: e.target.value })}
                  placeholder="Optional caption displayed under featured image..."
                  className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Rich Content Editor */}
          <div className="rounded-3xl border border-[#EAE3D6] bg-white overflow-hidden shadow-2xs">
            <div className="px-4 py-2.5 bg-[#FAF7F2] border-b border-[#EAE3D6] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n\n## New Section Heading\n")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Heading 2"
                >
                  <Heading2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n\n### Subsection Heading\n")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Heading 3"
                >
                  <Heading3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n\n#### Minor Heading\n")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Heading 4"
                >
                  <Heading4 className="w-4 h-4" />
                </button>
                <span className="w-px h-4 bg-[#EAE3D6] mx-1" />
                <button
                  type="button"
                  onClick={() => wrapSelection("**", "**", "bold text")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Bold"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection("*", "*", "italic text")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Italic"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection("<u>", "</u>", "underlined text")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Underline"
                >
                  <Underline className="w-4 h-4" />
                </button>
                <span className="w-px h-4 bg-[#EAE3D6] mx-1" />
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n- Bullet item\n- Second item\n")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Bullet List"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n1. First step\n2. Second step\n")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Numbered List"
                >
                  <ListOrdered className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertAtCursor("\n> Key scholar quote or teaching note.\n")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Blockquote"
                >
                  <Quote className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    insertAtCursor(
                      "\n| Topic | Pace | Outcome |\n| --- | --- | --- |\n| Makharij | 2–4 weeks | Accurate letter sounds |\n",
                    )
                  }
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Insert Table"
                >
                  <Table className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLinkModalOpen((v) => !v)}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Insert Link"
                >
                  <Link2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMediaTarget("inline")}
                  className="p-1.5 rounded-lg hover:bg-white text-[#2D1C13]"
                  title="Insert Inline Image"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#EAE3D6]">
                {(["write", "split", "preview"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setEditorMode(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize ${
                      editorMode === m ? "bg-[#2D1C13] text-white" : "text-[#6B5E55]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {linkModalOpen && (
              <div className="px-4 py-2.5 bg-white border-b border-[#EAE3D6] flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={linkTextInput}
                  onChange={(e) => setLinkTextInput(e.target.value)}
                  placeholder="Anchor text..."
                  className="px-2.5 py-1.5 rounded-xl border border-[#EAE3D6] text-xs min-w-[160px]"
                />
                <input
                  type="text"
                  value={linkUrlInput}
                  onChange={(e) => setLinkUrlInput(e.target.value)}
                  placeholder="/courses/tajweed or https://..."
                  className="px-2.5 py-1.5 rounded-xl border border-[#EAE3D6] text-xs font-mono min-w-[200px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const anchor = linkTextInput.trim() || "Learn more";
                    const href = sanitizeHref(linkUrlInput, "/free-trial");
                    insertAtCursor(`[${anchor}](${href})`);
                    setLinkModalOpen(false);
                    setLinkTextInput("");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#2D1C13] text-white text-xs font-bold"
                >
                  Insert Link
                </button>
              </div>
            )}

            <div
              className={`grid ${
                editorMode === "split" ? "md:grid-cols-2 divide-x divide-[#EAE3D6]" : "grid-cols-1"
              }`}
            >
              {(editorMode === "write" || editorMode === "split") && (
                <textarea
                  ref={textareaRef}
                  value={form.content_markdown}
                  onChange={(e) => updateForm({ content_markdown: e.target.value })}
                  rows={22}
                  placeholder="Write H2–H4 headings (##, ###, ####), paragraphs, bullet lists, tables, and links..."
                  className="w-full p-5 font-mono text-xs sm:text-sm leading-relaxed bg-[#FCFBF8] text-[#2D1C13] focus:outline-none resize-y"
                />
              )}
              {(editorMode === "preview" || editorMode === "split") && (
                <div className="p-6 max-h-[600px] overflow-y-auto bg-white">
                  <RichMarkdownContent markdown={form.content_markdown} />
                </div>
              )}
            </div>
          </div>

          {/* FAQs Builder */}
          <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif font-bold text-base text-[#2D1C13]">
                  Article FAQs (Feeds FAQPage JSON-LD Schema)
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateForm({
                    faqs: [...form.faqs, { question: "", answer: "" }],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6] text-xs font-bold text-[#2D1C13]"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
            </div>
            {form.faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#EAE3D6] p-3 bg-[#FCFBF8] space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...form.faqs];
                      next[idx] = { ...faq, question: e.target.value };
                      updateForm({ faqs: next });
                    }}
                    placeholder="Question..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateForm({
                        faqs: form.faqs.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...form.faqs];
                    next[idx] = { ...faq, answer: e.target.value };
                    updateForm({ faqs: next });
                  }}
                  placeholder="Answer..."
                  className="w-full px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-white text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar: SEO Gate, Readability, SERP Previews, Scheduling, Internal Links */}
        <div className="xl:col-span-5 min-w-0 space-y-5">
          {/* Publishing & Scheduling */}
          <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 space-y-3 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
              Schedule &amp; Publishing
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="datetime-local"
                value={form.scheduled_for}
                onChange={(e) => updateForm({ scheduled_for: e.target.value })}
                className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => submitSave("schedule")}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
                  isPublishBlocked
                    ? "bg-red-100 text-red-800 border border-red-300"
                    : "bg-[#C5A059] text-[#1a0a05] hover:brightness-105"
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Schedule
              </button>
            </div>
            <p className="text-[11px] text-[#6B5E55]">
              Scheduled posts automatically go live at `/blog/[slug]` and `/sitemap.xml` when the scheduled timestamp is reached (requires {BLOG_PUBLISH_MIN_SEO_SCORE}%+ SEO score).
            </p>
          </div>

          <PageSpeedPanel
            path={savedPost?.status === "published" ? `/blog/${savedPost.slug}` : undefined}
            revision={savedPost?.status === "published" ? savedPost.revision : undefined}
            sources={[form.featured_image_url, ...features.images.map(img => img.src)]}
          />

          {/* SEO Score Ring + Expandable Checklist */}
          <ExpandableChecksPanel
            title="SEO Score"
            score={seoResult.score}
            disclaimer={seoResult.editorialDisclaimer}
            summary={seoResult.summary}
            checks={seoResult.checks}
            publishThreshold={BLOG_PUBLISH_MIN_SEO_SCORE}
            defaultExpanded
          />

          {/* SEO Inputs */}
          <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 space-y-3 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
              SEO &amp; Social Metadata
            </p>

            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Focus Keyword
              </label>
              <input
                type="text"
                value={form.focus_keyword}
                onChange={(e) => updateForm({ focus_keyword: e.target.value })}
                placeholder="e.g. Noorani Qaida online"
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Secondary Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={form.secondaryKeywordsText}
                onChange={(e) => updateForm({ secondaryKeywordsText: e.target.value })}
                placeholder="Arabic alphabet, Tajweed basics"
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-bold text-[#2D1C13]">SEO Title</label>
                <span className="font-mono text-[11px] text-[#6B5E55]">
                  {(form.seo_title || form.title).length}/60
                </span>
              </div>
              <input
                type="text"
                value={form.seo_title}
                onChange={(e) => updateForm({ seo_title: e.target.value })}
                placeholder={form.title || "SEO title..."}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-bold text-[#2D1C13]">Meta Description</label>
                <span className="font-mono text-[11px] text-[#6B5E55]">
                  {(form.meta_description || form.excerpt).length}/160
                </span>
              </div>
              <textarea
                rows={3}
                value={form.meta_description}
                onChange={(e) => updateForm({ meta_description: e.target.value })}
                placeholder="Compelling 120–160 character description..."
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Canonical URL
              </label>
              <input
                type="text"
                value={form.canonical_url}
                onChange={(e) => updateForm({ canonical_url: e.target.value })}
                placeholder={`https://www.alkahafacademy.com/blog/${form.slug || "slug"}`}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#2D1C13] cursor-pointer">
              <input
                type="checkbox"
                checked={form.noindex}
                onChange={(e) => updateForm({ noindex: e.target.checked })}
              />
              <span>Noindex (hide from Google &amp; sitemap)</span>
            </label>
          </div>

          <SerpAndSocialPreview
            title={form.seo_title || form.title}
            description={form.meta_description || form.excerpt}
            slugPath={`/blog/${form.slug || "article-slug"}`}
            ogImage={form.og_image || form.featured_image_url}
          />

          {/* Advisory Readability Checklist */}
          <ExpandableChecksPanel
            title="Readability Score"
            score={readabilityResult.score}
            disclaimer={readabilityResult.editorialDisclaimer}
            summary={readabilityResult.summary}
            checks={readabilityResult.checks}
          />

          {/* Internal Link Suggestions (Editor Approval Required) */}
          <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#9F7A38] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Internal Link Suggestions
                </p>
                <p className="text-[11px] text-[#6B5E55]">
                  Inserted only after your explicit approval.
                </p>
              </div>
              <button
                type="button"
                onClick={refreshSuggestions}
                className="text-xs font-semibold text-[#2D1C13] px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE3D6]"
              >
                Refresh
              </button>
            </div>

            {suggestions.length === 0 ? (
              <p className="text-xs text-[#6B5E55]">
                No unlinked internal link recommendations found yet for current draft topics.
              </p>
            ) : (
              <div className="space-y-2">
                {suggestions.map((sug) => (
                  <div
                    key={sug.url}
                    className="rounded-2xl border border-[#EAE3D6] bg-[#FCFBF8] p-3 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#2D1C13] truncate">{sug.anchorText}</p>
                      <p className="text-[11px] font-mono text-[#0B362A] truncate">{sug.url}</p>
                      <p className="text-[11px] text-[#6B5E55] mt-0.5">{sug.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        insertAtCursor(` [${sug.anchorText}](${sug.url}) `);
                        setSuggestions((prev) => prev.filter((s) => s.url !== sug.url));
                        toast.success(`Inserted link to ${sug.url}`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#2D1C13] text-white text-[11px] font-bold shrink-0"
                    >
                      <Check className="w-3 h-3 text-[#C5A059]" /> Approve &amp; Insert
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Revisions Drawer Modal */}
      {showRevisions && (
        <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
          <div className="w-full max-w-md bg-[#FCFBF8] h-full border-l border-[#EAE3D6] p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D6]">
              <h2 className="font-serif text-lg font-bold text-[#2D1C13]">
                Revision History
              </h2>
              <button
                type="button"
                onClick={() => setShowRevisions(false)}
                className="px-3 py-1 rounded-lg bg-white border border-[#EAE3D6] text-xs font-semibold"
              >
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
              {revisions.length === 0 ? (
                <p className="text-xs text-[#6B5E55]">No saved revisions yet.</p>
              ) : (
                revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#EAE3D6] bg-white p-3.5 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#2D1C13]">
                        Revision #{rev.revision_number} ({rev.status})
                      </span>
                      <span className="font-mono text-[11px] text-[#9F7A38]">
                        SEO {rev.seo_score}%
                      </span>
                    </div>
                    <p className="text-[#354B43]">{rev.change_summary || rev.title}</p>
                    <p className="text-[11px] text-[#6B5E55]">
                      {rev.author_name} &bull; {new Date(rev.created_at).toLocaleString()}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleRestoreRevision(rev.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6] font-bold text-[#2D1C13] hover:border-[#C5A059]"
                    >
                      <RotateCcw className="w-3 h-3" /> Restore this snapshot
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Media Picker for Featured or Inline Image */}
      <MediaPickerModal
        open={Boolean(mediaTarget)}
        initialAlt={mediaTarget === "featured" ? form.featured_image_alt : ""}
        onClose={() => setMediaTarget(null)}
        onSelect={({ url, alt, caption }) => {
          if (mediaTarget === "featured") {
            updateForm({
              featured_image_url: url,
              featured_image_alt: alt,
              featured_image_caption: caption || form.featured_image_caption,
            });
            toast.success("Featured image updated.");
          } else {
            const label = caption ? `${alt} | ${caption}` : alt;
            insertAtCursor(`\n\n![${label}](${url})\n\n`);
            toast.success("Image inserted into article body.");
          }
        }}
      />
    </div>
  );
}
