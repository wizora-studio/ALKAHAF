import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/cms-image";
import { notFound, permanentRedirect } from "next/navigation";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Newsletter from "@/components/sections/newsletter";
import { RichMarkdownContent } from "@/components/blog/RichMarkdownContent";
import { MediaScope } from "@/components/ui/server-image";
import { getDictionary } from "@/lib/dictionary";
import {
  ArticleJsonLd,
  Breadcrumbs,
  ENTITY_STATEMENT,
  FAQPageJsonLd,
} from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { isDynamicImageSrc } from "@/lib/cms-sections";
import { getPublicBlogPost, listPublicBlogCards } from "@/services/blog.service";
import { lookupActiveRedirect } from "@/services/redirect-lookup";
import {
  BookOpen,
  Check,
  Clock,
  Calendar,
  UserCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export const revalidate = 86400;

export async function generateStaticParams() {
  // Dev resolves each slug on demand. Only enumerate posts for a production build.
  if (process.env.NODE_ENV === "development") return [];
  const posts = await listPublicBlogCards();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPost(slug);
  if (!post) {
    return {
      title: "Guide Not Found",
      description: "Explore Al Kahaf Academy's online Quran and Tajweed learning guides.",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  return buildPageMetadata({
    title: post.seo_title || post.title,
    description: post.meta_description || post.excerpt,
    path: `/blog/${post.slug}`,
    canonicalUrl: post.canonical_url || undefined,
    ogImage: post.og_image || post.featured_image_url || undefined,
    noindex: post.noindex,
    type: "article",
    publishedTime: (post.published_at || post.created_at).slice(0, 10),
    modifiedTime: post.updated_at.slice(0, 10),
    keywords: Array.from(
      new Set([
        ...(post.focus_keyword ? [post.focus_keyword] : []),
        ...post.secondary_keywords,
        post.title,
        post.category,
        "Al Kahaf Academy",
      ]),
    ),
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, dict, allPublished] = await Promise.all([
    getPublicBlogPost(slug),
    getDictionary(),
    listPublicBlogCards(),
  ]);
  if (!post) {
    const redirectHit = await lookupActiveRedirect(`/blog/${slug}`);
    if (redirectHit) {
      permanentRedirect(redirectHit.destination_path);
    }
    notFound();
  }

  const relatedPosts = (() => {
    const sameCategory = allPublished.filter(
      (p) => p.slug !== post.slug && p.category === post.category,
    );
    const others = allPublished.filter(
      (p) => p.slug !== post.slug && p.category !== post.category,
    );
    return [...sameCategory, ...others].slice(0, 3);
  })();

  const displayPublishedDate = (post.published_at || post.created_at).slice(0, 10);
  const displayModifiedDate = post.updated_at.slice(0, 10);

  return (
    <main className="bg-[#FCFBF8] text-[#2D1C13] overflow-hidden min-h-screen">
      <ArticleJsonLd
        article={{
          headline: post.title,
          description: post.meta_description || post.excerpt,
          url: `/blog/${post.slug}`,
          datePublished: displayPublishedDate,
          dateModified: displayModifiedDate,
          authorName: post.author_name,
          image: post.featured_image_url || "/images/og-preview.png",
        }}
      />
      {post.faqs.length > 0 && <FAQPageJsonLd faqs={post.faqs} />}
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs
        items={[
          { name: "Guides & Blog", href: "/blog" },
          { name: post.title, href: `/blog/${post.slug}` },
        ]}
      />

      {/* Article Header (single rendered H1) */}
      <header className="pt-28 pb-12 md:pt-32 md:pb-16 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3.5 py-1 rounded-full bg-[#FAF5EC] border border-[#C5A059]/30 font-bold text-[#9F7A38]">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#6E5C4F] font-medium">
              <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
              {post.read_time}
            </span>
            <span className="inline-flex items-center gap-1 text-[#6E5C4F] font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
              Updated {displayModifiedDate}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#2D1C13] leading-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-base sm:text-lg text-[#5C4A3E] leading-relaxed">
              {post.excerpt}
            </p>
          )}

          {/* Author & Scholarly Review Byline */}
          <div className="pt-4 border-t border-[#EAE3D6] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#5C4A3E]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FAF5EC] border border-[#C5A059]/40 flex items-center justify-center text-[#9F7A38] font-bold">
                AK
              </div>
              <div>
                <p className="font-bold text-[#2D1C13]">{post.author_name}</p>
                <p>{post.author_role}</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6]">
              <UserCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
              <span>
                Reviewed by: <strong className="text-[#2D1C13]">{post.reviewer_name}</strong>
              </span>
            </div>
          </div>
        </div>
      </header>

      <MediaScope sources={[
        post.featured_image_url,
        ...Array.from(post.content_markdown.matchAll(/!\[[^\]]*\]\(([^)\s"]+)/g), m => m[1]),
      ]}>
      {/* Featured Image with Caption if custom or captioned */}
      {post.featured_image_url &&
        (post.featured_image_caption ||
          post.featured_image_url.startsWith("/api/media/") ||
          post.featured_image_url.startsWith("http")) && (
          <div className="bg-[#FAF7F2] border-b border-[#EAE3D6] py-8">
            <figure className="max-w-4xl mx-auto px-5 sm:px-10">
              <div className="rounded-3xl overflow-hidden border border-[#EAE3D6] bg-white shadow-sm">
                <Image
                  src={post.featured_image_url}
                  alt={post.featured_image_alt || post.title}
                  width={1376}
                  height={768}
                  priority
                  quality={75}
                  sizes="(max-width: 896px) 100vw, 896px"
                  unoptimized={isDynamicImageSrc(post.featured_image_url)}
                  className="w-full h-auto max-h-[460px] object-cover"
                />
                {post.featured_image_caption && (
                  <figcaption className="px-5 py-3 text-xs text-[#6B5E55] bg-[#FAF7F2] border-t border-[#EAE3D6]">
                    {post.featured_image_caption}
                  </figcaption>
                )}
              </div>
            </figure>
          </div>
        )}

      {/* Article Body */}
      <article className="py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-12">
          {/* Key Takeaways Box */}
          {post.key_takeaways.length > 0 && (
            <div className="bg-white rounded-3xl p-7 sm:p-8 border border-[#C5A059]/40 shadow-xs space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
                <Sparkles className="w-4 h-4" />
                Key Takeaways
              </div>
              <ul className="space-y-3">
                {post.key_takeaways.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#2D1C13] font-medium"
                  >
                    <Check className="w-4 h-4 text-[#C5A059] shrink-0 mt-1 stroke-[3]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sanitized Rich Markdown Sections (H2-H4, formatting, lists, quotes, tables, links) */}
          <RichMarkdownContent markdown={post.content_markdown} />

          {/* Tags Strip */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#EAE3D6]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#6E5C4F]">
                Topics:
              </span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-white border border-[#EAE3D6] text-xs font-semibold text-[#2D1C13]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Related Course Callout */}
          <div className="bg-[#2D1C13] text-white rounded-3xl p-8 sm:p-10 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6C786]">
              <BookOpen className="w-4 h-4" />
              Recommended 1-on-1 Course
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold">
              {post.related_course_title}
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              {ENTITY_STATEMENT} Practice live 1-on-1 with our certified male and female teachers and receive a personalized evaluation during your 3-day free trial.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href={`/courses/${post.related_course_slug}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-[#2D1C13] bg-[#E6C786] hover:bg-white transition-all"
              >
                <span>View Course Syllabus</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/free-trial"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white border border-white/25 hover:bg-white/10 transition-all"
              >
                <span>Book 3-Day Free Trial</span>
              </Link>
            </div>
          </div>

          {/* Article FAQs */}
          {post.faqs.length > 0 && (
            <section className="space-y-5 pt-4">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {post.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-6 border border-[#EAE3D6] space-y-2"
                  >
                    <h3 className="text-lg font-serif font-bold text-[#2D1C13]">
                      {faq.question}
                    </h3>
                    <p className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
      </MediaScope>

      {/* Related Guides */}
      <section className="py-16 bg-white border-t border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]">
              More Quran Learning Guides
            </h2>
            <Link
              href="/blog"
              className="text-xs font-bold uppercase tracking-wider text-[#9F7A38] hover:underline"
            >
              View All Guides →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {relatedPosts.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="group bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] hover:border-[#C5A059] transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9F7A38]">
                    {item.category}
                  </span>
                  <h3 className="text-lg font-serif font-bold text-[#2D1C13] group-hover:text-[#9F7A38] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5C4A3E] line-clamp-2">
                    {item.excerpt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2D1C13] group-hover:text-[#9F7A38]">
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
