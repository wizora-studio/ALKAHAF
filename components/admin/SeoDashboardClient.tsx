"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  ShieldAlert,
  AlertTriangle,
  Info,
  ExternalLink,
  Plus,
  Trash2,
  Link2,
  Globe,
  Loader2,
  ArrowRight,
  FileCode2,
} from "lucide-react";
import { toast } from "sonner";
import { ScoreRing } from "@/components/admin/AdminSharedWidgets";
import { PageSpeedPanel } from "./PageSpeedPanel";
import type {
  SeoRedirectRecord,
  TechnicalSeoAuditReport,
} from "@/lib/cms-types";

export default function SeoDashboardClient({
  initialReport,
  initialRedirects,
}: {
  initialReport: TechnicalSeoAuditReport;
  initialRedirects: SeoRedirectRecord[];
}) {
  const [report, setReport] = useState<TechnicalSeoAuditReport>(initialReport);
  const [redirects, setRedirects] = useState<SeoRedirectRecord[]>(initialRedirects);
  const [severityFilter, setSeverityFilter] = useState<
    "all" | "critical" | "warning" | "info"
  >("all");
  const [activeTab, setActiveTab] = useState<
    "issues" | "external" | "orphans" | "redirects"
  >("issues");
  const [refreshing, setRefreshing] = useState(false);
  const [checkingLinks, setCheckingLinks] = useState(false);

  // Redirect creation form state
  const [sourcePath, setSourcePath] = useState("");
  const [destPath, setDestPath] = useState("");
  const [statusCode, setStatusCode] = useState<301 | 302 | 307 | 308>(301);
  const [reason, setReason] = useState("");
  const [savingRedirect, setSavingRedirect] = useState(false);

  async function handleRefreshAudit() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/seo/audit?refresh=1");
      const data = await res.json();
      if (res.ok && data.report) {
        setReport(data.report);
        toast.success("Technical SEO audit refreshed.");
      }
    } catch {
      toast.error("Failed refreshing audit.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleCheckExternalLinks() {
    setCheckingLinks(true);
    try {
      const res = await fetch("/api/admin/seo/links/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        setReport(data.report);
        toast.success(`Checked ${data.results?.length || 0} external links securely.`);
      } else {
        toast.error(data.error || "External link check failed.");
      }
    } catch {
      toast.error("Network error checking external links.");
    } finally {
      setCheckingLinks(false);
    }
  }

  async function handleAddRedirect(e: React.FormEvent) {
    e.preventDefault();
    setSavingRedirect(true);
    try {
      const res = await fetch("/api/admin/seo/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_path: sourcePath,
          destination_path: destPath,
          status_code: statusCode,
          is_active: true,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.redirect) {
        toast.error(data.error || "Failed creating redirect.");
        return;
      }
      setRedirects((prev) => [
        data.redirect as SeoRedirectRecord,
        ...prev.filter((r) => r.id !== data.redirect.id),
      ]);
      setSourcePath("");
      setDestPath("");
      setReason("");
      toast.success("Redirect rule saved.");
      handleRefreshAudit();
    } finally {
      setSavingRedirect(false);
    }
  }

  async function handleDeleteRedirect(id: string) {
    const res = await fetch(`/api/admin/seo/redirects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Failed deleting redirect.");
      return;
    }
    setRedirects((prev) => prev.filter((r) => r.id !== id));
    toast.success("Redirect deleted.");
  }

  const visibleIssues =
    severityFilter === "all"
      ? report.issues
      : report.issues.filter((i) => i.severity === severityFilter);

  return (
    <div className="space-y-6 pb-12 min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
            Technical Audit &amp; Crawl Hygiene
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]">
            Technical SEO &amp; Redirects
          </h1>
          <p className="text-sm text-[#6B5E55]">
            Monitor site health, metadata duplicates, heading counts, orphan pages, SSRF-protected external link checks, and 301 redirects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13] hover:bg-[#FAF7F2]"
          >
            <FileCode2 className="w-3.5 h-3.5 text-[#9F7A38]" /> sitemap.xml
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13] hover:bg-[#FAF7F2]"
          >
            <Globe className="w-3.5 h-3.5 text-[#9F7A38]" /> robots.txt
          </a>
          <button
            type="button"
            disabled={checkingLinks}
            onClick={handleCheckExternalLinks}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs font-bold text-[#2D1C13] hover:bg-[#FAF7F2] disabled:opacity-50"
          >
            {checkingLinks ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Link2 className="w-3.5 h-3.5 text-[#9F7A38]" />}
            <span>Check External Links</span>
          </button>
          <button
            type="button"
            disabled={refreshing}
            onClick={handleRefreshAudit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D1C13] text-white text-xs font-bold hover:bg-[#1a0a05] disabled:opacity-50"
          >
            {refreshing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5 text-[#C5A059]" />}
            <span>Re-run Audit</span>
          </button>
        </div>
      </div>

      {/* Health Score & Stat Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 shadow-2xs flex items-center">
          <ScoreRing score={report.healthScore} label="Site Health" size={88} />
        </div>
        <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 shadow-2xs space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
            Issues Breakdown
          </p>
          <div className="flex items-center gap-3 pt-1">
            <span className="text-sm font-bold text-red-700">
              {report.stats.criticalIssues} Critical
            </span>
            <span className="text-sm font-bold text-amber-700">
              {report.stats.warningIssues} Warn
            </span>
            <span className="text-sm font-bold text-slate-600">
              {report.stats.infoIssues} Info
            </span>
          </div>
          <p className="text-[11px] text-[#6B5E55]">
            {report.cached ? "Cached audit snapshot" : "Fresh audit"} &bull;{" "}
            {new Date(report.checkedAt).toLocaleTimeString()}
          </p>
        </div>
        <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 shadow-2xs space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
            Index &amp; Sitemap Coverage
          </p>
          <p className="text-2xl font-serif font-bold text-[#2D1C13]">
            {report.stats.sitemapCount} URLs
          </p>
          <p className="text-[11px] text-[#6B5E55]">
            {report.stats.totalPages} CMS pages &bull; {report.stats.publishedBlogs} live articles
          </p>
        </div>
        <div className="rounded-3xl border border-[#EAE3D6] bg-white p-5 shadow-2xs space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
            Links, Orphans &amp; 301s
          </p>
          <p className="text-sm font-bold text-[#2D1C13]">
            {report.stats.brokenLinks} Broken Links &bull; {report.stats.orphanPages} Orphans
          </p>
          <p className="text-[11px] text-[#6B5E55]">
            {report.stats.activeRedirects} active 301 redirects &bull;{" "}
            {report.stats.pendingExternalLinks} pending link checks
          </p>
        </div>
      </div>

      <PageSpeedPanel dashboard revision={report.checkedAt} />

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#EAE3D6] pb-2">
        {[
          { key: "issues", label: `All Issues (${report.issues.length})` },
          { key: "external", label: `External Links (${report.externalLinks.length})` },
          { key: "orphans", label: `Orphan Pages (${report.orphanUrls.length})` },
          { key: "redirects", label: `301 Redirects (${redirects.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === t.key
                ? "bg-[#2D1C13] text-white"
                : "bg-white border border-[#EAE3D6] text-[#2D1C13] hover:bg-[#FAF7F2]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Audit Issues */}
      {activeTab === "issues" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {(["all", "critical", "warning", "info"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize ${
                  severityFilter === sev
                    ? "bg-[#C5A059] text-[#1a0a05] font-bold"
                    : "bg-white border border-[#EAE3D6] text-[#6B5E55]"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {visibleIssues.map((issue) => (
              <div
                key={issue.id}
                className="rounded-2xl border border-[#EAE3D6] bg-white p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {issue.severity === "critical" ? (
                    <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  ) : issue.severity === "warning" ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-[#2D1C13]">{issue.title}</span>
                      <span className="text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#FAF7F2] border border-[#EAE3D6] text-[#6B5E55]">
                        {issue.affectedUrl}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C4A3E] mt-0.5">{issue.description}</p>
                  </div>
                </div>

                {issue.editUrl && (
                  <Link
                    href={issue.editUrl}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#2D1C13] text-white text-xs font-bold shrink-0 hover:bg-[#1a0a05]"
                  >
                    <span>Fix / Edit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            ))}

            {visibleIssues.length === 0 && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-sm font-semibold text-emerald-800">
                No {severityFilter === "all" ? "" : severityFilter} issues found!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: External Link Status */}
      {activeTab === "external" && (
        <div className="rounded-3xl border border-[#EAE3D6] bg-white overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b border-[#EAE3D6] text-[#6B5E55]">
              <tr>
                <th className="px-5 py-3 font-bold">External URL</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">HTTP / Security Detail</th>
                <th className="px-4 py-3 font-bold">Last Checked</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3D6]">
              {report.externalLinks.map((link) => (
                <tr key={link.id}>
                  <td className="px-5 py-3 font-mono text-[11px] max-w-md truncate">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0B362A] hover:underline inline-flex items-center gap-1"
                    >
                      {link.url} <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] uppercase ${
                        link.status === "ok"
                          ? "bg-emerald-50 text-emerald-700"
                          : link.status === "pending"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-red-50 text-red-700"
                      }`}
                    >
                      {link.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#6B5E55]">
                    {link.http_status
                      ? `HTTP ${link.http_status}`
                      : link.error_message || "Pending check"}
                  </td>
                  <td className="px-4 py-3 text-[#6B5E55]">
                    {link.checked_at ? new Date(link.checked_at).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
              {report.externalLinks.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-[#6B5E55]">
                    No external links detected in current blog content.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Orphan URLs */}
      {activeTab === "orphans" && (
        <div className="space-y-2.5">
          {report.orphanUrls.map((o) => (
            <div
              key={o.url}
              className="rounded-2xl border border-[#EAE3D6] bg-white p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-bold text-sm text-[#2D1C13]">{o.title}</p>
                <p className="text-xs font-mono text-[#6B5E55]">{o.url}</p>
              </div>
              <Link
                href={o.editUrl}
                className="px-3.5 py-2 rounded-xl bg-[#2D1C13] text-white text-xs font-bold"
              >
                Edit Content
              </Link>
            </div>
          ))}
          {report.orphanUrls.length === 0 && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-sm font-semibold text-emerald-800">
              All published pages and articles are connected internally.
            </div>
          )}
        </div>
      )}

      {/* Tab 4: 301 Redirect Manager */}
      {activeTab === "redirects" && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddRedirect}
            className="rounded-3xl border border-[#EAE3D6] bg-white p-5 grid sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Old Source Path
              </label>
              <input
                type="text"
                required
                value={sourcePath}
                onChange={(e) => setSourcePath(e.target.value)}
                placeholder="/old-page-slug"
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                Destination Path / URL
              </label>
              <input
                type="text"
                required
                value={destPath}
                onChange={(e) => setDestPath(e.target.value)}
                placeholder="/blog/new-slug"
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#2D1C13] mb-1">
                HTTP Status
              </label>
              <select
                value={statusCode}
                onChange={(e) => setStatusCode(Number(e.target.value) as 301 | 302 | 307 | 308)}
                className="w-full px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-bold"
              >
                <option value={301}>301 Permanent</option>
                <option value={302}>302 Temporary</option>
                <option value={308}>308 Permanent</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={savingRedirect}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2D1C13] text-white text-xs font-bold hover:bg-[#1a0a05]"
              >
                <Plus className="w-3.5 h-3.5 text-[#C5A059]" /> Add 301
              </button>
            </div>
          </form>

          <div className="rounded-3xl border border-[#EAE3D6] bg-white overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] border-b border-[#EAE3D6] text-[#6B5E55]">
                <tr>
                  <th className="px-5 py-3 font-bold">Source</th>
                  <th className="px-4 py-3 font-bold">Destination</th>
                  <th className="px-4 py-3 font-bold">Code</th>
                  <th className="px-4 py-3 font-bold">Hits</th>
                  <th className="px-4 py-3 font-bold">Reason</th>
                  <th className="px-5 py-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D6]">
                {redirects.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3 font-mono font-semibold text-[#2D1C13]">
                      {r.source_path}
                    </td>
                    <td className="px-4 py-3 font-mono text-[#0B362A]">
                      {r.destination_path}
                    </td>
                    <td className="px-4 py-3 font-bold">{r.status_code}</td>
                    <td className="px-4 py-3 text-[#6B5E55]">{r.hit_count}</td>
                    <td className="px-4 py-3 text-[#6B5E55] max-w-xs truncate">
                      {r.reason || "—"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteRedirect(r.id)}
                        className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {redirects.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#6B5E55]">
                      No 301 redirects configured yet. Changing a published blog slug automatically adds one here.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
