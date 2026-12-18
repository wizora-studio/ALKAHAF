"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Globe,
  Smartphone,
  Share2,
} from "lucide-react";
import type {
  ReadabilityAnalysisResult,
  SeoAnalysisResult,
  SeoCheckItem,
} from "@/lib/cms-types";

export function ScoreRing({
  score,
  label,
  size = 84,
  publishThreshold,
}: {
  score: number;
  label: string;
  size?: number;
  publishThreshold?: number;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const isBlocked = typeof publishThreshold === "number" && clamped < publishThreshold;
  const strokeColor = isBlocked
    ? "#DC2626"
    : clamped >= 80
      ? "#15803D"
      : "#C5A059";

  return (
    <div className="flex items-center gap-3.5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#EAE3D6"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-lg font-bold font-serif leading-none"
            style={{ color: strokeColor }}
          >
            {clamped}%
          </span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
          {label}
        </p>
        <p
          className={`text-sm font-bold ${
            isBlocked
              ? "text-red-700"
              : clamped >= 80
                ? "text-emerald-700"
                : "text-[#9F7A38]"
          }`}
        >
          {isBlocked
            ? `Blocked (< ${publishThreshold}%)`
            : clamped >= 80
              ? "Strong Editorial Score"
              : "Publishable (Can Improve)"}
        </p>
        <p className="text-[11px] text-[#6B5E55] leading-snug mt-0.5">
          Editorial guidance only
        </p>
      </div>
    </div>
  );
}

function StatusBadgeIcon({ status }: { status: SeoCheckItem["status"] }) {
  if (status === "advisory") {
    return <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />;
  }
  if (status === "pass") {
    return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
  }
  if (status === "warn") {
    return <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
  }
  if (status === "unavailable") {
    return <HelpCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />;
  }
  return <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />;
}

export function ExpandableChecksPanel({
  title,
  score,
  disclaimer,
  summary,
  checks,
  publishThreshold,
  defaultExpanded = false,
}: {
  title: string;
  score: number;
  disclaimer: string;
  summary: string;
  checks: SeoCheckItem[];
  publishThreshold?: number;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [filter, setFilter] = useState<"all" | "issues">("all");

  const failCount = checks.filter((c) => c.status === "fail").length;
  const warnCount = checks.filter((c) => c.status === "warn").length;
  const passCount = checks.filter((c) => c.status === "pass").length;
  const advisoryCount = checks.filter(c => c.status === "advisory").length;

  const issues = checks.filter(c => c.status === "warn" || c.status === "fail");
  const visible = filter === "issues" ? issues : checks;

  return (
    <div className="rounded-2xl border border-[#EAE3D6] bg-white p-4 space-y-3 shadow-2xs">
      <div className="flex items-start justify-between gap-3">
        <ScoreRing
          score={score}
          label={title}
          publishThreshold={publishThreshold}
        />
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EAE3D6] bg-[#FAF7F2] hover:bg-[#F5F1E8] text-xs font-semibold text-[#2D1C13]"
        >
          <span>{expanded ? "Hide" : "Checks"}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      <p className="text-xs text-[#354B43] leading-relaxed bg-[#FAF7F2] rounded-xl p-2.5 border border-[#EAE3D6]">
        {summary}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2 font-semibold">
          <span className="text-emerald-700">{passCount} Pass</span>
          <span className="text-amber-700">{warnCount} Warn</span>
          <span className="text-red-700">{failCount} Fail</span>
          {advisoryCount > 0 && <span className="text-sky-700">{advisoryCount} Advisory</span>}
        </div>
        {expanded && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2 py-0.5 rounded-md font-semibold ${
                filter === "all"
                  ? "bg-[#2D1C13] text-white"
                  : "bg-[#FAF7F2] text-[#6B5E55]"
              }`}
            >
              All ({checks.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("issues")}
              className={`px-2 py-0.5 rounded-md font-semibold ${
                filter === "issues"
                  ? "bg-[#2D1C13] text-white"
                  : "bg-[#FAF7F2] text-[#6B5E55]"
              }`}
            >
              Needs Fix ({issues.length})
            </button>
          </div>
        )}
      </div>

      {expanded && (
        <div className="space-y-2 pt-1 max-h-[380px] overflow-y-auto pr-1">
          {visible.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#EAE3D6] p-2.5 text-xs space-y-1 bg-[#FCFBF8]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <StatusBadgeIcon status={item.status} />
                  <div>
                    <p className="font-semibold text-[#2D1C13]">{item.label}</p>
                    <p className="text-[#6B5E55] leading-snug">{item.message}</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono font-bold text-[#6B5E55] shrink-0">
                  {item.status === "advisory" ? "Advisory" : item.status === "unavailable"
                    ? "N/A"
                    : `${item.earned}/${item.weight}`}
                </span>
              </div>
              {item.fix && (
                <p className="text-[11px] text-[#8d5937] bg-[#FAF7F2] px-2.5 py-1.5 rounded-lg border border-[#EAE3D6]">
                  <strong>Fix:</strong> {item.fix}
                </p>
              )}
            </div>
          ))}
          <p className="text-[10.5px] text-[#6B5E55] italic pt-1">{disclaimer}</p>
        </div>
      )}
    </div>
  );
}

export function SerpAndSocialPreview({
  title,
  description,
  slugPath,
  ogImage,
}: {
  title: string;
  description: string;
  slugPath: string;
  ogImage?: string;
}) {
  const [tab, setTab] = useState<"desktop" | "mobile" | "social">("desktop");
  const fullUrl = /^https?:\/\//i.test(slugPath) ? slugPath
    : `https://www.alkahafacademy.com${slugPath.startsWith("/") ? slugPath : `/${slugPath}`}`;
  const cleanTitle = (title || "Al Kahaf Academy").slice(0, 65);
  const cleanDesc =
    (description || "Add a clear meta description to preview how your snippet appears on Google.").slice(
      0,
      165,
    );

  return (
    <div className="rounded-2xl border border-[#EAE3D6] bg-white p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
          Search &amp; Social Previews
        </p>
        <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#EAE3D6]">
          <button
            type="button"
            onClick={() => setTab("desktop")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
              tab === "desktop" ? "bg-[#2D1C13] text-white" : "text-[#6B5E55]"
            }`}
          >
            <Globe className="w-3 h-3" /> Desktop
          </button>
          <button
            type="button"
            onClick={() => setTab("mobile")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
              tab === "mobile" ? "bg-[#2D1C13] text-white" : "text-[#6B5E55]"
            }`}
          >
            <Smartphone className="w-3 h-3" /> Mobile
          </button>
          <button
            type="button"
            onClick={() => setTab("social")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
              tab === "social" ? "bg-[#2D1C13] text-white" : "text-[#6B5E55]"
            }`}
          >
            <Share2 className="w-3 h-3" /> Social Card
          </button>
        </div>
      </div>

      {tab === "desktop" && (
        <div className="rounded-xl border border-[#EAE3D6] p-3.5 bg-[#FCFBF8] space-y-1">
          <p className="text-[11px] text-emerald-800 truncate">{fullUrl}</p>
          <p className="text-base font-medium text-[#1a0dab] leading-snug line-clamp-1">
            {cleanTitle}
          </p>
          <p className="text-xs text-[#4d5156] leading-relaxed line-clamp-2">{cleanDesc}</p>
        </div>
      )}

      {tab === "mobile" && (
        <div className="max-w-[330px] rounded-xl border border-[#EAE3D6] p-3 bg-[#FCFBF8] space-y-1">
          <p className="text-[11px] text-[#202124] font-semibold">Al Kahaf Academy</p>
          <p className="text-[10.5px] text-[#4d5156] truncate">{fullUrl}</p>
          <p className="text-sm font-medium text-[#1558d6] leading-snug line-clamp-2">
            {cleanTitle}
          </p>
          <p className="text-[11.5px] text-[#4d5156] leading-relaxed line-clamp-3">
            {cleanDesc}
          </p>
        </div>
      )}

      {tab === "social" && (
        <div className="max-w-[420px] rounded-xl border border-[#EAE3D6] overflow-hidden bg-[#FCFBF8]">
          {ogImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={ogImage}
              alt="Open Graph Social Preview"
              className="w-full h-36 object-cover bg-[#0B362A]/10"
            />
          ) : (
            <div className="w-full h-28 bg-[#FAF7F2] flex items-center justify-center text-xs text-[#6B5E55]">
              Default OG Image (/images/og-preview.png)
            </div>
          )}
          <div className="p-3 space-y-1 border-t border-[#EAE3D6]">
            <p className="text-[10px] uppercase tracking-wider text-[#6B5E55]">
              www.alkahafacademy.com
            </p>
            <p className="text-sm font-bold text-[#2D1C13] line-clamp-1">{cleanTitle}</p>
            <p className="text-xs text-[#6B5E55] line-clamp-2">{cleanDesc}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function DualScoreHeaderStrip({
  seo,
  readability,
}: {
  seo: SeoAnalysisResult;
  readability: ReadabilityAnalysisResult;
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      <ExpandableChecksPanel
        title="SEO Score"
        score={seo.score}
        disclaimer={seo.editorialDisclaimer}
        summary={seo.summary}
        checks={seo.checks}
        publishThreshold={seo.publishThreshold}
      />
      <ExpandableChecksPanel
        title="Readability"
        score={readability.score}
        disclaimer={readability.editorialDisclaimer}
        summary={readability.summary}
        checks={readability.checks}
      />
    </div>
  );
}
