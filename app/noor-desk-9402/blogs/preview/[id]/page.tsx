import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Eye, ShieldCheck, UserCheck } from "lucide-react";
import { RichMarkdownContent } from "@/components/blog/RichMarkdownContent";
import { requireAdminPage } from "@/lib/admin-auth";
import { adminHref } from "@/lib/admin-routes";
import { getBlogPostById, getBlogPostBySlug } from "@/services/blog.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Authenticated Article Preview | Al Kahaf Academy Admin",
  robots: { index: false, follow: false },
};

export default async function AuthenticatedBlogPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const post = (await getBlogPostById(id)) || (await getBlogPostBySlug(id, { includeUnpublished: true }));
  if (!post) notFound();

  return (
    <div className="max-w-4xl mx-auto pb-16 space-y-6">
      <div className="rounded-2xl bg-[#1a0a05] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border border-[#C5A059]/40">
        <div className="flex items-center gap-2 text-xs">
          <Eye className="w-4 h-4 text-[#C5A059]" />
          <span className="font-bold">Authenticated Preview</span>
          <span className="px-2 py-0.5 rounded-full bg-white/15 uppercase font-bold text-[10px]">
            {post.status}
          </span>
          <span className="text-[#E6DDD1]">SEO: {post.seo_score}%</span>
        </div>
        <Link
          href={adminHref(`/blogs/${post.id}`)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C5A059] text-[#1a0a05] text-xs font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Editor
        </Link>
      </div>

      <article className="bg-[#FCFBF8] text-[#2D1C13] rounded-3xl border border-[#EAE3D6] overflow-hidden shadow-sm">
        <header className="p-7 sm:p-10 bg-gradient-to-br from-[#FCFBF8] via-[#FAF7F2] to-[#F5F0E6] border-b border-[#EAE3D6] space-y-5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 font-bold text-[#9F7A38]">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#5C4A3E]">
              <Clock className="w-3.5 h-3.5 text-[#9F7A38]" /> {post.read_time} ({post.word_count} words)
            </span>
            <span className="inline-flex items-center gap-1 text-[#5C4A3E]">
              <Calendar className="w-3.5 h-3.5 text-[#9F7A38]" />{" "}
              {post.scheduled_for
                ? `Scheduled: ${new Date(post.scheduled_for).toLocaleString()}`
                : post.published_at
                  ? `Published: ${new Date(post.published_at).toLocaleDateString()}`
                  : "Unpublished Draft"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#2D1C13] leading-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-base sm:text-lg text-[#5C4A3E] leading-relaxed">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-[#EAE3D6]">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#9F7A38]" />
              <span>
                By <strong>{post.author_name}</strong> ({post.author_role})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Reviewed by {post.reviewer_name}</span>
            </div>
          </div>
        </header>

        {post.featured_image_url && (
          <figure className="border-b border-[#EAE3D6] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              className="w-full max-h-[460px] object-cover"
            />
            {post.featured_image_caption && (
              <figcaption className="px-7 py-3 text-xs text-[#6B5E55] bg-[#FAF7F2] border-t border-[#EAE3D6]">
                {post.featured_image_caption}
              </figcaption>
            )}
          </figure>
        )}

        <div className="p-7 sm:p-10 space-y-8">
          <RichMarkdownContent markdown={post.content_markdown} />

          {post.faqs.length > 0 && (
            <section className="pt-8 border-t border-[#EAE3D6] space-y-4">
              <h2 className="text-2xl font-serif font-bold text-[#2D1C13]">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {post.faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#EAE3D6] bg-white p-5 space-y-1.5"
                  >
                    <h3 className="font-serif font-bold text-base text-[#2D1C13]">
                      {faq.question}
                    </h3>
                    <p className="text-sm text-[#5C4A3E] leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
