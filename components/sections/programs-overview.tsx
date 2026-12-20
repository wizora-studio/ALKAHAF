"use client";

import React from "react";
import Link from "@/components/ui/intent-link";
import { m } from "framer-motion";
import {
  BookOpen,
  Sparkles,
  GraduationCap,
  Languages,
  ArrowRight,
  Check,
  Star,
} from "lucide-react";
import { cmsHref, cmsText } from "@/lib/cms-sections";

interface ProgramsOverviewProps {
  dict: any;
  lang?: string;
  cmsSections?: Record<string, string> | null;
}

export default function ProgramsOverview({ dict, cmsSections }: ProgramsOverviewProps) {
  const languageProgram = {
    title: "Urdu Language",
    description:
      "Learn Urdu reading, grammar, vocabulary, and everyday speaking.",
    features: [
      "Urdu Reading & Speaking",
      "Grammar & Vocabulary",
      "Everyday Conversation Practice",
    ],
  };

  const basePrograms = [
    {
      ...(dict?.nazra || dict?.programs?.[0]),
      shortTitle: "Nazra & Qaida",
      track: "01",
      icon: <BookOpen className="w-5 h-5" strokeWidth={1.8} />,
      badge: "Foundation",
      popular: false,
      link: "/courses/noorani-qaida",
    },
    {
      ...(dict?.tajweed || dict?.programs?.[1]),
      shortTitle: "Quran & Tajweed",
      track: "02",
      icon: <Sparkles className="w-5 h-5" strokeWidth={1.8} />,
      badge: "Most Popular",
      popular: true,
      link: "/courses/tajweed",
    },
    {
      ...(dict?.hifz || dict?.programs?.[2]),
      shortTitle: "Hifz Program",
      track: "03",
      icon: <GraduationCap className="w-5 h-5" strokeWidth={1.8} />,
      badge: "Memorization",
      popular: false,
      link: "/courses/hifz",
    },
    {
      ...languageProgram,
      shortTitle: "Urdu",
      track: "04",
      icon: <Languages className="w-5 h-5" strokeWidth={1.8} />,
      badge: "Languages",
      popular: false,
      link: "/pricing?tab=languages",
    },
  ].filter((p) => p && p.title);

  const programs = basePrograms.map((p: any, idx: number) => ({
    ...p,
    track: cmsText(cmsSections, `programs.card${idx}.track`, p.track),
    badge: cmsText(cmsSections, `programs.card${idx}.badge`, p.badge),
    title: cmsText(cmsSections, `programs.card${idx}.title`, p.title),
    description: cmsText(cmsSections, `programs.card${idx}.desc`, p.description),
    link: cmsHref(cmsSections, `programs.card${idx}.href`, p.link),
    ctaLabel: cmsText(
      cmsSections,
      `programs.card${idx}.cta`,
      `Explore ${p.shortTitle || p.title}`,
    ),
    features: (p.features || []).map((f: string, fIdx: number) =>
      cmsText(cmsSections, `programs.card${idx}.f${fIdx}`, f),
    ),
  }));

  const audiencePills = [
    {
      label: cmsText(cmsSections, "programs.pill0.label", "Kids"),
      href: cmsHref(cmsSections, "programs.pill0.href", "/quran-classes-for-kids"),
    },
    {
      label: cmsText(cmsSections, "programs.pill1.label", "Sisters"),
      href: cmsHref(cmsSections, "programs.pill1.href", "/quran-classes-for-sisters"),
    },
    {
      label: cmsText(cmsSections, "programs.pill2.label", "Adults"),
      href: cmsHref(cmsSections, "programs.pill2.href", "/quran-classes-for-adults"),
    },
  ];

  return (
    <section className="py-20 sm:py-28 relative overflow-hidden bg-gradient-to-b from-[#FCFBF8] via-[#F9F6EE] to-[#F3ECD9]/55 border-b border-[#E6DFCE]">
      {/* Subtle Islamic Geometric Dot Backdrop & Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage: `radial-gradient(#C69E4B 1px, transparent 1px)`,
          backgroundSize: "28px 28px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none"
      >
        <div className="absolute -top-28 right-0 w-[480px] h-[480px] bg-[#0B362A]/[0.06] rounded-full blur-[110px] translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[460px] h-[460px] bg-[#C69E4B]/[0.12] rounded-full blur-[110px] -translate-x-1/3" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Editorial Section Header */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="text-center max-w-2xl mx-auto mb-14 sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-[#0B362A] text-[#E7C675] text-[11px] sm:text-xs font-bold border border-[#C69E4B]/55 tracking-[0.16em] uppercase shadow-[0_6px_18px_rgba(11,54,42,0.16)] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]" />
            <span data-cms="programs.offerings">{dict?.offerings || "Our Offerings"}</span>
          </span>

          <h2
            data-cms="programs.title"
            className="text-3xl sm:text-4xl md:text-[44px] font-serif font-bold text-[#0B362A] tracking-tight leading-[1.12]"
          >
            {dict?.title === "Our Programs" ? (
              <>
                Our <span className="text-[#C69E4B] italic">Programs</span>
              </>
            ) : dict?.title?.includes("Programmes") ? (
              <>
                Nos <span className="text-[#C69E4B] italic">Programmes</span>
              </>
            ) : (
              dict?.title || "Our Programs"
            )}
          </h2>

          {/* Ornamental Gold Diamond Divider */}
          <div className="flex items-center justify-center gap-2.5 my-4">
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
          </div>

          <p
            data-cms="programs.subtitle"
            className="text-[#354B43] font-sans text-sm sm:text-base lg:text-[17px] leading-relaxed"
          >
            {dict?.subtitle}
          </p>
        </m.div>

        {/* 4 Balanced Program Cards: Nazra, Tajweed (Featured), Hifz & Language */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {programs.map((program: any, idx: number) => {
            const isPopular = Boolean(program.popular);
            return (
              <m.div
                key={program.link || idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className={`group relative rounded-[26px] p-6 sm:p-7 flex flex-col transition-all duration-300 overflow-hidden ${
                  isPopular
                    ? "bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white border-2 border-[#C69E4B]/85 shadow-[0_24px_54px_rgba(11,54,42,0.3)] hover:shadow-[0_30px_64px_rgba(11,54,42,0.4)] xl:-translate-y-2"
                    : "bg-white text-[#0B362A] border border-[#C69E4B]/40 hover:border-[#0B362A]/75 shadow-[0_12px_34px_rgba(11,54,42,0.07)] hover:shadow-[0_22px_46px_rgba(11,54,42,0.14)]"
                }`}
              >
                {/* Architectural Top Trim & Corner Ornament */}
                {isPopular ? (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[6px] rounded-[20px] border border-[#C69E4B]/28"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-[#C69E4B]/18 blur-2xl"
                    />
                  </>
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0B362A] via-[#C69E4B] to-[#0B362A] opacity-85"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-16 -right-16 w-40 h-40 rounded-full bg-[#0B362A]/[0.04] group-hover:bg-[#0B362A]/[0.08] transition-colors"
                    />
                  </>
                )}

                {/* Top Meta Row: Emerald Icon + Track & Badge */}
                <div className="relative z-10 flex items-center justify-between gap-2.5 mb-6">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                        isPopular
                          ? "bg-gradient-to-br from-[#E7C675] to-[#C69E4B] text-[#07241B] shadow-[0_8px_18px_rgba(198,158,75,0.35)] group-hover:scale-105"
                          : "bg-gradient-to-br from-[#0F4536] to-[#0B362A] text-[#E7C675] border border-[#C69E4B]/45 shadow-xs group-hover:scale-105"
                      }`}
                    >
                      {program.icon}
                    </div>
                    <span
                      data-cms={`programs.card${idx}.track`}
                      className={`font-serif text-xs font-bold tracking-widest ${
                        isPopular ? "text-[#E7C675]/85" : "text-[#9F7A38]"
                      }`}
                    >
                      {program.track}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 py-1 px-3 rounded-full text-[10.5px] font-bold tracking-wider uppercase shrink-0 ${
                      isPopular
                        ? "bg-gradient-to-r from-[#E7C675] to-[#C69E4B] text-[#07241B] shadow-sm"
                        : "bg-[#0B362A]/[0.06] text-[#0B362A] border border-[#0B362A]/15"
                    }`}
                  >
                    {isPopular && <Star className="w-3 h-3 fill-[#07241B]" />}
                    <span data-cms={`programs.card${idx}.badge`}>{program.badge}</span>
                  </span>
                </div>

                {/* Title & Description */}
                <div className="relative z-10">
                  <h3
                    data-cms={`programs.card${idx}.title`}
                    className={`text-[21px] font-bold font-serif leading-snug mb-2.5 transition-colors ${
                      isPopular
                        ? "text-white group-hover:text-[#F2D388]"
                        : "text-[#0B362A] group-hover:text-[#0F4536]"
                    }`}
                  >
                    {program.title}
                  </h3>

                  <p
                    data-cms={`programs.card${idx}.desc`}
                    className={`font-sans text-[13.5px] leading-relaxed xl:min-h-[64px] ${
                      isPopular ? "text-[#D9E5DF]" : "text-[#4A5E57]"
                    }`}
                  >
                    {program.description}
                  </p>
                </div>

                {/* Hairline Divider */}
                <div
                  className={`relative z-10 my-5 h-px w-full ${
                    isPopular
                      ? "bg-gradient-to-r from-transparent via-[#C69E4B]/40 to-transparent"
                      : "bg-gradient-to-r from-transparent via-[#C69E4B]/35 to-transparent"
                  }`}
                />

                {/* Feature Highlights */}
                {program.features && program.features.length > 0 && (
                  <ul className="relative z-10 space-y-2.5 mb-7">
                    {program.features.map((feature: string, fIdx: number) => (
                      <li
                        key={fIdx}
                        className={`flex items-center gap-2.5 text-[13px] font-medium ${
                          isPopular ? "text-[#F2F7F4]" : "text-[#2A3F38]"
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            isPopular
                              ? "bg-[#C69E4B]/22 border border-[#E7C675]/55 text-[#E7C675]"
                              : "bg-[#0B362A]/10 border border-[#0B362A]/20 text-[#0B362A]"
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[2.75]" />
                        </span>
                        <span data-cms={`programs.card${idx}.f${fIdx}`}>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Bottom CTA */}
                <div className="relative z-10 mt-auto pt-1">
                  <Link
                    href={program.link}
                    className={`group/cta inline-flex items-center justify-between w-full py-3 px-4 rounded-2xl text-xs sm:text-[13px] font-bold transition-all duration-300 ${
                      isPopular
                        ? "bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] shadow-[0_10px_24px_rgba(198,158,75,0.3)]"
                        : "bg-gradient-to-r from-[#0F4536] to-[#0B362A] hover:from-[#135442] hover:to-[#0F4536] text-white border border-[#C69E4B]/40 shadow-[0_8px_18px_rgba(11,54,42,0.18)]"
                    }`}
                    aria-label={`Explore ${program.title} course at Al Kahaf Academy`}
                  >
                    <span
                      data-cms={`programs.card${idx}.cta`}
                      data-cms-href={`programs.card${idx}.href`}
                    >
                      {program.ctaLabel}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all duration-300 shrink-0 ${
                        isPopular
                          ? "bg-[#07241B]/12 text-[#07241B]"
                          : "bg-[#C69E4B]/20 text-[#E7C675] border border-[#C69E4B]/35 group-hover/cta:bg-[#E7C675] group-hover/cta:text-[#07241B]"
                      }`}
                    >
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
                    </span>
                  </Link>
                </div>
              </m.div>
            );
          })}
        </div>

        {/* Unified Bottom Audience & Language Strip */}
        <div className="mt-12 sm:mt-14 max-w-4xl mx-auto rounded-3xl bg-white/95 backdrop-blur-sm border border-[#C69E4B]/40 shadow-[0_10px_30px_rgba(11,54,42,0.06)] px-6 py-5 sm:px-8 sm:py-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-center lg:text-left">
            <span
              data-cms="programs.audienceIntro"
              className="text-xs sm:text-sm font-semibold text-[#0B362A]"
            >
              {cmsText(cmsSections, "programs.audienceIntro", "Classes tailored for:")}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {audiencePills.map((item, idx) => (
                <Link
                  key={item.href + idx}
                  href={item.href}
                  className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#F9F6EE] hover:bg-[#0B362A] text-[#0B362A] hover:text-white border border-[#E6DFCE] hover:border-[#0B362A] text-xs font-bold transition-all duration-200"
                >
                  <span
                    data-cms={`programs.pill${idx}.label`}
                    data-cms-href={`programs.pill${idx}.href`}
                  >
                    {item.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden lg:block w-px h-7 bg-[#E6DFCE]" />

          <Link
            href={cmsHref(cmsSections, "programs.langHref", "/pricing?tab=languages")}
            className="group/lang inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B362A] hover:bg-[#0F4536] text-[#E7C675] border border-[#C69E4B]/50 text-xs sm:text-sm font-bold transition-all duration-200 shrink-0 shadow-xs"
          >
            <span data-cms="programs.langCta" data-cms-href="programs.langHref">
              {cmsText(cmsSections, "programs.langCta", "Urdu Language Plans")}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E7C675] group-hover/lang:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
