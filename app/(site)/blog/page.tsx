import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PagesHero from "@/components/sections/pageshero";
import Newsletter from "@/components/sections/newsletter";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsText } from "@/lib/cms-sections";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs, ENTITY_STATEMENT } from "@/components/seo/JsonLd";
import { listPublicBlogCards } from "@/services/blog.service";
import { BookOpen, ArrowRight, Clock, Calendar, UserCheck } from "lucide-react";

// Keep a short scheduled-post check on the listing. Articles cache for a day.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("blog", {
    title: "Quran & Tajweed Learning Guides",
    description:
      "Guides on learning Quran with Tajweed, Noorani Qaida for beginners, Hifz timelines and choosing an online Quran teacher, written for parents and students.",
    path: "/blog",
    keywords: [
      "Quran learning blog",
      "Tajweed guides for beginners",
      "Noorani Qaida vs Quran reading",
      "How long to memorize Quran",
      "Al Kahaf Academy guides",
    ],
  });
}

export default async function BlogIndexPage() {
  const [dict, cmsPage, posts] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("blog"),
    listPublicBlogCards(),
  ]);
  const s = cmsPage?.sections;
  const usesLegacyCutout =
    !cmsPage?.hero_image_url || cmsPage.hero_image_url === "/images/quran-hero.png";
  const heroImageSrc = usesLegacyCutout
    ? "/images/blog-guides-hero.png"
    : cmsPage.hero_image_url;
  const heroImageAlt = usesLegacyCutout
    ? "Open Holy Quran on a carved dark walnut rehal stand with wooden tasbih beads and leather notebook in a sunlit emerald and ivory Islamic study library"
    : cmsPage?.hero_image_alt ||
      "Open Holy Quran on a carved dark walnut rehal stand with wooden tasbih beads and leather notebook in a sunlit emerald and ivory Islamic study library";

  return (
    <main className="bg-[#FCFBF8] text-[#2D1C13] overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Guides & Blog", href: "/blog" }]} />

      <PagesHero
        title={cmsPage?.h1 || "Quran, Tajweed & Hifz Learning Guides"}
        description={
          cmsPage?.subtitle ||
          "Practical, scholar-reviewed educational articles for parents, adult beginners, and students learning the Holy Quran online."
        }
        imageSrc={heroImageSrc}
        imageAlt={heroImageAlt}
        badge={{
          text: cmsPage?.hero_badge || "Reviewed by Our Academic Council",
          icon: BookOpen,
        }}
        primaryAction={{
          text: cmsPage?.primary_cta_label || "Book 3-Day Free Trial",
          href: cmsPage?.primary_cta_href || "/free-trial",
        }}
        secondaryAction={{
          text: cmsPage?.secondary_cta_label || "Browse All Courses",
          href: cmsPage?.secondary_cta_href || "/courses",
        }}
      />

      {/* Editorial Authority Banner */}
      <section className="py-12 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              <UserCheck className="w-4 h-4" />
              <span data-cms="blogIndex.policyEyebrow">
                {cmsText(s, "blogIndex.policyEyebrow", "Editorial & Scholarly Review Policy")}
              </span>
            </div>
            <p data-cms="blogIndex.policyBody" className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed">
              {cmsText(
                s,
                "blogIndex.policyBody",
                `${ENTITY_STATEMENT} Every guide published in our learning hub is written and reviewed by certified Qaris, Qariahs, and Hifz supervisors to give families accurate, practical advice.`,
              )}
            </p>
          </div>
          <Link
            href={cmsHref(s, "blogIndex.policyHref", "/teachers")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6] hover:border-[#C5A059] text-xs font-bold text-[#2D1C13] shrink-0 transition-all"
          >
            <span data-cms="blogIndex.policyCta" data-cms-href="blogIndex.policyHref">
              {cmsText(s, "blogIndex.policyCta", "Meet Our Faculty Standards")}
            </span>
            <ArrowRight className="w-4 h-4 text-[#C5A059]" />
          </Link>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16 md:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => {
              const displayDate = (post.published_at || post.created_at).slice(0, 10);
              return (
                <article
                  key={post.slug}
                  className="bg-white rounded-3xl p-7 border border-[#EAE3D6] hover:border-[#C5A059]/60 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E5C4F]">
                      <span className="px-3 py-1 rounded-full bg-[#FAF5EC] border border-[#C5A059]/30 font-bold text-[#9F7A38]">
                        {post.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                        {post.read_time}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1C13] leading-snug">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="hover:text-[#9F7A38] transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-sm text-[#5C4A3E] leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-[#EAE3D6] space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#6E5C4F]">
                      <span className="font-semibold text-[#2D1C13]">{post.author_name}</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                        {displayDate}
                      </span>
                    </div>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center justify-between w-full px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-[#2D1C13] bg-[#FAF7F2] hover:bg-[#C5A059] hover:text-white transition-all"
                    >
                      <span>Read Complete Guide</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
