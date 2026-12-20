import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/server-image";
import FAQSection from "@/components/sections/faq";
import ContactForm from "@/components/sections/contact-form";
import Newsletter from "@/components/sections/newsletter";
import { Video, Globe, Clock, ShieldCheck, ArrowRight } from "lucide-react";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsImage, cmsText, isDynamicImageSrc } from "@/lib/cms-sections";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-classes", {
    title: "Online Quran Classes, Live 1-on-1",
    description:
      "Join live 1-on-1 online Quran classes with certified male and female teachers via Zoom and Google Meet. Flexible 24/7 scheduling for kids and adults worldwide.",
    path: "/online-classes",
    keywords: [
      "Online Quran classes",
      "1-on-1 Quran classes online",
      "Zoom Quran classes",
      "Online Quran tutor",
      "Al Kahaf Academy online classes",
    ],
  });
}

export default async function OnlineClassesPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("online-classes"),
  ]);
  const s = cmsPage?.sections;
  const benefitImg = cmsImage(
    s,
    "online.benefitsImageUrl",
    "/images/online-quran-students-fair.png",
  );
  const benefitAlt = cmsText(
    s,
    "online.benefitsImageUrlAlt",
    "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor",
  );

  const howItWorksIcons = [Video, Clock, ShieldCheck];

  return (
    <main className="bg-[#FCFBF8] min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Online Classes", href: "/online-classes" }]} />

      {/* Hero Section */}
      <section className="relative py-16 md:py-22 bg-gradient-to-br from-[#FCFBF8] via-[#F9F6EE] to-[#F3ECD9]/55 border-b border-[#E6DFCE] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage: "radial-gradient(#C69E4B 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="text-[#0B362A] space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B362A] border border-[#C69E4B]/55 text-[#E7C675] text-xs sm:text-sm font-bold shadow-xs">
              <Globe className="w-4 h-4 shrink-0" />
              <span data-cms="hero_badge">{cmsPage?.hero_badge || dict.onlineClasses.hero.badge}</span>
            </div>
            <h1
              data-cms="h1"
              className="text-4xl md:text-5xl lg:text-[54px] font-serif font-bold leading-[1.12] tracking-tight text-[#0B362A]"
            >
              {cmsPage?.h1 || dict.onlineClasses.hero.title}
            </h1>
            <div className="flex items-center gap-2.5 pt-0.5">
              <span className="w-10 h-[2px] bg-[#C69E4B] rounded-full" />
              <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
              <span className="w-10 h-[1.5px] bg-gradient-to-r from-[#C69E4B]/60 to-transparent rounded-full" />
            </div>
            <p
              data-cms="subtitle"
              className="text-base sm:text-lg text-[#354B43] leading-relaxed font-sans"
            >
              {cmsPage?.subtitle || dict.onlineClasses.hero.description}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                href={cmsPage?.primary_cta_href || "/admissions"}
                className="group inline-flex items-center gap-2.5 px-8 py-4 bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] hover:from-[#135442] hover:to-[#0B362A] text-white border border-[#C69E4B]/55 font-bold rounded-full transition-all shadow-[0_12px_28px_rgba(11,54,42,0.22)] hover:-translate-y-0.5"
              >
                <span data-cms="primary_cta_label" data-cms-href="primary_cta_href">
                  {cmsPage?.primary_cta_label || dict.onlineClasses.hero.start}
                </span>
                <ArrowRight className="w-4 h-4 text-[#E7C675] transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={cmsPage?.secondary_cta_href || "#how-it-works"}
                className="inline-flex items-center px-8 py-4 bg-white border border-[#C69E4B]/50 text-[#0B362A] font-bold rounded-full hover:bg-[#0B362A] hover:text-white hover:border-[#0B362A] transition-all shadow-sm"
              >
                <span data-cms="secondary_cta_label" data-cms-href="secondary_cta_href">
                  {cmsPage?.secondary_cta_label || dict.onlineClasses.hero.howItWorks}
                </span>
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="aspect-video rounded-3xl overflow-hidden relative group bg-[#062119] shadow-[0_18px_46px_rgba(11,54,42,0.16)] border border-[#C69E4B]/35">
              <Image
                src={cmsPage?.hero_image_url || "/images/online-quran-students-fair.png"}
                alt={cmsPage?.hero_image_alt || "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor"}
                data-cms="hero_image_url"
                data-cms-kind="image"
                data-cms-alt="hero_image_alt"
                unoptimized={Boolean(
                  cmsPage?.hero_image_url &&
                    (cmsPage.hero_image_url.startsWith("/api/") ||
                      cmsPage.hero_image_url.startsWith("http")),
                )}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            {/* Float Card */}
            <div className="absolute -bottom-5 left-4 sm:-left-5 bg-gradient-to-r from-[#0F4536] to-[#0B362A] p-4 rounded-2xl shadow-xl border border-[#C69E4B]/60 flex items-center gap-3.5 max-w-xs text-white">
              <div className="w-11 h-11 bg-gradient-to-br from-[#E7C675] to-[#C69E4B] rounded-xl flex items-center justify-center text-[#07241B] shadow-sm shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <p data-cms="online.floatTitle" className="text-sm font-bold text-white font-serif">
                  {cmsText(s, "online.floatTitle", "Live Online Sessions")}
                </p>
                <p data-cms="online.floatSub" className="text-xs text-[#E7C675] font-medium">
                  {cmsText(s, "online.floatSub", "Zoom / Google Meet")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-[#FCFBF8] border-b border-[#E6DFCE]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <h2
              data-cms="online.howTitle"
              className="text-3xl sm:text-4xl font-bold font-serif text-[#0B362A] mb-3 tracking-tight"
            >
              {cmsText(s, "online.howTitle", dict.onlineClasses.howItWorks.title)}
            </h2>
            <p
              data-cms="online.howSubtitle"
              className="text-[#354B43] text-base sm:text-lg"
            >
              {cmsText(s, "online.howSubtitle", dict.onlineClasses.howItWorks.subtitle)}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {howItWorksIcons.map((Icon, idx) => {
              const isCenter = idx === 1;
              return (
                <div
                  key={idx}
                  className={`group rounded-[26px] p-8 transition-all duration-300 ${
                    isCenter
                      ? "bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white border-2 border-[#C69E4B]/75 shadow-[0_20px_48px_rgba(11,54,42,0.22)]"
                      : "bg-white text-[#0B362A] border border-[#E6DFCE] hover:border-[#0B362A]/65 shadow-[0_10px_30px_rgba(11,54,42,0.06)]"
                  }`}
                >
                  <div
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center mb-6 transition-all ${
                      isCenter
                        ? "bg-gradient-to-br from-[#E7C675] to-[#C69E4B] text-[#07241B]"
                        : "bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/45"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3
                    data-cms={`online.howStep${idx}.title`}
                    className={`text-xl font-bold font-serif mb-3 ${
                      isCenter ? "text-white" : "text-[#0B362A]"
                    }`}
                  >
                    {cmsText(
                      s,
                      `online.howStep${idx}.title`,
                      dict.onlineClasses.howItWorks.steps[idx].title,
                    )}
                  </h3>
                  <p
                    data-cms={`online.howStep${idx}.desc`}
                    className={`leading-relaxed text-sm sm:text-base ${
                      isCenter ? "text-[#D9E5DF]" : "text-[#4A5E57]"
                    }`}
                  >
                    {cmsText(
                      s,
                      `online.howStep${idx}.desc`,
                      dict.onlineClasses.howItWorks.steps[idx].desc,
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-[#F9F6EE] border-b border-[#E6DFCE]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <h2
                data-cms="online.benefitsTitle"
                className="text-3xl sm:text-4xl font-bold font-serif text-[#0B362A] mb-6 tracking-tight"
              >
                {cmsText(s, "online.benefitsTitle", dict.onlineClasses.benefits.title)}
              </h2>
              <div className="space-y-5">
                {dict.onlineClasses.benefits.items.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-[#E6DFCE] shadow-[0_6px_20px_rgba(11,54,42,0.04)]"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#0B362A] border border-[#C69E4B]/50 flex items-center justify-center text-[#E7C675] font-bold font-serif shrink-0">
                      0{idx + 1}
                    </div>
                    <div>
                      <h4
                        data-cms={`online.benefit${idx}.title`}
                        className="font-bold font-serif text-lg text-[#0B362A]"
                      >
                        {cmsText(s, `online.benefit${idx}.title`, item.title)}
                      </h4>
                      <p
                        data-cms={`online.benefit${idx}.desc`}
                        className="text-[#4A5E57] text-sm sm:text-base mt-1"
                      >
                        {cmsText(s, `online.benefit${idx}.desc`, item.desc)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative h-[460px] rounded-[28px] overflow-hidden shadow-[0_22px_52px_rgba(11,54,42,0.22)] border-2 border-[#C69E4B]/60">
              <Image
                src={benefitImg}
                alt={benefitAlt}
                data-cms="online.benefitsImageUrl"
                data-cms-kind="image"
                data-cms-alt="online.benefitsImageUrlAlt"
                unoptimized={isDynamicImageSrc(benefitImg)}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062119]/92 via-[#0B362A]/45 to-transparent flex items-end p-8">
                <p
                  data-cms="online.benefitsQuote"
                  className="pointer-events-auto text-white font-serif text-xl sm:text-2xl italic leading-snug"
                >
                  {cmsText(s, "online.benefitsQuote", dict.onlineClasses.benefits.quote)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] border-y border-[#C69E4B]/55 text-white text-center">
        <div className="max-w-3xl mx-auto px-5">
          <h2
            data-cms="online.ctaTitle"
            className="text-3xl md:text-4xl font-serif font-bold mb-5 text-white"
          >
            {cmsText(s, "online.ctaTitle", dict.onlineClasses.cta.title)}
          </h2>
          <p
            data-cms="online.ctaDesc"
            className="text-base sm:text-lg text-[#D9E5DF] mb-8 font-sans"
          >
            {cmsText(s, "online.ctaDesc", dict.onlineClasses.cta.description)}
          </p>
          <Link
            href={cmsHref(s, "online.ctaHref", "/admissions")}
            className="inline-flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] font-bold rounded-full transition-all shadow-[0_12px_28px_rgba(198,158,75,0.32)] text-base sm:text-lg"
          >
            <span data-cms="online.ctaButton" data-cms-href="online.ctaHref">
              {cmsText(s, "online.ctaButton", dict.onlineClasses.cta.button)}
            </span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <FAQSection dict={dict.faq} cmsSections={s} />
      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
