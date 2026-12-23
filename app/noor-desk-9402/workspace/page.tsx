import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Paintbrush,
  FileText,
  Image as ImageIcon,
  SearchCheck,
  Users,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import { adminHref } from "@/lib/admin-routes";
import { listBlogPosts } from "@/services/blog.service";
import { listCmsPages } from "@/services/cms.service";
import WorkspaceLogoutButton from "../components/WorkspaceLogoutButton";

export const dynamic = "force-dynamic";

export default async function AdminWorkspaceHubPage() {
  const admin = await requireAdminPage();
  const [pages, posts] = await Promise.all([listCmsPages(), listBlogPosts()]);

  const publishedPosts = posts.filter((p) => p.status === "published").length;
  const scheduledPosts = posts.filter((p) => p.status === "scheduled").length;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#FCFBF8] via-[#FAF6EE] to-[#F3ECD9]/45">
      {/* Standalone Workspace Header (no CRM sidebar on chooser screen) */}
      <header className="sticky top-0 z-30 bg-[#1a0a05] text-[#F5EFE6] border-b border-[#C5A059]/30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-9 w-9 rounded-xl bg-[#FCFBF8] p-1 shadow-sm shrink-0 overflow-hidden">
              <Image
                src="/images/alkahaf-emblem.png"
                alt="Al Kahaf Academy"
                width={40}
                height={40}
                sizes="36px"
                className="object-contain w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <p className="font-serif text-sm sm:text-base font-bold tracking-tight text-[#FCFBF8] truncate">
                Al Kahaf Academy
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#C5A059] truncate">
                Choose Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:block text-right pr-2 border-r border-white/15">
              <p className="text-xs font-semibold text-[#FCFBF8] truncate max-w-[180px]">
                {admin.name}
              </p>
              <p className="text-[10px] text-[#BBAE9F] truncate max-w-[180px]">
                {admin.email}
              </p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#E5DCD2] hover:text-white bg-white/8 hover:bg-white/14 border border-white/10 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>View Website</span>
            </Link>
            <WorkspaceLogoutButton />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Header */}
        <div className="rounded-3xl bg-gradient-to-br from-[#2D1C13] via-[#1a0a05] to-[#120603] text-white p-7 sm:p-10 border border-[#C5A059]/35 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#E7C675] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" /> Al Kahaf Academy Workspace
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight">
                Assalamu Alaikum, {admin.name}
              </h1>
              <p className="text-sm sm:text-base text-[#E6DDD1] leading-relaxed">
                Choose where you want to go: open the <strong>Main Admin Panel</strong> for CRM, Leads, WhatsApp Inbox, Blogs, Media &amp; SEO, or launch the <strong>Visual Page Builder</strong> to edit the website directly.
              </p>
            </div>
            <div className="flex flex-wrap md:flex-nowrap gap-2.5 text-xs text-[#E6DDD1] shrink-0">
              <div className="px-4 py-2.5 rounded-2xl bg-white/8 border border-white/15 md:min-w-[112px]">
                <p className="font-bold text-lg text-[#E7C675]">{pages.length}</p>
                <p className="whitespace-nowrap">CMS Pages</p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/8 border border-white/15 md:min-w-[126px]">
                <p className="font-bold text-lg text-[#E7C675]">{publishedPosts}</p>
                <p className="whitespace-nowrap">Published Articles</p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/8 border border-white/15 md:min-w-[122px]">
                <p className="font-bold text-lg text-[#E7C675]">{scheduledPosts}</p>
                <p className="whitespace-nowrap">Scheduled Posts</p>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Two Options */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Option 1: Main Admin Panel */}
          <div className="rounded-3xl border-2 border-[#EAE3D6] hover:border-[#2D1C13]/60 bg-white p-7 sm:p-8 flex flex-col justify-between shadow-sm hover:shadow-lg transition-all">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] flex items-center justify-center text-[#2D1C13]">
                <LayoutDashboard className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#2D1C13]">
                  Main Admin Panel
                </h2>
                <p className="text-sm text-[#6B5E55] mt-1.5 leading-relaxed">
                  Access student leads, WhatsApp CRM inbox, enrollments, plus integrated Blog Management, Media Library, and Technical SEO tools.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <Link
                  href={adminHref("/blogs")}
                  className="flex items-center gap-2 p-3 rounded-2xl bg-[#FAF7F2] hover:bg-[#F5F1E8] border border-[#EAE3D6] text-xs font-bold text-[#2D1C13]"
                >
                  <FileText className="w-4 h-4 text-[#9F7A38]" /> Blog Management
                </Link>
                <Link
                  href={adminHref("/media")}
                  className="flex items-center gap-2 p-3 rounded-2xl bg-[#FAF7F2] hover:bg-[#F5F1E8] border border-[#EAE3D6] text-xs font-bold text-[#2D1C13]"
                >
                  <ImageIcon className="w-4 h-4 text-[#9F7A38]" /> Media Library
                </Link>
                <Link
                  href={adminHref("/seo")}
                  className="flex items-center gap-2 p-3 rounded-2xl bg-[#FAF7F2] hover:bg-[#F5F1E8] border border-[#EAE3D6] text-xs font-bold text-[#2D1C13]"
                >
                  <SearchCheck className="w-4 h-4 text-[#9F7A38]" /> Technical SEO
                </Link>
                <Link
                  href={adminHref("/leads")}
                  className="flex items-center gap-2 p-3 rounded-2xl bg-[#FAF7F2] hover:bg-[#F5F1E8] border border-[#EAE3D6] text-xs font-bold text-[#2D1C13]"
                >
                  <Users className="w-4 h-4 text-[#9F7A38]" /> Leads &amp; Inbox
                </Link>
              </div>
            </div>

            <Link
              href={adminHref("/")}
              className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl bg-[#2D1C13] hover:bg-[#1a0a05] text-white font-bold text-sm transition-colors"
            >
              <span>Open Main Admin Panel</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Option 2: Visual Page Builder */}
          <div className="rounded-3xl border-2 border-[#C5A059]/70 bg-gradient-to-b from-[#FFFDF9] to-white p-7 sm:p-8 flex flex-col justify-between shadow-md hover:shadow-xl transition-all">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C5A059] to-[#9F7A38] flex items-center justify-center text-white shadow">
                <Paintbrush className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#2D1C13]">
                  Visual Page Builder
                </h2>
                <p className="text-sm text-[#6B5E55] mt-1.5 leading-relaxed">
                  Opens your live Al Kahaf homepage immediately in an interactive editable preview. Click headings and text to type, swap images with alt text, update button links, switch desktop/tablet/mobile viewports, and edit live SEO checklists.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-[#354B43] pt-1">
                <li>• Direct inline editing on the real homepage &amp; {pages.length - 1} landing/course pages</li>
                <li>• Undo / Redo history, Discard, unsaved warnings, and explicit Save live</li>
                <li>• Live SEO Title, Meta Description, SERP &amp; checklist drawer</li>
              </ul>
            </div>

            <Link
              href={adminHref("/builder")}
              className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#C5A059] to-[#9F7A38] hover:brightness-105 text-[#1a0a05] font-bold text-sm shadow transition-all"
            >
              <span>Launch Visual Page Builder</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
