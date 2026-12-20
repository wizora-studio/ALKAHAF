"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Clock,
  CheckCircle2,
  FileEdit,
  Trash2,
  ArrowUpDown,
} from "lucide-react";
import { toast } from "sonner";
import { adminHref } from "@/lib/admin-routes";
import type { BlogPostRecord, BlogPostStatus } from "@/lib/cms-types";
import { BLOG_PUBLISH_MIN_SEO_SCORE } from "@/lib/seo-scoring";

export default function BlogListClient({
  initialPosts,
}: {
  initialPosts: BlogPostRecord[];
}) {
  const [posts, setPosts] = useState<BlogPostRecord[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BlogPostStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "newest" | "oldest" | "seo_desc" | "seo_asc" | "title_asc"
  >("newest");

  const categories = useMemo(
    () => Array.from(new Set(posts.map((p) => p.category))).sort(),
    [posts],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = posts.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.focus_keyword.toLowerCase().includes(q) ||
          p.author_name.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return (a.published_at || a.updated_at).localeCompare(
          b.published_at || b.updated_at,
        );
      }
      if (sortBy === "seo_desc") return b.seo_score - a.seo_score;
      if (sortBy === "seo_asc") return a.seo_score - b.seo_score;
      if (sortBy === "title_asc") return a.title.localeCompare(b.title);
      return (b.published_at || b.updated_at).localeCompare(
        a.published_at || a.updated_at,
      );
    });
  }, [posts, search, statusFilter, categoryFilter, sortBy]);

  async function handleDelete(post: BlogPostRecord) {
    if (!window.confirm(`Delete "${post.title}" permanently?`)) return;
    const res = await fetch(`/api/admin/blogs/${post.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed deleting article.");
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    toast.success("Article deleted.");
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
            Editorial Publishing &amp; SEO Gate
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]">
            Blog Management
          </h1>
          <p className="text-sm text-[#6B5E55]">
            Manage drafts, scheduled articles, revisions, and live SEO scores (minimum {BLOG_PUBLISH_MIN_SEO_SCORE}% required to publish or schedule).
          </p>
        </div>

        <Link
          href={adminHref("/blogs/new")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D1C13] hover:bg-[#1a0a05] text-white text-xs font-bold shadow"
        >
          <Plus className="w-4 h-4 text-[#C5A059]" /> New Blog Article
        </Link>
      </div>

      {/* Filters & Sorting */}
      <div className="rounded-2xl border border-[#EAE3D6] bg-white p-4 flex flex-wrap items-center gap-3 shadow-2xs min-w-0">
        <div className="relative flex-1 min-w-0 sm:min-w-[220px] basis-full sm:basis-auto">
          <Search className="w-4 h-4 text-[#6B5E55] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, slug, focus keyword, author..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as BlogPostStatus | "all")}
          className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-semibold"
        >
          <option value="all">All Statuses ({posts.length})</option>
          <option value="published">
            Published ({posts.filter((p) => p.status === "published").length})
          </option>
          <option value="scheduled">
            Scheduled ({posts.filter((p) => p.status === "scheduled").length})
          </option>
          <option value="draft">
            Drafts ({posts.filter((p) => p.status === "draft").length})
          </option>
        </select>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-semibold"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#6B5E55]" />
          <select
            aria-label="Sort posts"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-transparent font-semibold focus:outline-none"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="seo_desc">SEO score (High → Low)</option>
            <option value="seo_asc">SEO score (Low → High)</option>
            <option value="title_asc">Title (A → Z)</option>
          </select>
        </div>
      </div>

      {/* Blog Table */}
      <div className="rounded-3xl border border-[#EAE3D6] bg-white overflow-hidden shadow-2xs max-w-full">
        <div className="w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b border-[#EAE3D6] text-[#6B5E55] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3.5 font-bold">Article</th>
                <th className="px-3 py-3.5 font-bold">Category</th>
                <th className="px-3 py-3.5 font-bold">Status</th>
                <th className="px-3 py-3.5 font-bold">SEO Score</th>
                <th className="px-3 py-3.5 font-bold">Readability</th>
                <th className="px-3 py-3.5 font-bold">Words</th>
                <th className="sticky right-0 z-10 bg-[#FAF7F2] border-l border-[#EAE3D6] px-4 py-3.5 font-bold text-right shadow-[-6px_0_12px_-6px_rgba(45,28,19,0.08)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3D6]">
              {filtered.map((post) => {
                const blocked = post.seo_score < BLOG_PUBLISH_MIN_SEO_SCORE;
                return (
                  <tr key={post.id} className="group hover:bg-[#FCFBF8]">
                    <td className="px-4 py-3.5 max-w-[260px] xl:max-w-[340px]">
                      <Link
                        href={adminHref(`/blogs/${post.id}`)}
                        className="font-bold text-sm text-[#2D1C13] hover:text-[#9F7A38] line-clamp-1"
                      >
                        {post.title}
                      </Link>
                      <p className="text-[11px] text-[#6B5E55] font-mono truncate mt-0.5">
                        /blog/{post.slug}
                      </p>
                      <p className="text-[11px] text-[#6B5E55] mt-0.5">
                        By {post.author_name} &bull; Rev {post.revision}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <span className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#EAE3D6] text-[11px] font-semibold text-[#2D1C13] whitespace-nowrap">
                        {post.category}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      {post.status === "published" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3" /> Published
                        </span>
                      )}
                      {post.status === "scheduled" && (
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold whitespace-nowrap">
                            <Clock className="w-3 h-3" /> Scheduled
                          </span>
                          {post.scheduled_for && (
                            <p className="text-[10px] text-[#6B5E55]">
                              {new Date(post.scheduled_for).toLocaleString()}
                            </p>
                          )}
                        </div>
                      )}
                      {post.status === "draft" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold whitespace-nowrap">
                          <FileEdit className="w-3 h-3" /> Draft
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-bold text-xs ${
                          blocked
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : post.seo_score >= 80
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {post.seo_score}% {blocked ? "• Blocked" : ""}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <span className="font-semibold text-[#2D1C13]">
                        {post.readability_score}%
                      </span>
                    </td>

                    <td className="px-3 py-3.5 text-[#6B5E55] whitespace-nowrap">
                      {post.word_count} words
                      <br />
                      <span className="text-[10.5px]">{post.read_time}</span>
                    </td>

                    <td className="sticky right-0 z-10 bg-white group-hover:bg-[#FCFBF8] border-l border-[#EAE3D6] px-3 sm:px-4 py-3.5 text-right whitespace-nowrap shadow-[-6px_0_12px_-6px_rgba(45,28,19,0.08)]">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={
                            post.status === "published"
                              ? `/blog/${post.slug}`
                              : adminHref(`/blogs/preview/${post.id}`)
                          }
                          target="_blank"
                          aria-label={post.status === "published" ? `View live: ${post.title}` : `Preview: ${post.title}`}
                          className="p-2 rounded-lg border border-[#EAE3D6] hover:bg-[#FAF7F2] text-[#2D1C13]"
                          title={post.status === "published" ? "View Live" : "Authenticated Preview"}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={adminHref(`/blogs/${post.id}`)}
                          aria-label={`Edit: ${post.title}`}
                          className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#2D1C13] text-white font-semibold hover:bg-[#1a0a05]"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
                          aria-label={`Delete: ${post.title}`}
                          className="p-2 rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                          title="Delete post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#6B5E55]">
                    No articles match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="lg:hidden px-4 py-2 text-[11px] text-[#6B5E55] bg-[#FAF7F2] border-t border-[#EAE3D6]">
          Swipe table sideways to view all columns. Preview, Edit &amp; Delete stay pinned on the right.
        </p>
      </div>
    </div>
  );
}
