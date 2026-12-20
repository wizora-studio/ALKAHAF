"use client";
import React from "react";
import Link from "@/components/ui/intent-link";
import { m } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { cmsHref, cmsText } from "@/lib/cms-sections";

export default function CtaBanner({
  dict,
  cmsSections,
}: {
  dict: any;
  cmsSections?: Record<string, string> | null;
}) {
  const eyebrow = cmsText(cmsSections, "cta.eyebrow", "Begin Your Sacred Journey");
  const enrollHref = cmsHref(cmsSections, "cta.enrollHref", "/admissions");
  const contactHref = cmsHref(cmsSections, "cta.contactHref", "/contact");
  return (
    <section className="py-20 sm:py-24 bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] border-y border-[#C69E4B]/55 relative overflow-hidden text-white">
      {/* Subtle Islamic Geometric Grid & Gold Ambient Glows */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.09] pointer-events-none"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="grid-cta-emerald"
              width="48"
              height="48"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#E7C675"
                strokeWidth="0.9"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-cta-emerald)" />
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#C69E4B]/18 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#25D366]/10 blur-[110px]"
      />

      <div className="mx-auto max-w-[1140px] px-5 sm:px-8 relative z-10 text-center">
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl mx-auto"
        >
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-[#C69E4B]/16 text-[#E7C675] text-[11px] sm:text-xs font-bold border border-[#C69E4B]/45 tracking-[0.16em] uppercase mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            <span data-cms="cta.eyebrow">{eyebrow}</span>
          </span>

          <h2
            data-cms="cta.title"
            className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white leading-[1.15] tracking-tight mb-5"
          >
            {dict?.title}
          </h2>

          <div className="flex items-center justify-center gap-2.5 my-5">
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#E7C675]/70 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#E7C675] bg-[#0B362A]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#E7C675]/70 rounded-full" />
          </div>

          <p
            data-cms="cta.description"
            className="text-[#D9E5DF] text-base sm:text-lg mb-9 max-w-2xl mx-auto font-sans leading-relaxed"
          >
            {dict?.description}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={enrollHref}
              className="group inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-9 py-4 bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] rounded-2xl font-bold text-sm sm:text-base transition-all shadow-[0_14px_34px_rgba(198,158,75,0.35)] hover:-translate-y-0.5 active:scale-95"
              aria-label={dict?.enroll || "Enroll Now"}
            >
              <span data-cms="cta.enrollLabel" data-cms-href="cta.enrollHref">
                {cmsText(cmsSections, "cta.enrollLabel", dict?.enroll || "Enroll Now")}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={contactHref}
              className="inline-flex items-center justify-center w-full sm:w-auto px-9 py-4 bg-white/10 hover:bg-white/18 text-white border border-[#C69E4B]/45 hover:border-[#E7C675] rounded-2xl font-bold text-sm sm:text-base transition-all backdrop-blur-sm hover:-translate-y-0.5 active:scale-95"
              aria-label={dict?.contact || "Contact Us"}
            >
              <span data-cms="cta.contactLabel" data-cms-href="cta.contactHref">
                {cmsText(cmsSections, "cta.contactLabel", dict?.contact || "Contact Us")}
              </span>
            </Link>
          </div>
        </m.div>
      </div>
    </section>
  );
}
