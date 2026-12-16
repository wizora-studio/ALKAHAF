"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  RotateCcw,
  Save,
  SearchCheck,
  X,
  Image as ImageIcon,
  Link2,
  Loader2,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  PanelRightOpen,
  PanelRightClose,
} from "lucide-react";
import { toast } from "sonner";
import {
  ExpandableChecksPanel,
  SerpAndSocialPreview,
} from "@/components/admin/AdminSharedWidgets";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { adminHref } from "@/lib/admin-routes";
import type { CmsPageRecord } from "@/lib/cms-types";
import { evaluateReadability } from "@/lib/readability";
import { sanitizeHref } from "@/lib/rich-text";
import { evaluateSeoScore } from "@/lib/seo-scoring";

type ViewportMode = "desktop" | "tablet" | "mobile";

interface LinkEditState {
  labelKey: string;
  hrefKey: string;
  label: string;
  href: string;
}

interface BuilderSnapshot {
  page: CmsPageRecord;
  global: CmsPageRecord | null;
}

const DEFAULT_GLOBAL_PAGE: CmsPageRecord = {
  id: "page_global",
  slug: "__global__",
  route_path: "/__global__",
  title: "Global Header, Footer & Shared Sections",
  template_type: "standard",
  is_published: false,
  h1: "Al Kahaf Global Chrome",
  subtitle: "",
  hero_badge: "",
  primary_cta_label: "",
  primary_cta_href: "/free-trial",
  secondary_cta_label: "",
  secondary_cta_href: "/courses",
  hero_image_url: "/images/alkahaf-logo.webp",
  hero_image_alt: "Al Kahaf Academy",
  sections: {},
  seo: {
    seoTitle: "Global Site Chrome",
    metaDescription: "",
    focusKeyword: "Al Kahaf Academy",
    secondaryKeywords: [],
    canonicalUrl: "",
    ogImage: "",
    noindex: true,
  },
  seo_score: 0,
  readability_score: 0,
  revision: 1,
  updated_by: null,
  created_at: "",
  updated_at: "",
};

const VIEWPORT_WIDTHS: Record<ViewportMode, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

function clonePage(p: CmsPageRecord): CmsPageRecord {
  return {
    ...p,
    sections: { ...p.sections },
    seo: {
      ...p.seo,
      secondaryKeywords: [...(p.seo.secondaryKeywords || [])],
    },
  };
}

function getFieldAcrossScopes(
  page: CmsPageRecord,
  globalPage: CmsPageRecord | null,
  key: string,
): string {
  if (key.startsWith("global.")) {
    const subKey = key.slice("global.".length);
    return globalPage?.sections?.[subKey] ?? "";
  }
  return getCmsFieldValue(page, key);
}

function setFieldAcrossScopes(
  snap: BuilderSnapshot,
  key: string,
  value: string,
): BuilderSnapshot {
  if (key.startsWith("global.")) {
    const subKey = key.slice("global.".length);
    const baseGlobal = snap.global ? clonePage(snap.global) : clonePage(DEFAULT_GLOBAL_PAGE);
    baseGlobal.sections[subKey] = value;
    return {
      page: snap.page,
      global: baseGlobal,
    };
  }
  return {
    page: setCmsFieldValue(snap.page, key, value),
    global: snap.global,
  };
}

function getCmsFieldValue(page: CmsPageRecord, key: string): string {
  if (key === "h1") return page.h1;
  if (key === "subtitle") return page.subtitle;
  if (key === "hero_badge") return page.hero_badge;
  if (key === "primary_cta_label") return page.primary_cta_label;
  if (key === "primary_cta_href") return page.primary_cta_href;
  if (key === "secondary_cta_label") return page.secondary_cta_label;
  if (key === "secondary_cta_href") return page.secondary_cta_href;
  if (key === "hero_image_url") return page.hero_image_url;
  if (key === "hero_image_alt") return page.hero_image_alt;
  return page.sections[key] ?? "";
}

