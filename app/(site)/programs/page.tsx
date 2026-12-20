import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Link from "@/components/ui/intent-link";
import FAQSection from "@/components/sections/faq";
import { Check, Clock, Calendar, Users, Monitor, ArrowRight, Globe } from "lucide-react";
import PagesHero from "@/components/sections/pageshero";
import ContactForm from "@/components/sections/contact-form";
import Newsletter from "@/components/sections/newsletter";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsText } from "@/lib/cms-sections";
import {
  LocalizedCourseStartingPrice,
  LocalizedPriceText,
} from "@/components/ui/LocalizedPriceText";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("programs", {
    title: "Programs: Tajweed, Hifz, Qaida & Arabic",
    description:
      "Explore Al Kahaf Academy's online Quran programs: Noorani Qaida, Quran with Tajweed, Hifz memorization, and Quranic Arabic for kids and adults worldwide.",
    path: "/programs",
    keywords: [
      "Online Quran Programs",
      "Quran with Tajweed online",
      "Hifz Quran online",
      "Quranic Arabic online",
      "Al Kahaf Academy programs",
    ],
  });
}

export default async function ProgramsPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("programs"),
  ]);
  const s = cmsPage?.sections;

  return (
    <main className="bg-[#FCFBF8] text-[#0B362A] overflow-hidden min-h-screen font-sans selection:bg-[#0B362A] selection:text-[#E7C675]">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Programs", href: "/programs" }]} />

      <PagesHero
        title={cmsPage?.h1 || dict.programsPage.hero.title}
        description={cmsPage?.subtitle || dict.programsPage.hero.description}
        imageSrc={cmsPage?.hero_image_url || "/images/islamic-academy-hall.png"}
        imageAlt={cmsPage?.hero_image_alt || "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers"}
        badge={{
          text: cmsPage?.hero_badge || "100% Online Worldwide",
          icon: Globe,
        }}
        primaryAction={{
          text: cmsPage?.primary_cta_label || "Book Free Trial",
          href: cmsPage?.primary_cta_href || "/admissions",
        }}
        secondaryAction={{
          text: cmsPage?.secondary_cta_label || "View Fee Plans",
          href: cmsPage?.secondary_cta_href || "/pricing",
        }}
      />

      {/* Programs List Section */}
      <section className="py-16 md:py-24 bg-[#F9F6EE] border-b border-[#E6DFCE]">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10 grid gap-8 md:gap-10">
          {/* Foundational Noorani Qaida Highlight */}
          <div
            id="foundation"
            className="relative bg-white rounded-[28px] p-7 sm:p-9 lg:p-10 shadow-[0_12px_34px_rgba(11,54,42,0.06)] border border-[#C69E4B]/40 hover:border-[#0B362A]/75 transition-all duration-300 flex flex-col lg:flex-row gap-8 lg:gap-10 group overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B362A] via-[#C69E4B] to-[#0B362A]"
            />
            <div className="w-full lg:w-2/3 space-y-5">
              <div className="flex flex-wrap gap-2.5">
                <span className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/50 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span data-cms="programsPage.qaida.badge1">
                    {cmsText(s, "programsPage.qaida.badge1", "Beginners & Young Children (Ages 4+)")}
                  </span>
                </span>
                <span className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[#F9F6EE] text-[#0B362A] border border-[#E6DFCE] flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-[#C69E4B]" />
                  <span data-cms="programsPage.qaida.badge2">
                    {cmsText(s, "programsPage.qaida.badge2", "100% Online Live")}
                  </span>
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-[#0B362A] leading-tight group-hover:text-[#0F4536] transition-colors">
                <Link href="/courses/noorani-qaida">
                  <span data-cms="programsPage.qaida.title">
                    {cmsText(s, "programsPage.qaida.title", "Noorani Qaida & Beginner Nazra Reading")}
                  </span>
                </Link>
              </h2>
              <p
                data-cms="programsPage.qaida.desc"
                className="text-[#354B43] text-base sm:text-lg leading-relaxed"
              >
                {cmsText(
                  s,
                  "programsPage.qaida.desc",
                  "Step-by-step foundational Arabic alphabet, letter recognition, harakat, and word-joining rules designed to build confident Quran reading from day one.",
                )}
              </p>

              <div className="flex flex-wrap gap-y-2 gap-x-8 text-sm font-semibold text-[#4A5E57] pt-2 border-t border-[#E6DFCE]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#C69E4B]" />
                  <span data-cms="programsPage.qaida.schedule">
                    {cmsText(s, "programsPage.qaida.schedule", "2, 3 or 5 Days/Week")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C69E4B]" />
                  <span data-cms="programsPage.qaida.duration">
                    {cmsText(s, "programsPage.qaida.duration", "30 min or 1 hour / Live 1-on-1 Class")}
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                {[
                  "Arabic Alphabet & Makharij Basics",
                  "Harakat, Tanween & Madd Rules",
                  "Interactive Digital Qaida Screen-Sharing",
                  "Smooth Transition to Full Quran Nazra",
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#0B362A]/10 text-[#0B362A] border border-[#0B362A]/20 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[2.75]" />
                    </div>
                    <span
                      data-cms={`programsPage.qaida.f${i}`}
                      className="text-[#0B362A] text-sm font-medium"
                    >
                      {cmsText(s, `programsPage.qaida.f${i}`, feature)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full lg:w-1/3 flex flex-col justify-center">
              <div className="bg-[#F9F6EE] rounded-2xl p-7 text-center border border-[#E6DFCE] h-full flex flex-col justify-center">
                <div className="text-[#5C726A] text-xs font-bold uppercase tracking-wider mb-2">
                  {dict.programsPage.tuition}
                </div>
                <div className="flex items-baseline justify-center gap-1 mb-6">
                  <span className="text-3xl sm:text-4xl font-bold text-[#0B362A] font-serif">
                    <LocalizedPriceText usdAmount={30} sarAmount={100} prefix="From " />
                  </span>
                  <span className="text-[#5C726A] font-medium text-sm">/month</span>
                </div>
                <div className="space-y-3">
                  <Link
                    href="/admissions"
                    className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-white text-center transition-all shadow-[0_10px_24px_rgba(11,54,42,0.2)] hover:-translate-y-0.5 active:scale-[0.98] bg-gradient-to-r from-[#0F4536] to-[#0B362A] hover:from-[#135442] hover:to-[#0F4536] border border-[#C69E4B]/45"
                  >
                    <span>{dict.programsPage.joinNow}</span>
                    <ArrowRight className="w-4 h-4 text-[#E7C675]" />
                  </Link>
                  <Link
                    href="/courses/noorani-qaida"
                    className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-[#0B362A] bg-white border border-[#E6DFCE] hover:border-[#0B362A] text-sm transition-all"
                  >
                    <span>View Course Syllabus</span>
                  </Link>
                </div>
                <p className="mt-4 text-xs text-[#5C726A] font-medium">
                  {dict.programsPage.siblingDiscount}
                </p>
              </div>
            </div>
          </div>

          {dict.programsPage.programs.map((program: any, idx: number) => {
            const isFeatured = program.id === "tajweed";
            return (
              <div
                key={idx}
                id={program.id}
                className={`relative rounded-[28px] p-7 sm:p-9 lg:p-10 transition-all duration-300 flex flex-col lg:flex-row gap-8 lg:gap-10 group overflow-hidden ${
                  isFeatured
                    ? "bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white border-2 border-[#C69E4B]/80 shadow-[0_24px_54px_rgba(11,54,42,0.26)]"
                    : "bg-white text-[#0B362A] border border-[#C69E4B]/40 hover:border-[#0B362A]/75 shadow-[0_12px_34px_rgba(11,54,42,0.06)]"
                }`}
              >
                {!isFeatured && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B362A] via-[#C69E4B] to-[#0B362A]"
                  />
                )}

                <div className="w-full lg:w-2/3 space-y-5 relative z-10">
                  <div className="flex flex-wrap gap-2.5">
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 ${
                        isFeatured
                          ? "bg-gradient-to-r from-[#E7C675] to-[#C69E4B] text-[#07241B]"
                          : "bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/50"
                      }`}
                    >
                      <Users className="w-4 h-4" /> All Ages Welcome (Kids &amp; Adults)
                    </span>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 ${
                        isFeatured
                          ? "bg-white/10 text-white border border-[#C69E4B]/40"
                          : "bg-[#F9F6EE] text-[#0B362A] border border-[#E6DFCE]"
                      }`}
                    >
                      <Monitor className="w-4 h-4 text-[#C69E4B]" /> {program.mode}
                    </span>
                  </div>

                  <h2
                    className={`text-2xl sm:text-3xl md:text-4xl font-serif font-bold leading-tight transition-colors ${
                      isFeatured
                        ? "text-white group-hover:text-[#F2D388]"
                        : "text-[#0B362A] group-hover:text-[#0F4536]"
                    }`}
                  >
                    <Link href={`/courses/${program.id}`}>
                      <span data-cms={`programsPage.item${idx}.title`}>
                        {cmsText(s, `programsPage.item${idx}.title`, program.title)}
                      </span>
                    </Link>
                  </h2>
                  <p
                    data-cms={`programsPage.item${idx}.desc`}
                    className={`text-base sm:text-lg leading-relaxed ${
                      isFeatured ? "text-[#D9E5DF]" : "text-[#354B43]"
                    }`}
                  >
                    {cmsText(s, `programsPage.item${idx}.desc`, program.description)}
                  </p>

                  <div
                    className={`flex flex-wrap gap-y-2 gap-x-8 text-sm font-semibold pt-2 border-t ${
                      isFeatured
                        ? "text-[#D9E5DF] border-[#C69E4B]/25"
                        : "text-[#4A5E57] border-[#E6DFCE]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-[#E7C675]" />
                      <span data-cms={`programsPage.item${idx}.schedule`}>
                        {cmsText(s, `programsPage.item${idx}.schedule`, program.schedule)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#E7C675]" />
                      <span>30 min or 1 hour / Live Online Class</span>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    {program.features.map((feature: string, i: number) => (
                      <div key={i} className="flex items-center gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            isFeatured
                              ? "bg-[#C69E4B]/20 text-[#E7C675] border border-[#E7C675]/50"
                              : "bg-[#0B362A]/10 text-[#0B362A] border border-[#0B362A]/20"
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[2.75]" />
                        </div>
                        <span
                          data-cms={`programsPage.item${idx}.f${i}`}
                          className={`text-sm font-medium ${
                            isFeatured ? "text-[#F2F7F4]" : "text-[#0B362A]"
                          }`}
                        >
                          {cmsText(s, `programsPage.item${idx}.f${i}`, feature)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full lg:w-1/3 flex flex-col justify-center relative z-10">
                  <div
                    className={`rounded-2xl p-7 text-center h-full flex flex-col justify-center ${
                      isFeatured
                        ? "bg-white/[0.06] border border-[#C69E4B]/45"
                        : "bg-[#F9F6EE] border border-[#E6DFCE]"
                    }`}
                  >
                    <div
                      className={`text-xs font-bold uppercase tracking-wider mb-2 ${
                        isFeatured ? "text-[#E7C675]" : "text-[#5C726A]"
                      }`}
                    >
                      {dict.programsPage.tuition}
                    </div>
                    <div className="flex items-baseline justify-center gap-1 mb-6">
                      <span
                        className={`text-3xl sm:text-4xl font-bold font-serif ${
                          isFeatured ? "text-white" : "text-[#0B362A]"
                        }`}
                      >
                        <LocalizedCourseStartingPrice startingPrice={program.price} sarAmount={program.id === "arabic" ? 140 : undefined} />
                      </span>
                      <span
                        className={`font-medium text-sm ${
                          isFeatured ? "text-[#E7C675]" : "text-[#5C726A]"
                        }`}
                      >
                        {program.period}
                      </span>
                    </div>
                    <div className="space-y-3">
                      <Link
                        href="/admissions"
                        className={`inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-center transition-all hover:-translate-y-0.5 active:scale-[0.98] ${
                          isFeatured
                            ? "bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] shadow-[0_10px_24px_rgba(198,158,75,0.3)]"
                            : "bg-gradient-to-r from-[#0F4536] to-[#0B362A] hover:from-[#135442] hover:to-[#0F4536] text-white border border-[#C69E4B]/45 shadow-[0_10px_24px_rgba(11,54,42,0.2)]"
                        }`}
                      >
                        <span>{dict.programsPage.joinNow}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/courses/${program.id}`}
                        className={`inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm transition-all ${
                          isFeatured
                            ? "bg-white/10 text-white border border-[#C69E4B]/40 hover:bg-white/20"
                            : "bg-white text-[#0B362A] border border-[#E6DFCE] hover:border-[#0B362A]"
                        }`}
                      >
                        <span>View Course Syllabus</span>
                      </Link>
                    </div>
                    <p
                      className={`mt-4 text-xs font-medium ${
                        isFeatured ? "text-[#D9E5DF]" : "text-[#5C726A]"
                      }`}
                    >
                      {dict.programsPage.siblingDiscount}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <FAQSection dict={dict.faq} cmsSections={s} />
      <section className="py-14 bg-white border-t border-[#E6DFCE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0B362A] mb-3">
            Not Sure Which Program Fits Your Family?
          </h2>
          <p className="text-sm sm:text-base text-[#4A5E57] leading-relaxed">
            Sisters and girls can learn privately in our{" "}
            <Link href="/quran-classes-for-sisters" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              Quran classes for sisters
            </Link>{" "}
            with a female teacher. Students memorising the Quran can see how our{" "}
            <Link href="/online-hifz-classes" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              online Hifz classes
            </Link>{" "}
            work, then{" "}
            <Link href="/free-trial" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              book a free 3-day trial
            </Link>{" "}
            to meet a teacher before choosing.
          </p>
        </div>
      </section>

      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
