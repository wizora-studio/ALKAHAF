"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Search,
  Shield,
  X,
} from "lucide-react";
import type { CmsPageRecord } from "@/lib/cms-types";

interface BuilderPageSwitcherProps {
  pages: CmsPageRecord[];
  selectedSlug: string;
  disabled?: boolean;
  onSelectPage: (slug: string) => void;
}

type GroupKey = "core" | "programs" | "countries" | "legal";

interface GroupedSection {
  key: GroupKey;
  label: string;
  items: CmsPageRecord[];
}

function classifyPageGroup(page: CmsPageRecord): GroupKey {
  if (
    page.slug === "privacy-policy" ||
    page.slug === "terms-conditions"
  ) {
    return "legal";
  }
  if (
    page.template_type === "country" ||
    page.slug.startsWith("online-quran-classes-")
  ) {
    return "countries";
  }
  if (
    page.slug === "courses" ||
    page.slug.startsWith("courses/") ||
    page.slug === "online-hifz-classes" ||
    page.template_type === "audience" ||
    page.slug.startsWith("quran-classes-for-")
  ) {
    return "programs";
  }
  return "core";
}

function GroupIcon({ group }: { group: GroupKey }) {
  if (group === "countries") return <Globe className="w-3.5 h-3.5 text-[#E7C675]" />;
  if (group === "programs") return <GraduationCap className="w-3.5 h-3.5 text-[#E7C675]" />;
  if (group === "legal") return <Shield className="w-3.5 h-3.5 text-[#E7C675]" />;
  return <Layers className="w-3.5 h-3.5 text-[#E7C675]" />;
}

/**
 * Custom Espresso & Gold searchable page switcher for the Visual Page Builder toolbar.
 */
export function BuilderPageSwitcher({
  pages,
  selectedSlug,
  disabled = false,
  onSelectPage,
}: BuilderPageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const visiblePages = useMemo(
    () => pages.filter((p) => p.route_path !== "/enroll"),
    [pages],
  );

  const activePage = useMemo(
    () => visiblePages.find((p) => p.slug === selectedSlug) || visiblePages[0] || null,
    [visiblePages, selectedSlug],
  );

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visiblePages;
    return visiblePages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.route_path.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q),
    );
  }, [visiblePages, query]);

  const groupedSections = useMemo<GroupedSection[]>(() => {
    const buckets: Record<GroupKey, CmsPageRecord[]> = {
      core: [],
      programs: [],
      countries: [],
      legal: [],
    };
    for (const p of filteredPages) {
      buckets[classifyPageGroup(p)].push(p);
    }
    const defs: Array<{ key: GroupKey; label: string }> = [
      { key: "core", label: "Core Website Pages" },
      { key: "programs", label: "Courses & Audiences" },
      { key: "countries", label: "Country Pages" },
      { key: "legal", label: "Legal & Policies" },
    ];
    return defs
      .filter((d) => buckets[d.key].length > 0)
      .map((d) => ({ ...d, items: buckets[d.key] }));
  }, [filteredPages]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleChoose = (slug: string) => {
    setOpen(false);
    setQuery("");
    if (slug !== selectedSlug) {
      onSelectPage(slug);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {open && (
        <div
          className="fixed inset-0 z-40"
          aria-hidden="true"
          onClick={() => {
            setOpen(false);
            setQuery("");
          }}
        />
      )}

      <button
        type="button"
        disabled={disabled}
        aria-label="Select page to edit"
        aria-expanded={open}
        aria-haspopup="listbox"
        title={activePage ? `${activePage.title} (${activePage.route_path})` : "Select page"}
        onClick={() => {
          if (disabled) return;
          setOpen((v) => !v);
        }}
        className={`relative z-50 inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed max-w-[235px] sm:max-w-[320px] xl:max-w-[380px] ${
          open
            ? "bg-[#342016] border-[#E7C675] text-white shadow-[0_0_0_2px_rgba(197,160,89,0.22)]"
            : "bg-[#2D1C13] hover:bg-[#382318] border-[#C5A059]/45 text-[#FCFBF8]"
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <FileText className="w-3.5 h-3.5 text-[#E7C675] shrink-0" />
          <span className="truncate">{activePage?.title || "Select page"}</span>
          {activePage && (
            <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded-md bg-white/10 text-[#E7C675] font-mono text-[10px] max-w-[140px] truncate shrink-0">
              {activePage.route_path}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#E7C675] shrink-0 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Pages list"
          className="fixed left-3 right-3 top-14 sm:absolute sm:left-0 sm:right-auto sm:top-full sm:mt-2 sm:w-[400px] z-50 rounded-2xl bg-[#1a0a05] border border-[#C5A059]/45 shadow-[0_24px_60px_rgba(15,6,2,0.6)] overflow-hidden text-[#FCFBF8]"
        >
          {/* Search Input Header */}
          <div className="p-2.5 border-b border-white/10 bg-[#140703]">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#C5A059] absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredPages.length > 0) {
                    e.preventDefault();
                    handleChoose(filteredPages[0].slug);
                  }
                }}
                placeholder="Search pages by name or URL (e.g. france, pricing)..."
                aria-label="Filter builder pages"
                className="w-full pl-8 pr-8 py-2 rounded-xl bg-[#2D1C13] border border-[#C5A059]/30 focus:border-[#E7C675] text-xs text-white placeholder:text-[#BBAE9F]/65 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 p-1 rounded-lg text-[#D5C9BC] hover:text-white hover:bg-white/10"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Grouped Page List */}
          <div className="max-h-[min(62dvh,380px)] overflow-y-auto p-2 space-y-3 [scrollbar-width:thin] [scrollbar-color:#C5A059_#1a0a05]">
            {groupedSections.length === 0 ? (
              <div className="py-8 px-4 text-center space-y-1">
                <p className="text-xs font-semibold text-[#E7C675]">No matching pages</p>
                <p className="text-[11px] text-[#BBAE9F]">
                  Try searching another route or clear the filter.
                </p>
              </div>
            ) : (
              groupedSections.map((section) => (
                <div key={section.key} className="space-y-1">
                  <div className="flex items-center justify-between px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C5A059]">
                    <span className="inline-flex items-center gap-1.5">
                      <GroupIcon group={section.key} />
                      {section.label}
                    </span>
                    <span className="px-1.5 py-0.2 rounded-full bg-white/8 text-[#E7C675] font-mono text-[10px]">
                      {section.items.length}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    {section.items.map((p) => {
                      const active = p.slug === selectedSlug;
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => handleChoose(p.slug)}
                          className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl text-left transition-all cursor-pointer border ${
                            active
                              ? "bg-[#C5A059]/20 border-[#C5A059]/55 text-white shadow-xs"
                              : "bg-transparent border-transparent hover:bg-white/8 text-[#EFE7DC] hover:text-white"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold truncate">
                                {p.title}
                              </span>
                              {p.seo.noindex && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[9px] font-bold uppercase shrink-0">
                                  noindex
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-[11px] font-mono truncate mt-0.5 ${
                                active ? "text-[#E7C675]" : "text-[#BBAE9F]/80"
                              }`}
                            >
                              {p.route_path}
                            </p>
                          </div>

                          {active && (
                            <span className="w-5 h-5 rounded-full bg-[#C5A059] text-[#1a0a05] flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-3 py-2 border-t border-white/10 bg-[#140703] flex items-center justify-between text-[10px] text-[#BBAE9F]">
            <span>
              {filteredPages.length} of {visiblePages.length} editable pages
            </span>
            <span className="font-mono text-[#E7C675]/80">Esc to close</span>
          </div>
        </div>
      )}
    </div>
  );
}