function setCmsFieldValue(
  page: CmsPageRecord,
  key: string,
  value: string,
): CmsPageRecord {
  const next = clonePage(page);
  if (key === "h1") next.h1 = value;
  else if (key === "subtitle") next.subtitle = value;
  else if (key === "hero_badge") next.hero_badge = value;
  else if (key === "primary_cta_label") next.primary_cta_label = value;
  else if (key === "primary_cta_href") next.primary_cta_href = value;
  else if (key === "secondary_cta_label") next.secondary_cta_label = value;
  else if (key === "secondary_cta_href") next.secondary_cta_href = value;
  else if (key === "hero_image_url") next.hero_image_url = value;
  else if (key === "hero_image_alt") next.hero_image_alt = value;
  else next.sections[key] = value;
  return next;
}

export default function VisualBuilderClient({
  initialPages,
  initialGlobalPage = null,
  initialSlug = "home",
}: {
  initialPages: CmsPageRecord[];
  initialGlobalPage?: CmsPageRecord | null;
  initialSlug?: string;
}) {
  const [pages, setPages] = useState<CmsPageRecord[]>(() => initialPages.map(clonePage));
  const [savedGlobal, setSavedGlobal] = useState<CmsPageRecord>(
    () => clonePage(initialGlobalPage || DEFAULT_GLOBAL_PAGE),
  );
  const [globalDraft, setGlobalDraft] = useState<CmsPageRecord>(
    () => clonePage(initialGlobalPage || DEFAULT_GLOBAL_PAGE),
  );
  const [selectedSlug, setSelectedSlug] = useState<string>(() => {
    const found = initialPages.find((p) => p.slug === initialSlug);
    return found ? found.slug : initialPages[0]?.slug || "home";
  });

  const savedPage = useMemo(
    () => pages.find((p) => p.slug === selectedSlug) || pages[0],
    [pages, selectedSlug],
  );

  const [draft, setDraft] = useState<CmsPageRecord>(() => clonePage(savedPage));
  const [past, setPast] = useState<BuilderSnapshot[]>([]);
  const [future, setFuture] = useState<BuilderSnapshot[]>([]);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [saving, setSaving] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // Active sub-editors
  const [mediaTarget, setMediaTarget] = useState<{
    srcKey: string;
    altKey: string;
    currentAlt: string;
  } | null>(null);
  const [linkTarget, setLinkTarget] = useState<LinkEditState | null>(null);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const draftRef = useRef<CmsPageRecord>(draft);
  draftRef.current = draft;
  const savedPageRef = useRef<CmsPageRecord>(savedPage);
  savedPageRef.current = savedPage;
  const globalDraftRef = useRef<CmsPageRecord>(globalDraft);
  globalDraftRef.current = globalDraft;
  const savedGlobalRef = useRef<CmsPageRecord>(savedGlobal);
  savedGlobalRef.current = savedGlobal;

  const isPageDirty = useMemo(() => {
    if (!savedPage || !draft) return false;
    return (
      savedPage.h1 !== draft.h1 ||
      savedPage.subtitle !== draft.subtitle ||
      savedPage.hero_badge !== draft.hero_badge ||
      savedPage.primary_cta_label !== draft.primary_cta_label ||
      savedPage.primary_cta_href !== draft.primary_cta_href ||
      savedPage.secondary_cta_label !== draft.secondary_cta_label ||
      savedPage.secondary_cta_href !== draft.secondary_cta_href ||
      savedPage.hero_image_url !== draft.hero_image_url ||
      savedPage.hero_image_alt !== draft.hero_image_alt ||
      savedPage.is_published !== draft.is_published ||
      JSON.stringify(savedPage.sections) !== JSON.stringify(draft.sections) ||
      JSON.stringify(savedPage.seo) !== JSON.stringify(draft.seo)
    );
  }, [savedPage, draft]);

  const isGlobalDirty = useMemo(() => {
    return JSON.stringify(savedGlobal.sections) !== JSON.stringify(globalDraft.sections);
  }, [savedGlobal, globalDraft]);

  const isDirty = isPageDirty || isGlobalDirty;

  // Warn user before leaving tab with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const commitDraftChange = useCallback(
    (updater: (prev: CmsPageRecord) => CmsPageRecord) => {
      setDraft((prev) => {
        const next = updater(prev);
        if (JSON.stringify(next) === JSON.stringify(prev)) return prev;
        setPast((p) => [
          ...p.slice(-39),
          { page: clonePage(prev), global: clonePage(globalDraftRef.current) },
        ]);
        setFuture([]);
        return next;
      });
    },
    [],
  );

  const commitScopedFieldChange = useCallback((key: string, value: string) => {
    if (key.startsWith("global.")) {
      const subKey = key.slice("global.".length);
      setGlobalDraft((prevG) => {
        if ((prevG.sections[subKey] ?? "") === value) return prevG;
        setPast((p) => [
          ...p.slice(-39),
          { page: clonePage(draftRef.current), global: clonePage(prevG) },
        ]);
        setFuture([]);
        const nextG = clonePage(prevG);
        nextG.sections[subKey] = value;
        return nextG;
      });
      return;
    }
    commitDraftChange((prev) => setCmsFieldValue(prev, key, value));
  }, [commitDraftChange]);

  // Sync draft edits back into the rendered iframe DOM smoothly without mutating untouched SSR markup
  const syncDraftIntoIframe = useCallback(
    (current: CmsPageRecord, currentGlobal: CmsPageRecord | null) => {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      const baseline = savedPageRef.current;
      const baselineGlobal = savedGlobalRef.current;

      const nodes = doc.querySelectorAll<HTMLElement>("[data-cms]");
      nodes.forEach((el) => {
        const key = el.getAttribute("data-cms") || "";
        if (!key) return;
        const kind = el.getAttribute("data-cms-kind") || "text";
        const savedVal = getFieldAcrossScopes(baseline, baselineGlobal, key);
        if (kind === "image" || el.tagName === "IMG") {
          const url = getFieldAcrossScopes(current, currentGlobal, key);
          const altKey = el.getAttribute("data-cms-alt") || `${key}_alt`;
          const alt = getFieldAcrossScopes(current, currentGlobal, altKey);
          if (url && el instanceof HTMLImageElement) {
            const currentAttrSrc = el.getAttribute("src") || "";
            const matchesSaved =
              url === savedVal &&
              (currentAttrSrc === url ||
                currentAttrSrc.includes(encodeURIComponent(url)));
            if (!matchesSaved && (el.dataset.cmsTouched === "1" || url !== savedVal)) {
              el.dataset.cmsTouched = "1";
              el.removeAttribute("srcset");
              if (currentAttrSrc !== url) {
                el.src = url;
              }
            }
            if (alt && el.alt !== alt) el.alt = alt;
          }
          return;
        }
        // Do not clobber focused active element while user is actively typing
        if (doc.activeElement === el) return;
        const nextVal = getFieldAcrossScopes(current, currentGlobal, key);
        const nextNormalized = nextVal.replace(/\s+/g, " ").trim();
        const savedNormalized = savedVal.replace(/\s+/g, " ").trim();
        const currentNormalized = (el.innerText || el.textContent || "")
          .replace(/\s+/g, " ")
          .trim();

        if (
          nextVal &&
          (el.dataset.cmsTouched === "1" || nextNormalized !== savedNormalized) &&
          currentNormalized !== nextNormalized
        ) {
          el.dataset.cmsTouched = "1";
          el.textContent = nextVal;
        }
      });
    },
    [],
  );

  useEffect(() => {
    if (iframeLoaded) {
      syncDraftIntoIframe(draft, globalDraft);
    }
  }, [draft, globalDraft, iframeLoaded, syncDraftIntoIframe]);

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setFuture((f) => [
        { page: clonePage(draftRef.current), global: clonePage(globalDraftRef.current) },
        ...f.slice(0, 39),
      ]);
      setDraft(clonePage(previous.page));
      if (previous.global) setGlobalDraft(clonePage(previous.global));
      return prevPast.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setPast((p) => [
        ...p.slice(-39),
        { page: clonePage(draftRef.current), global: clonePage(globalDraftRef.current) },
      ]);
      setDraft(clonePage(next.page));
      if (next.global) setGlobalDraft(clonePage(next.global));
      return prevFuture.slice(1);
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        // Defer to native input undo if inside builder panel inputs unless shifted
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo]);

  function handleSelectPage(slug: string) {
    if (slug === selectedSlug) return;
    if (isDirty) {
      const ok = window.confirm(
        "You have unsaved changes on this page. Discard unsaved changes and switch page?",
      );
      if (!ok) return;
    }
    const target = pages.find((p) => p.slug === slug);
    if (!target) return;
    setSelectedSlug(slug);
    setDraft(clonePage(target));
    setGlobalDraft(clonePage(savedGlobal));
    setPast([]);
    setFuture([]);
    setLinkTarget(null);
    setIframeLoaded(false);
    setIframeKey((k) => k + 1);
  }

  function handleDiscard() {
    if (!isDirty) return;
    if (!window.confirm("Discard all unsaved visual and SEO edits on this page?")) return;
    setDraft(clonePage(savedPage));
    setGlobalDraft(clonePage(savedGlobal));
    setPast([]);
    setFuture([]);
    setLinkTarget(null);
    setIframeLoaded(false);
    setIframeKey((k) => k + 1);
    toast.info("Unsaved edits discarded.");
  }

  async function handleSaveLive() {
    setSaving(true);
    try {
      let savedPageResp: CmsPageRecord | null = null;
      let savedGlobalResp: CmsPageRecord | null = null;

      if (isPageDirty) {
        const res = await fetch("/api/admin/pages", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: draft.slug,
            expectedRevision: savedPage.revision,
            h1: draft.h1,
            subtitle: draft.subtitle,
            hero_badge: draft.hero_badge,
            primary_cta_label: draft.primary_cta_label,
            primary_cta_href: draft.primary_cta_href,
            secondary_cta_label: draft.secondary_cta_label,
            secondary_cta_href: draft.secondary_cta_href,
            hero_image_url: draft.hero_image_url,
            hero_image_alt: draft.hero_image_alt,
            is_published: draft.is_published,
            sections: draft.sections,
            seo: draft.seo,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.page) {
          toast.error(data.error || "Failed saving page changes.");
          return;
        }
        savedPageResp = data.page as CmsPageRecord;
      }

      if (isGlobalDirty) {
        const resG = await fetch("/api/admin/pages", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: "__global__",
            expectedRevision: savedGlobal.revision,
            h1: savedGlobal.h1 || "Al Kahaf Global Chrome",
            sections: globalDraft.sections,
          }),
        });
        const dataG = await resG.json();
        if (!resG.ok || !dataG.page) {
          toast.error(dataG.error || "Failed saving shared header/footer changes.");
          return;
        }
        savedGlobalResp = dataG.page as CmsPageRecord;
      }

      if (savedPageResp) {
        setPages((prev) =>
          prev.map((p) => (p.slug === savedPageResp!.slug ? clonePage(savedPageResp!) : p)),
        );
        setDraft(clonePage(savedPageResp));
      }
      if (savedGlobalResp) {
        setSavedGlobal(clonePage(savedGlobalResp));
        setGlobalDraft(clonePage(savedGlobalResp));
      }

      setPast([]);
      setFuture([]);
      toast.success(
        savedPageResp && savedGlobalResp
          ? `Saved "${savedPageResp.title}" and site-wide Header/Footer live!`
          : savedGlobalResp
            ? "Saved site-wide Header & Footer changes live!"
            : `Saved "${savedPageResp?.title}" live!`,
      );
    } catch {
      toast.error("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  }

  // Attach interactive editing hooks cleanly into the same-origin preview iframe
  const attachIframeBridge = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc) return;

    setIframeLoaded(true);

    // Prevent analytics / popups inside preview window
    try {
      const win = iframe.contentWindow as (Window & { open: typeof window.open }) | null;
      if (win) {
        win.open = (() => null) as typeof window.open;
      }
    } catch {
      // Ignore cross-origin edge case if any
    }

    // Inject builder hover & active outline CSS into iframe document
    if (!doc.getElementById("alkahaf-builder-styles")) {
      const style = doc.createElement("style");
      style.id = "alkahaf-builder-styles";
      style.textContent = `
        [data-cms] {
          transition: outline-color 0.14s ease, outline-offset 0.14s ease;
          position: relative;
        }
        [data-cms]:hover {
          outline: 2px dashed #C5A059 !important;
          outline-offset: 4px !important;
          cursor: pointer !important;
        }
        [data-cms][contenteditable]:focus {
          outline: 2px solid #0B362A !important;
          outline-offset: 4px !important;
          background-color: rgba(197, 160, 89, 0.12) !important;
          border-radius: 6px;
        }
        form input, form select, form textarea {
          pointer-events: none !important;
          opacity: 0.9;
        }
      `;
      doc.head.appendChild(style);
    }

    // Remove previous listener if attached on hot update
    const docAny = doc as Document & { __cmsBridgeAttached?: boolean };
    if (!docAny.__cmsBridgeAttached) {
      docAny.__cmsBridgeAttached = true;

      // Block ALL form submissions while editing
      doc.addEventListener(
        "submit",
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          toast.info("Forms are disabled inside the Visual Page Builder.");
        },
        true,
      );

      // Intercept clicks in capture phase so links never navigate away, while preserving FAQ/Tab toggles
      doc.addEventListener(
        "click",
        (e) => {
          const rawTarget = e.target as HTMLElement | null;
          if (!rawTarget) return;

          const anchor = rawTarget.closest<HTMLAnchorElement>("a");
          const button = rawTarget.closest<HTMLButtonElement>("button");
          const cmsEl =
            rawTarget.closest<HTMLElement>("[data-cms]") ||
            anchor?.querySelector<HTMLElement>("[data-cms]") ||
            null;

          if (anchor) {
            e.preventDefault();
          }

          // Allow interactive non-CMS UI toggles (FAQ expand +, Pricing Quran/Languages tab) to function inside preview
          if (!cmsEl) {
            if (anchor || button?.getAttribute("type") === "submit") {
              e.preventDefault();
              e.stopPropagation();
            }
            return;
          }

          if (button) {
            e.preventDefault();
          }
          e.stopPropagation();

          const cmsKey = cmsEl.getAttribute("data-cms") || "";
          const cmsKind = cmsEl.getAttribute("data-cms-kind") || "text";
          const hrefKey = cmsEl.getAttribute("data-cms-href");

          // Image click -> open MediaPickerModal
          if (cmsKind === "image" || cmsEl.tagName === "IMG") {
            const altKey = cmsEl.getAttribute("data-cms-alt") || `${cmsKey}_alt`;
            const currentAlt = getFieldAcrossScopes(
              draftRef.current,
              globalDraftRef.current,
              altKey,
            );
            setMediaTarget({ srcKey: cmsKey, altKey, currentAlt });
            return;
          }

          // Button / Link -> open Link + Label popover AND allow typing text
          if (hrefKey) {
            const currentLabel = getFieldAcrossScopes(
              draftRef.current,
              globalDraftRef.current,
              cmsKey,
            );
            const currentHref = getFieldAcrossScopes(
              draftRef.current,
              globalDraftRef.current,
              hrefKey,
            );
            setLinkTarget({
              labelKey: cmsKey,
              hrefKey,
              label: currentLabel || cmsEl.textContent?.trim() || "",
              href: currentHref || anchor?.getAttribute("href") || cmsEl.getAttribute("href") || "/free-trial",
            });
          }

          // Inline editable text
          if (cmsEl.getAttribute("contenteditable") !== "plaintext-only") {
            try {
              cmsEl.setAttribute("contenteditable", "plaintext-only");
            } catch {
              cmsEl.setAttribute("contenteditable", "true");
            }
          }
          cmsEl.focus();
        },
        true,
      );

      doc.addEventListener(
        "input",
        (e) => {
          const target = e.target as HTMLElement | null;
          const cmsEl = target?.closest<HTMLElement>("[data-cms]");
          if (!cmsEl) return;
          const key = cmsEl.getAttribute("data-cms") || "";
          if (!key) return;
          cmsEl.dataset.cmsTouched = "1";
          const nextText = (cmsEl.innerText || cmsEl.textContent || "")
            .replace(/\s+/g, " ")
            .trim();
          commitScopedFieldChange(key, nextText);
        },
        true,
      );
    }

    syncDraftIntoIframe(draftRef.current, globalDraftRef.current);
  }, [commitScopedFieldChange, syncDraftIntoIframe]);

  // Live SEO & Readability calculation from current builder draft
  const liveSeo = useMemo(() => {
    const plainCorpus = [
      draft.h1,
      draft.subtitle,
      draft.hero_badge,
      ...Object.values(draft.sections),
    ]
      .filter(Boolean)
      .join("\n\n");

    const siblingTitles = pages.filter(
      (p) =>
        p.slug !== draft.slug &&
        draft.seo.seoTitle &&
        p.seo.seoTitle.toLowerCase() === draft.seo.seoTitle.toLowerCase(),
    ).length;
    const siblingDescs = pages.filter(
      (p) =>
        p.slug !== draft.slug &&
        draft.seo.metaDescription &&
        p.seo.metaDescription.toLowerCase() === draft.seo.metaDescription.toLowerCase(),
    ).length;

    return evaluateSeoScore({
      entityType: "page",
      slug: draft.slug === "home" ? "" : draft.slug,
      h1: draft.h1,
      seoTitle: draft.seo.seoTitle,
      metaDescription: draft.seo.metaDescription,
      focusKeyword: draft.seo.focusKeyword,
      secondaryKeywords: draft.seo.secondaryKeywords,
      plainContentOverride: plainCorpus,
      subheadingsOverride: Object.entries(draft.sections)
        .filter(([k]) => k.toLowerCase().includes("title"))
        .map(([, v]) => v),
      internalLinksCountOverride: draft.primary_cta_href.startsWith("/") ? 2 : 1,
      externalLinksCountOverride: 1,
      images: draft.hero_image_url
        ? [{ src: draft.hero_image_url, alt: draft.hero_image_alt }]
        : [],
      duplicateTitleCount: siblingTitles,
      duplicateDescriptionCount: siblingDescs,
      renderedH1CountOverride: draft.h1.trim() ? 1 : 0,
    });
  }, [draft, pages]);

  const liveReadability = useMemo(() => {
    const plainCorpus = [
      draft.h1,
      draft.subtitle,
      draft.hero_badge,
      ...Object.values(draft.sections),
    ]
      .filter(Boolean)
      .join("\n\n");
    return evaluateReadability({
      contentMarkdown: plainCorpus,
      focusKeyword: draft.seo.focusKeyword,
    });
  }, [draft]);

  const previewUrl = `${draft.route_path}?cms_preview=1`;

  return (
    <div className="h-dvh w-full flex flex-col bg-[#FAF7F2] text-[#2D1C13] overflow-hidden">
      {/* Top Toolbar */}
      <header className="bg-[#1a0a05] text-white border-b border-[#C5A059]/30 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <Link
            href={adminHref("/workspace")}
            onClick={(e) => {
              if (
                isDirty &&
                !window.confirm("You have unsaved changes. Leave the Visual Page Builder?")
              ) {
                e.preventDefault();
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#F5EFE6]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Admin
          </Link>

          <select
            aria-label="Select page to edit"
            value={selectedSlug}
            onChange={(e) => handleSelectPage(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#2D1C13] border border-[#C5A059]/45 text-xs font-semibold text-white max-w-[230px]"
          >
            {pages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} ({p.route_path})
              </option>
            ))}
          </select>

          <div className="hidden md:flex items-center gap-1 bg-white/8 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              title="Desktop preview"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                viewport === "desktop" ? "bg-[#C5A059] text-[#1a0a05]" : "text-white/80"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport("tablet")}
              title="Tablet preview (768px)"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                viewport === "tablet" ? "bg-[#C5A059] text-[#1a0a05]" : "text-white/80"
              }`}
            >
              <Tablet className="w-3.5 h-3.5" /> Tablet
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              title="Mobile preview (390px)"
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                viewport === "mobile" ? "bg-[#C5A059] text-[#1a0a05]" : "text-white/80"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isDirty ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/35 text-[11px] font-bold">
              <AlertCircle className="w-3 h-3" /> Unsaved edits
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 text-[11px] font-bold">
              <CheckCircle2 className="w-3 h-3" /> Live
            </span>
          )}

          <button
            type="button"
            disabled={past.length === 0}
            onClick={handleUndo}
            title="Undo (Ctrl+Z)"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 text-xs"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={future.length === 0}
            onClick={handleRedo}
            title="Redo (Ctrl+Y)"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-35 text-xs"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={!isDirty}
            onClick={handleDiscard}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/20 text-xs font-semibold hover:bg-white/10 disabled:opacity-35"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Discard
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
          >
            {drawerOpen ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
            <span>Page &amp; SEO ({liveSeo.score}%)</span>
          </button>

          <a
            href={draft.route_path}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/20 text-xs font-semibold hover:bg-white/10"
          >
            <span>View Live</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            type="button"
            disabled={saving || !isDirty}
            onClick={handleSaveLive}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#E7C675] to-[#C5A059] text-[#1a0a05] text-xs font-bold shadow hover:brightness-105 disabled:opacity-45"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saving ? "Saving..." : "Save live"}</span>
          </button>
        </div>
      </header>

      {/* Contextual Button/Link Popover Bar */}
      {linkTarget && (
        <div className="bg-white border-b border-[#C5A059]/45 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9F7A38]">
              <Link2 className="w-4 h-4" /> Edit Button / Link:
            </span>
            <input
              type="text"
              value={linkTarget.label}
              onChange={(e) => {
                const val = e.target.value;
                setLinkTarget((prev) => (prev ? { ...prev, label: val } : prev));
                commitScopedFieldChange(linkTarget.labelKey, val);
              }}
              placeholder="Button label..."
              className="px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-semibold min-w-[180px]"
            />
            <input
              type="text"
              value={linkTarget.href}
              onChange={(e) => {
                const rawHref = e.target.value;
                setLinkTarget((prev) => (prev ? { ...prev, href: rawHref } : prev));
                const safe = sanitizeHref(rawHref, "/free-trial");
                commitScopedFieldChange(linkTarget.hrefKey, safe);
              }}
              placeholder="/free-trial or https://..."
              className="px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono min-w-[220px]"
            />
          </div>
          <button
            type="button"
            onClick={() => setLinkTarget(null)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#2D1C13] text-white text-xs font-semibold"
          >
            <X className="w-3.5 h-3.5" /> Done
          </button>
        </div>
      )}

      {/* Main Split Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Preview Stage */}
        <div className="flex-1 bg-[#EAE3D6]/55 p-2 sm:p-4 flex flex-col items-center overflow-auto">
          <div className="mb-2 flex items-center gap-3 text-[11px] font-semibold text-[#6B5E55]">
            <span>Hover elements in the page to outline &bull; Click text/headings to edit &bull; Click images or CTAs to update</span>
          </div>

          <div
            className="bg-white rounded-2xl border border-[#EAE3D6] shadow-2xl overflow-hidden flex-1 w-full transition-all duration-300"
            style={{ maxWidth: VIEWPORT_WIDTHS[viewport] }}
          >
            <iframe
              key={`${selectedSlug}-${iframeKey}`}
              ref={iframeRef}
              src={previewUrl}
              title={`Visual Page Builder — ${draft.title}`}
              onLoad={attachIframeBridge}
              className="w-full h-full min-h-[680px] border-0 bg-white"
            />
          </div>
        </div>

        {/* Right Side Drawer: Fields + Page SEO + Live Checklist */}
        {drawerOpen && (
          <aside className="w-full max-w-[400px] border-l border-[#EAE3D6] bg-[#FCFBF8] overflow-y-auto p-4 space-y-5 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SearchCheck className="w-4 h-4 text-[#9F7A38]" />
                <h2 className="font-serif font-bold text-base text-[#2D1C13]">
                  Page Fields &amp; SEO
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#FAF7F2] text-[#6B5E55]"
                aria-label="Close SEO drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Page SEO & Readability */}
            <ExpandableChecksPanel
              title="Page SEO Score"
              score={liveSeo.score}
              disclaimer={liveSeo.editorialDisclaimer}
              summary={liveSeo.summary}
              checks={liveSeo.checks}
            />

            {/* Hero & Core Fields */}
            <div className="rounded-2xl border border-[#EAE3D6] bg-white p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
                Core Page Elements
              </p>

              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Primary H1 Heading
                </label>
                <textarea
                  rows={2}
                  value={draft.h1}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({ ...prev, h1: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Hero Subtitle / Description
                </label>
                <textarea
                  rows={3}
                  value={draft.subtitle}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-[#2D1C13] mb-1">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={draft.primary_cta_label}
                    onChange={(e) =>
                      commitDraftChange((prev) => ({
                        ...prev,
                        primary_cta_label: e.target.value,
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#2D1C13] mb-1">
                    Primary CTA Link
                  </label>
                  <input
                    type="text"
                    value={draft.primary_cta_href}
                    onChange={(e) =>
                      commitDraftChange((prev) => ({
                        ...prev,
                        primary_cta_href: sanitizeHref(e.target.value, "/free-trial"),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2D1C13]">Hero Image</span>
                  <button
                    type="button"
                    onClick={() =>
                      setMediaTarget({
                        srcKey: "hero_image_url",
                        altKey: "hero_image_alt",
                        currentAlt: draft.hero_image_alt,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE3D6] text-[11px] font-bold text-[#2D1C13] hover:border-[#C5A059]"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#9F7A38]" /> Change / Upload
                  </button>
                </div>
                <input
                  type="text"
                  value={draft.hero_image_alt}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({
                      ...prev,
                      hero_image_alt: e.target.value,
                    }))
                  }
                  placeholder="Hero image alt text..."
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>
            </div>

            {/* SEO Metadata Editor */}
            <div className="rounded-2xl border border-[#EAE3D6] bg-white p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
                Page SEO Metadata
              </p>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-bold text-[#2D1C13]">Focus Keyword</label>
                </div>
                <input
                  type="text"
                  value={draft.seo.focusKeyword}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({
                      ...prev,
                      seo: { ...prev.seo, focusKeyword: e.target.value },
                    }))
                  }
                  placeholder="e.g. Online Quran Classes"
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-bold text-[#2D1C13]">SEO Title</label>
                  <span
                    className={`font-mono text-[11px] ${
                      draft.seo.seoTitle.length > 60 ? "text-amber-700 font-bold" : "text-[#6B5E55]"
                    }`}
                  >
                    {draft.seo.seoTitle.length}/60
                  </span>
                </div>
                <input
                  type="text"
                  value={draft.seo.seoTitle}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({
                      ...prev,
                      seo: { ...prev.seo, seoTitle: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-bold text-[#2D1C13]">Meta Description</label>
                  <span
                    className={`font-mono text-[11px] ${
                      draft.seo.metaDescription.length > 160
                        ? "text-amber-700 font-bold"
                        : "text-[#6B5E55]"
                    }`}
                  >
                    {draft.seo.metaDescription.length}/160
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={draft.seo.metaDescription}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({
                      ...prev,
                      seo: { ...prev.seo, metaDescription: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                  Canonical URL
                </label>
                <input
                  type="text"
                  value={draft.seo.canonicalUrl}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({
                      ...prev,
                      seo: { ...prev.seo, canonicalUrl: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#2D1C13] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={draft.seo.noindex}
                  onChange={(e) =>
                    commitDraftChange((prev) => ({
                      ...prev,
                      seo: { ...prev.seo, noindex: e.target.checked },
                    }))
                  }
                  className="rounded border-[#EAE3D6]"
                />
                <span>Mark page as noindex (exclude from sitemap &amp; search)</span>
              </label>
            </div>

            <SerpAndSocialPreview
              title={draft.seo.seoTitle || draft.h1}
              description={draft.seo.metaDescription || draft.subtitle}
              slugPath={draft.route_path}
              ogImage={draft.seo.ogImage || draft.hero_image_url}
            />

            <ExpandableChecksPanel
              title="Readability"
              score={liveReadability.score}
              disclaimer={liveReadability.editorialDisclaimer}
              summary={liveReadability.summary}
              checks={liveReadability.checks}
            />
          </aside>
        )}
      </div>

      {/* Media Picker Modal for replacing images inside builder */}
      <MediaPickerModal
        open={Boolean(mediaTarget)}
        initialAlt={mediaTarget?.currentAlt || ""}
        onClose={() => setMediaTarget(null)}
        onSelect={({ url, alt }) => {
          if (!mediaTarget) return;
          const { srcKey, altKey } = mediaTarget;
          if (srcKey.startsWith("global.") || altKey.startsWith("global.")) {
            setGlobalDraft((prevG) => {
              setPast((p) => [
                ...p.slice(-39),
                { page: clonePage(draftRef.current), global: clonePage(prevG) },
              ]);
              setFuture([]);
              const nextG = clonePage(prevG);
              const subSrc = srcKey.startsWith("global.") ? srcKey.slice(7) : srcKey;
              const subAlt = altKey.startsWith("global.") ? altKey.slice(7) : altKey;
              nextG.sections[subSrc] = url;
              nextG.sections[subAlt] = alt;
              return nextG;
            });
          } else {
            commitDraftChange((prev) => {
              const withSrc = setCmsFieldValue(prev, srcKey, url);
              return setCmsFieldValue(withSrc, altKey, alt);
            });
          }
          toast.success("Preview image updated! Click 'Save live' to publish.");
        }}
      />
    </div>
  );
}
