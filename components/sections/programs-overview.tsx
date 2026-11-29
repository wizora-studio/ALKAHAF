"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Sparkles,
  GraduationCap,
  ArrowRight,
  Check,
  Plus,
} from "lucide-react";

interface ProgramsOverviewProps {
  dict: any;
  lang?: string;
}

const ADDON_LANGUAGES = ["Arabic", "Urdu"] as const;
const ADDON_PRICE_PER_LANGUAGE = 15;

function LanguageAddOn() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const toggleLanguage = (language: string) =>
    setSelected((prev) =>
      prev.includes(language)
        ? prev.filter((item) => item !== language)
        : [...prev, language]
    );

  const monthlyAddOn = selected.length * ADDON_PRICE_PER_LANGUAGE;

  return (
    <div className="rounded-2xl bg-[#FAF7F2]/90 border border-[#E7DEC9] hover:border-[#C5A059]/60 p-3 transition-colors duration-200">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] rounded-lg"
      >
        <span className="inline-flex items-center gap-2 shrink-0">
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors duration-200 shrink-0 ${
              open || selected.length > 0
                ? "bg-[#C5A059] text-white border-[#C5A059]"
                : "bg-white text-[#9F7A38] border-[#C5A059]/40 shadow-2xs"
            }`}
          >
            <Plus
              className={`w-3.5 h-3.5 transition-transform duration-300 ${
                open ? "rotate-45" : ""
              }`}
            />
          </span>
          <span className="text-xs font-bold text-[#2D1C13] whitespace-nowrap">
            Add a language
          </span>
        </span>

        {selected.length > 0 ? (
          <span className="text-[10.5px] font-bold text-white bg-[#C5A059] px-2 py-0.5 rounded-full shadow-2xs whitespace-nowrap">
            {selected.join(" & ")} (+${monthlyAddOn}/mo)
          </span>
        ) : (
          <span className="text-[10.5px] font-semibold text-[#7A685B] bg-white px-2.5 py-0.5 rounded-full border border-[#EAE3D6] whitespace-nowrap">
            {open ? "+$15/mo each" : "Arabic · Urdu"}
          </span>
        )}
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="pt-2.5 mt-2.5 border-t border-[#EAE0CE] space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                {ADDON_LANGUAGES.map((language) => {
                  const isSelected = selected.includes(language);
                  return (
                    <button
                      key={language}
                      type="button"
                      onClick={() => toggleLanguage(language)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer ${
                        isSelected
                          ? "bg-[#C5A059] text-white border-[#C5A059] shadow-2xs"
                          : "bg-white text-[#5C4A3E] border-[#E3D7C3] hover:border-[#C5A059] hover:text-[#2D1C13]"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      ) : (
                        <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
                      )}
                      <span>{language}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <p className="text-[#7A685B] font-medium">
                  {selected.length > 0
                    ? `+$${monthlyAddOn}/mo added (${selected.join(" + ")})`
                    : `Adds $${ADDON_PRICE_PER_LANGUAGE}/month per language.`}
                </p>
                {selected.length > 0 && (
                  <Link
                    href="/admissions"
                    className="text-[#9F7A38] font-bold hover:text-[#2D1C13] hover:underline whitespace-nowrap transition-colors"
                  >
                    Book trial →
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProgramsOverview({ dict }: ProgramsOverviewProps) {
  const programs = [
    {
      ...(dict?.nazra || dict?.programs?.[0]),
      icon: <BookOpen className="w-6 h-6" />,
      badge: "Foundation",
      popular: false,
      link: "/courses/noorani-qaida",
    },
    {
      ...(dict?.tajweed || dict?.programs?.[1]),
      icon: <Sparkles className="w-6 h-6" />,
      badge: "Most Popular",
      popular: true,
      link: "/courses/tajweed",
    },
    {
      ...(dict?.hifz || dict?.programs?.[2]),
      icon: <GraduationCap className="w-6 h-6" />,
      badge: "Memorization",
      popular: false,
      link: "/courses/hifz",
    },
  ].filter((p) => p && p.title);

  return (
    <section className="py-24 sm:py-28 relative overflow-hidden bg-[#FCFBF8] border-b border-[#EAE3D6]/70">
      {/* Delicate Ambient Lighting & Subtle Pattern */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-20 right-0 w-[520px] h-[520px] bg-[#C5A059]/7 rounded-full blur-[110px] translate-x-1/3" />
        <div className="absolute -bottom-20 left-0 w-[520px] h-[520px] bg-[#C5A059]/6 rounded-full blur-[110px] -translate-x-1/3" />
      </div>

      <div className="relative z-10 mx-auto lg:max-w-7xl px-5 sm:px-10 md:px-12 lg:px-5">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3 mb-14 sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-[#FAF5EC] text-[#9F7A38] text-xs sm:text-sm font-bold border border-[#C5A059]/35 tracking-wider uppercase shadow-2xs mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
            <span>{dict?.offerings || "Our Offerings"}</span>
          </span>

          <h2 className="text-3xl font-serif font-bold text-[#2D1C13] sm:text-4xl md:text-5xl tracking-tight">
            {dict?.title?.includes("Programs") ? (
              <>
                Our <span className="text-[#C5A059] italic">Programs</span>
              </>
            ) : dict?.title?.includes("Programmes") ? (
              <>
                Nos <span className="text-[#C5A059] italic">Programmes</span>
              </>
            ) : (
              dict?.title || "Our Programs"
            )}
          </h2>

          {/* Golden Islamic Divider */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="w-8 h-[2px] bg-gradient-to-r from-transparent to-[#C5A059]/45 rounded-full" />
            <span className="w-14 h-[3px] bg-[#C5A059] rounded-full" />
            <span className="w-8 h-[2px] bg-gradient-to-l from-transparent to-[#C5A059]/45 rounded-full" />
          </div>

          <p className="text-[#5C4A3E] max-w-2xl mx-auto font-sans text-base sm:text-lg font-normal pt-2 leading-relaxed">
            {dict?.subtitle}
          </p>
        </motion.div>

        {/* 3 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {programs.map((program: any, idx: number) => (
            <motion.div
              key={program.link || idx}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -6 }}
              className={`group relative overflow-hidden rounded-3xl p-7 sm:p-8 flex flex-col border transition-all duration-300 ${
                programs.length === 3 && idx === 2
                  ? "md:col-span-2 md:max-w-[460px] md:mx-auto md:w-full lg:col-span-1 lg:max-w-none"
                  : ""
              } ${
                program.popular
                  ? "bg-gradient-to-b from-white via-[#FFFEFA] to-[#FCF6E8] border-[#C5A059]/70 shadow-[0_14px_38px_rgba(197,160,89,0.16)] hover:shadow-[0_20px_46px_rgba(197,160,89,0.24)] ring-1 ring-[#C5A059]/25"
                  : "bg-white border-[#E9E0D0] hover:border-[#C5A059]/55 shadow-[0_6px_24px_rgba(45,28,19,0.045)] hover:shadow-[0_16px_38px_rgba(197,160,89,0.13)]"
              }`}
            >
              {/* Top Accent Strip for Popular Card */}
              {program.popular && (
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
              )}

              {/* Subtle top-corner gold glow clipped cleanly inside rounded-3xl */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#C5A059]/12 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Top Row: Icon and Badge */}
              <div className="flex items-center justify-between gap-3 mb-6 relative z-10">
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center border transition-all duration-300 ${
                    program.popular
                      ? "bg-[#C5A059] text-white border-[#C5A059] shadow-[0_6px_16px_rgba(197,160,89,0.3)] group-hover:scale-105"
                      : "bg-[#FAF5EC] text-[#9F7A38] border-[#C5A059]/30 group-hover:bg-[#C5A059] group-hover:text-white group-hover:border-[#C5A059] group-hover:scale-105 group-hover:shadow-[0_6px_16px_rgba(197,160,89,0.28)]"
                  }`}
                >
                  {program.icon}
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full text-[11px] font-bold tracking-wider uppercase ${
                    program.popular
                      ? "bg-gradient-to-r from-[#C5A059] to-[#B08A3E] text-white shadow-xs"
                      : "bg-[#FAF7F2] text-[#8E6B2D] border border-[#E5D7BC]"
                  }`}
                >
                  {program.popular && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white/90" />
                  )}
                  <span>{program.badge}</span>
                </span>
              </div>

              {/* Card Title & Description */}
              <div className="relative z-10">
                <h3 className="text-[22px] font-bold font-serif text-[#2D1C13] group-hover:text-[#9F7A38] transition-colors leading-snug mb-2">
                  {program.title}
                </h3>

                <p className="text-[#5C4A3E] font-sans text-sm leading-relaxed md:min-h-[46px]">
                  {program.description}
                </p>
              </div>

              {/* Feature Highlights with Checkmarks */}
              {program.features && program.features.length > 0 && (
                <ul className="relative z-10 space-y-2.5 mt-5 pt-5 border-t border-[#EFE8DA]">
                  {program.features.map((feature: string, fIdx: number) => (
                    <li
                      key={fIdx}
                      className="flex items-center gap-2.5 text-[13px] text-[#3B291E] font-medium"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#FAF5EC] border border-[#C5A059]/35 flex items-center justify-center text-[#9F7A38] shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Bottom Docked Language Add-On & Primary CTA */}
              <div className="relative z-10 mt-auto pt-6 space-y-3">
                <LanguageAddOn />

                <Link
                  href={program.link}
                  className={`group/cta inline-flex items-center justify-between w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 ${
                    program.popular
                      ? "bg-gradient-to-r from-[#C5A059] to-[#B08A3E] hover:from-[#B38F46] hover:to-[#9F7A38] text-white shadow-[0_6px_18px_rgba(197,160,89,0.28)] hover:shadow-[0_10px_24px_rgba(197,160,89,0.38)]"
                      : "bg-[#FAF7F2] hover:bg-[#2D1C13] text-[#2D1C13] hover:text-white border border-[#E2D6C2] hover:border-[#2D1C13] shadow-2xs"
                  }`}
                  aria-label={`Explore ${program.title} course at Al Kahaf Academy`}
                >
                  <span>Explore {program.shortTitle || program.title}</span>
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-300 shrink-0 ${
                      program.popular
                        ? "bg-white/20 text-white group-hover/cta:bg-white/30"
                        : "bg-white text-[#9F7A38] border border-[#E7DEC9] group-hover/cta:bg-white/15 group-hover/cta:border-transparent group-hover/cta:text-white"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
                  </span>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Who is learning?, audience pages */}
        <div className="mt-12 flex justify-center">
          <p className="px-6 py-3.5 rounded-2xl bg-white/90 border border-[#EAE3D6] shadow-2xs text-[#5C4A3E] font-sans text-sm sm:text-[15px] text-center leading-relaxed">
            Learning for a child, a sister or an adult? Choose the class made
            for you:{" "}
            <Link
              href="/quran-classes-for-kids"
              className="text-[#9F7A38] font-bold hover:text-[#2D1C13] hover:underline transition-colors"
            >
              Quran Classes for Kids
            </Link>
            {", "}
            <Link
              href="/quran-classes-for-sisters"
              className="text-[#9F7A38] font-bold hover:text-[#2D1C13] hover:underline transition-colors"
            >
              Quran Classes for Sisters
            </Link>
            {" or "}
            <Link
              href="/quran-classes-for-adults"
              className="text-[#9F7A38] font-bold hover:text-[#2D1C13] hover:underline transition-colors"
            >
              Quran Classes for Adults
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
