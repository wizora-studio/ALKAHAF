import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import {
  Heart,
  Globe,
  BookOpen,
  Shield,
  Users,
  Monitor,
  ArrowRight,
} from "lucide-react";
import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/server-image";
import FAQSection from "@/components/sections/faq";
import PagesHero from "@/components/sections/pageshero";
import ContactForm from "@/components/sections/contact-form";
import Newsletter from "@/components/sections/newsletter";

import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs, ENTITY_STATEMENT } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsImage, cmsText, isDynamicImageSrc } from "@/lib/cms-sections";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("about", {
    title: "About Us, Online Quran Academy & Mission",
    description:
      "Al Kahaf Academy has taught live 1-on-1 online Quran classes since 2015. Read about our mission, teachers and how our online lessons work for families.",
    path: "/about",
    keywords: [
      "Al Kahaf Academy",
      "alkahafacademy",
      "About Al Kahaf Academy",
      "Online Quran Academy",
      "Online Islamic education",
    ],
  });
}

export default async function AboutPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("about"),
  ]);
  const s = cmsPage?.sections;
  const historyImg = cmsImage(s, "about.historyImageUrl", "/images/why-us-quran-emerald.png");
  const historyAlt = cmsText(s, "about.historyImageUrlAlt", "Open Holy Quran on a carved wooden rehal stand inside an emerald and gold arched mosque hall with sunlight beams");
  const card0Img = cmsImage(s, "about.card0.imageUrl", "/images/islamic-academy-hall.png");
  const card0Alt = cmsText(s, "about.card0.imageUrlAlt", "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers");
  const card1Img = cmsImage(s, "about.card1.imageUrl", "/images/why-us-quran-emerald.png");
  const card1Alt = cmsText(s, "about.card1.imageUrlAlt", "Open Holy Quran on a carved wooden rehal stand inside an emerald and gold arched mosque hall with sunlight beams");

  return (
    <main className="bg-[#FCFBF8] overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "About Us", href: "/about" }]} />

      {/* Hero (Since 2015 badge intentionally removed per user request) */}
      <PagesHero
        title={cmsPage?.h1 || dict.about.hero.title}
        description={cmsPage?.subtitle || dict.about.hero.description}
        primaryAction={{
          text: cmsPage?.primary_cta_label || dict.about.hero.primaryAction,
          href: cmsPage?.primary_cta_href || "/admissions",
        }}
        imageSrc={cmsPage?.hero_image_url || "/images/islamic-academy-hall.png"}
        imageAlt={cmsPage?.hero_image_alt || "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers"}
      />

      {/* History & Story */}
      <section className="py-20 bg-[#FCFBF8] border-b border-[#E6DFCE]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid md:grid-cols-2 gap-14 lg:gap-16 items-center">
            <div className="relative">
              <div className="relative aspect-[4/4.6] rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(11,54,42,0.16)] border border-[#C69E4B]/35">
                <Image
                  src={historyImg}
                  alt={historyAlt}
                  data-cms="about.historyImageUrl"
                  data-cms-kind="image"
                  data-cms-alt="about.historyImageUrlAlt"
                  unoptimized={isDynamicImageSrc(historyImg)}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-3 sm:-left-6 bg-gradient-to-br from-[#0F4536] to-[#0B362A] border border-[#C69E4B]/70 p-6 rounded-2xl shadow-[0_18px_40px_rgba(11,54,42,0.3)] max-w-xs text-white">
                <p
                  data-cms="about.historyStatNum"
                  className="font-serif text-4xl text-[#E7C675] font-bold mb-1"
                >
                  {cmsText(s, "about.historyStatNum", "10+")}
                </p>
                <p
                  data-cms="about.historyStatLabel"
                  className="text-xs sm:text-sm text-[#D9E5DF] uppercase tracking-wider font-semibold"
                >
                  {cmsText(s, "about.historyStatLabel", dict.about.history.stat)}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <h2
                data-cms="about.historyTitle"
                className="text-3xl sm:text-4xl font-serif font-bold text-[#0B362A] tracking-tight"
              >
                {cmsText(s, "about.historyTitle", dict.about.history.title)}
              </h2>
              <p
                data-cms="about.historyP1"
                className="text-base sm:text-lg text-[#354B43] leading-relaxed"
              >
                {cmsText(s, "about.historyP1", dict.about.history.p1)}
              </p>
              <p
                data-cms="about.historyP2"
                className="text-base sm:text-lg text-[#354B43] leading-relaxed"
              >
                {cmsText(s, "about.historyP2", dict.about.history.p2)}
              </p>
              <div className="p-5 sm:p-6 rounded-2xl bg-[#F9F6EE] border border-[#C69E4B]/45 text-sm text-[#0B362A] space-y-2 shadow-2xs">
                <p
                  data-cms="about.identityEyebrow"
                  className="font-bold text-[#9F7A38] uppercase tracking-wider text-xs"
                >
                  {cmsText(s, "about.identityEyebrow", "Official Identity & Service Scope")}
                </p>
                <p
                  data-cms="about.identityBody"
                  className="font-medium leading-relaxed text-[#2A3F38]"
                >
                  {cmsText(
                    s,
                    "about.identityBody",
                    `${ENTITY_STATEMENT} We operate as a 100% online global academy serving families across the UK, USA, Canada, Australia, Europe, and worldwide with live 1-on-1 classes via Zoom and Google Meet. We have no physical campus, and we are not affiliated with any physical school of a similar name.`,
                  )}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap gap-5 text-sm">
                <Link
                  href="/admissions"
                  className="text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 flex items-center gap-1.5 transition-colors"
                >
                  <span>{dict.about.hero.primaryAction}</span>
                  <Users className="w-4 h-4 text-[#C69E4B]" />
                </Link>
                <Link
                  href="/teachers"
                  className="text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 flex items-center gap-1.5 transition-colors"
                >
                  Meet Our Teachers &amp; Safeguarding Policy
                </Link>
                <Link
                  href="/courses"
                  className="text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 flex items-center gap-1.5 transition-colors"
                >
                  Explore All Courses
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-[#F9F6EE] border-b border-[#E6DFCE]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-10">
            <div className="bg-white p-8 sm:p-10 rounded-[28px] shadow-[0_12px_34px_rgba(11,54,42,0.06)] border border-[#E6DFCE] hover:border-[#C69E4B]/65 transition-all">
              <div className="w-14 h-14 bg-[#0B362A] border border-[#C69E4B]/50 rounded-2xl flex items-center justify-center text-[#E7C675] mb-6 shadow-xs">
                <Globe className="w-7 h-7" />
              </div>
              <h2
                data-cms="about.missionTitle"
                className="text-2xl sm:text-3xl font-serif font-bold text-[#0B362A] mb-4"
              >
                {cmsText(s, "about.missionTitle", dict.about.mission.title)}
              </h2>
              <p
                data-cms="about.missionDesc"
                className="text-[#354B43] leading-relaxed font-sans text-base sm:text-lg"
              >
                {cmsText(s, "about.missionDesc", dict.about.mission.desc)}
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white p-8 sm:p-10 rounded-[28px] shadow-[0_20px_48px_rgba(11,54,42,0.22)] border border-[#C69E4B]/65 relative overflow-hidden">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-[22px] border border-[#C69E4B]/22"
              />
              <div className="relative z-10 w-14 h-14 bg-gradient-to-br from-[#E7C675] to-[#C69E4B] rounded-2xl flex items-center justify-center text-[#07241B] mb-6 shadow-md">
                <Heart className="w-7 h-7" />
              </div>
              <h2
                data-cms="about.visionTitle"
                className="relative z-10 text-2xl sm:text-3xl font-serif font-bold text-white mb-4"
              >
                {cmsText(s, "about.visionTitle", dict.about.vision.title)}
              </h2>
              <p
                data-cms="about.visionDesc"
                className="relative z-10 text-[#D9E5DF] leading-relaxed font-sans text-base sm:text-lg"
              >
                {cmsText(s, "about.visionDesc", dict.about.vision.desc)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Two Modes of Learning */}
      <section className="py-20 bg-[#FCFBF8] border-b border-[#E6DFCE]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <h2
              data-cms="about.learningTitle"
              className="text-3xl sm:text-4xl font-serif font-bold text-[#0B362A] mb-3 tracking-tight"
            >
              {cmsText(s, "about.learningTitle", dict.about.learningWay.title)}
            </h2>
            <p
              data-cms="about.learningSubtitle"
              className="text-[#354B43] text-base sm:text-lg"
            >
              {cmsText(s, "about.learningSubtitle", dict.about.learningWay.subtitle)}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="group relative overflow-hidden rounded-[28px] aspect-[16/10] shadow-[0_18px_44px_rgba(11,54,42,0.18)] border border-[#C69E4B]/45">
              <Image
                src={card0Img}
                alt={card0Alt}
                data-cms="about.card0.imageUrl"
                data-cms-kind="image"
                data-cms-alt="about.card0.imageUrlAlt"
                unoptimized={isDynamicImageSrc(card0Img)}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062119]/95 via-[#0B362A]/65 to-transparent flex flex-col justify-end p-7 sm:p-8">
                <div className="pointer-events-auto">
                  <div className="flex items-center gap-3 text-white mb-2">
                    <Monitor className="w-6 h-6 text-[#E7C675]" />
                    <h3
                      data-cms="about.card0.title"
                      className="text-2xl font-serif font-bold"
                    >
                      {cmsText(
                        s,
                        "about.card0.title",
                        dict.programs?.private?.title || "Online Classes",
                      )}
                    </h3>
                  </div>
                  <p
                    data-cms="about.card0.desc"
                    className="text-[#D9E5DF] mb-5 text-sm sm:text-base"
                  >
                    {cmsText(
                      s,
                      "about.card0.desc",
                      dict.programs?.private?.description ||
                        "Personalized attention and flexible scheduling for your child.",
                    )}
                  </p>
                  <Link
                    href={cmsHref(s, "about.card0.href", "/online-classes")}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#E7C675] to-[#C69E4B] text-[#07241B] px-6 py-3 rounded-full font-bold text-sm w-max hover:from-[#F2D388] hover:to-[#D4AD58] transition-all shadow-md"
                  >
                    <span data-cms="about.card0.cta" data-cms-href="about.card0.href">
                      {cmsText(
                        s,
                        "about.card0.cta",
                        dict.about.learningWay.online.action || "Learn More",
                      )}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-[28px] aspect-[16/10] shadow-[0_18px_44px_rgba(11,54,42,0.18)] border border-[#C69E4B]/45">
              <Image
                src={card1Img}
                alt={card1Alt}
                data-cms="about.card1.imageUrl"
                data-cms-kind="image"
                data-cms-alt="about.card1.imageUrlAlt"
                unoptimized={isDynamicImageSrc(card1Img)}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062119]/95 via-[#0B362A]/65 to-transparent flex flex-col justify-end p-7 sm:p-8">
                <div className="pointer-events-auto">
                  <div className="flex items-center gap-3 text-white mb-2">
                    <Monitor className="w-6 h-6 text-[#E7C675]" />
                    <h3
                      data-cms="about.card1.title"
                      className="text-2xl font-serif font-bold"
                    >
                      {cmsText(s, "about.card1.title", dict.about.learningWay.online.title)}
                    </h3>
                  </div>
                  <p
                    data-cms="about.card1.desc"
                    className="text-[#D9E5DF] mb-5 text-sm sm:text-base"
                  >
                    {cmsText(s, "about.card1.desc", dict.about.learningWay.online.desc)}
                  </p>
                  <Link
                    href={cmsHref(s, "about.card1.href", "/online-classes")}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#E7C675] to-[#C69E4B] text-[#07241B] px-6 py-3 rounded-full font-bold text-sm w-max hover:from-[#F2D388] hover:to-[#D4AD58] transition-all shadow-md"
                  >
                    <span data-cms="about.card1.cta" data-cms-href="about.card1.href">
                      {cmsText(s, "about.card1.cta", dict.about.learningWay.online.action)}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values & Methodology */}
      <section className="py-20 bg-[#F9F6EE] border-b border-[#E6DFCE]">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="text-center mb-14 max-w-2xl mx-auto">
            <h2
              data-cms="about.methodTitle"
              className="text-3xl sm:text-4xl font-serif font-bold text-[#0B362A] mb-3 tracking-tight"
            >
              {cmsText(s, "about.methodTitle", dict.about.methodology.title)}
            </h2>
            <p
              data-cms="about.methodSubtitle"
              className="text-[#354B43] font-sans text-base sm:text-lg"
            >
              {cmsText(s, "about.methodSubtitle", dict.about.methodology.subtitle)}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {[BookOpen, Shield, Users].map((Icon, idx) => (
              <div
                key={idx}
                className="group bg-white p-8 rounded-[26px] shadow-[0_12px_32px_rgba(11,54,42,0.06)] border border-[#E6DFCE] hover:border-[#0B362A]/65 hover:-translate-y-1.5 transition-all duration-300"
              >
                <div className="w-13 h-13 rounded-2xl bg-[#0B362A] border border-[#C69E4B]/50 flex items-center justify-center text-[#E7C675] mb-6 group-hover:bg-gradient-to-br group-hover:from-[#E7C675] group-hover:to-[#C69E4B] group-hover:text-[#07241B] transition-all">
                  <Icon className="w-6 h-6" />
                </div>
                <h3
                  data-cms={`about.method${idx}.title`}
                  className="text-xl font-bold font-serif text-[#0B362A] mb-3"
                >
                  {cmsText(
                    s,
                    `about.method${idx}.title`,
                    dict.about.methodology.items[idx].title,
                  )}
                </h3>
                <p
                  data-cms={`about.method${idx}.desc`}
                  className="text-[#4A5E57] font-sans leading-relaxed text-sm sm:text-base"
                >
                  {cmsText(
                    s,
                    `about.method${idx}.desc`,
                    dict.about.methodology.items[idx].desc,
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ & Contact */}
      <FAQSection dict={dict.faq} cmsSections={s} />
      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
