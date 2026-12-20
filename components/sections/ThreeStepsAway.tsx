"use client";

import React from "react";
import Link from "@/components/ui/intent-link";
import { m } from "framer-motion";
import {
  MousePointerClick,
  CalendarCheck,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { cmsHref, cmsText } from "@/lib/cms-sections";

interface ThreeStepsProps {
  lang?: string;
  dict?: any;
  cmsSections?: Record<string, string> | null;
}

export default function ThreeStepsAway({ dict, cmsSections }: ThreeStepsProps) {
  const baseT = dict?.threeSteps || {
    title: "You Are Only 3 Steps Away!",
    steps: [
      {
        title: "One click registration",
        description:
          "Register yourself or register your child with us today and take your first free trial classes. Simply fill out the form or chat now. No credit card required. It is as simple as ABC.",
      },
      {
        title: "Schedule free trial",
        description:
          "Upon receiving your registration, we will contact you back to set a convenient time for you and give you an overview of our online Quran classes process.",
      },
      {
        title: "Start taking your first class",
        description:
          "After you are satisfied, you can make a payment as we discussed in the trial session. Start taking your first online class with one of our Quran Teachers.",
      },
    ],
    button: "TAKE YOUR FIRST STEP NOW",
  };

  const t = {
    eyebrow: cmsText(cmsSections, "threeSteps.eyebrow", "Simple & Fast Process"),
    title: cmsText(cmsSections, "threeSteps.title", baseT.title),
    button: cmsText(cmsSections, "threeSteps.ctaLabel", baseT.button),
    ctaHref: cmsHref(cmsSections, "threeSteps.ctaHref", "/admissions"),
    steps: (baseT.steps || []).map((st: any, idx: number) => ({
      title: cmsText(cmsSections, `threeSteps.step${idx}.title`, st.title),
      description: cmsText(
        cmsSections,
        `threeSteps.step${idx}.desc`,
        st.description,
      ),
    })),
  };

  const stepIcons = [
    <MousePointerClick key="click" className="w-6 h-6" strokeWidth={1.8} />,
    <CalendarCheck key="calendar" className="w-6 h-6" strokeWidth={1.8} />,
    <GraduationCap key="grad" className="w-6 h-6" strokeWidth={1.8} />,
  ];

  return (
    <section className="py-20 sm:py-28 bg-gradient-to-b from-[#FCFBF8] to-[#F9F6EE] relative overflow-hidden border-b border-[#E6DFCE]">
      {/* Delicate Emerald & Gold Ambient Glows */}
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 w-96 h-96 bg-[#0B362A]/[0.05] rounded-full blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-96 h-96 bg-[#C69E4B]/[0.1] rounded-full blur-[110px] pointer-events-none"
      />

      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
        {/* Section Heading */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="text-center mb-14 sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white text-[#0B362A] text-[11px] sm:text-xs font-bold border border-[#C69E4B]/50 tracking-[0.16em] uppercase shadow-2xs mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C69E4B]" />
            <span data-cms="threeSteps.eyebrow">{t.eyebrow}</span>
          </span>

          <h2
            data-cms="threeSteps.title"
            className="text-3xl sm:text-4xl md:text-[44px] font-serif font-bold text-[#0B362A] tracking-tight"
          >
            {t.title === "You Are Only 3 Steps Away!" ? (
              <>
                {t.title.split("3 Steps")[0]}
                <span className="text-[#C69E4B] italic">3 Steps</span>
                {t.title.split("3 Steps")[1]}
              </>
            ) : (
              t.title
            )}
          </h2>

          {/* Academy Gold Diamond Divider */}
          <div className="flex items-center justify-center gap-2.5 mt-4">
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#FCFBF8]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
          </div>
        </m.div>

        {/* 3 Step Cards Grid with Connector */}
        <div className="relative mb-12 sm:mb-14">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-14 inset-x-24 h-px bg-gradient-to-r from-transparent via-[#C69E4B]/45 to-transparent pointer-events-none"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {t.steps.map((step: any, index: number) => {
              const isCenter = index === 1;
              return (
                <m.div
                  key={index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.12 }}
                  whileHover={{ y: -6 }}
                  className={`group relative rounded-[28px] p-7 sm:p-9 flex flex-col items-center text-center transition-all duration-300 overflow-hidden ${
                    isCenter
                      ? "bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white border-2 border-[#C69E4B]/75 shadow-[0_22px_50px_rgba(11,54,42,0.24)]"
                      : "bg-white text-[#0B362A] border border-[#E6DFCE] hover:border-[#C69E4B]/70 shadow-[0_12px_32px_rgba(11,54,42,0.06)] hover:shadow-[0_20px_44px_rgba(198,158,75,0.16)]"
                  }`}
                >
                  {isCenter ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[7px] rounded-[21px] border border-[#C69E4B]/24"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-10 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-[#C69E4B]/55 to-transparent"
                    />
                  )}

                  {/* Step Icon & Number Badge */}
                  <div className="relative z-10 mb-6">
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                        isCenter
                          ? "bg-gradient-to-br from-[#E7C675] to-[#C69E4B] text-[#07241B] shadow-[0_8px_20px_rgba(198,158,75,0.35)] group-hover:scale-105"
                          : "bg-[#F9F6EE] text-[#0B362A] border border-[#E6DFCE] group-hover:bg-[#0B362A] group-hover:text-[#E7C675] group-hover:border-[#0B362A] group-hover:scale-105"
                      }`}
                    >
                      {stepIcons[index % stepIcons.length]}
                    </div>
                    <span
                      className={`absolute -top-2 -right-2 w-7 h-7 rounded-full text-xs font-bold font-serif flex items-center justify-center border-2 shadow-sm ${
                        isCenter
                          ? "bg-[#07241B] text-[#E7C675] border-[#E7C675]"
                          : "bg-[#0B362A] text-[#E7C675] border-white"
                      }`}
                    >
                      0{index + 1}
                    </span>
                  </div>

                  <h3
                    data-cms={`threeSteps.step${index}.title`}
                    className={`relative z-10 text-xl sm:text-2xl font-bold font-serif mb-3 leading-snug transition-colors ${
                      isCenter
                        ? "text-white group-hover:text-[#F2D388]"
                        : "text-[#0B362A] group-hover:text-[#9F7A38]"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p
                    data-cms={`threeSteps.step${index}.desc`}
                    className={`relative z-10 text-sm sm:text-[15px] leading-relaxed font-sans ${
                      isCenter ? "text-[#D9E5DF]" : "text-[#4A5E57]"
                    }`}
                  >
                    {step.description}
                  </p>
                </m.div>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <m.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.25 }}
          className="flex justify-center"
        >
          <Link
            href={t.ctaHref}
            className="group inline-flex items-center justify-center gap-3 px-9 py-4 rounded-2xl bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] hover:from-[#135442] hover:to-[#0B362A] text-white border border-[#C69E4B]/55 font-bold text-xs sm:text-sm tracking-[0.12em] uppercase shadow-[0_14px_34px_rgba(11,54,42,0.26)] hover:shadow-[0_18px_40px_rgba(11,54,42,0.34)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300"
          >
            <span data-cms="threeSteps.ctaLabel" data-cms-href="threeSteps.ctaHref">
              {t.button}
            </span>
            <span className="w-7 h-7 rounded-lg bg-[#C69E4B] text-[#07241B] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </m.div>
      </div>
    </section>
  );
}
