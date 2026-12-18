"use client";

import React, { useState } from "react";
import { m } from "framer-motion";
import { Plus, Minus, HelpCircle } from "lucide-react";
import { FaWhatsapp } from "@/components/ui/social-icons";
import { cmsHref, cmsText } from "@/lib/cms-sections";

interface FaqEntry {
  q: string;
  a: string;
}

function FaqAccordionItem({
  item,
  itemIndex,
  isOpen,
  onToggle,
}: {
  item: FaqEntry;
  itemIndex: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`rounded-2xl border transition-all duration-300 ${
        isOpen
          ? "bg-white border-[#0B362A]/65 shadow-[0_14px_34px_rgba(11,54,42,0.10)] ring-1 ring-[#C69E4B]/30"
          : "bg-white/90 hover:bg-white border-[#E6DFCE] hover:border-[#C69E4B]/60 shadow-[0_4px_16px_rgba(11,54,42,0.03)]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 p-5 sm:p-6 text-left focus:outline-none cursor-pointer"
      >
        <div className="flex items-start gap-3.5 pr-2">
          <span
            className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5 transition-colors duration-300 ${
              isOpen
                ? "bg-[#0B362A] text-[#E7C675]"
                : "bg-[#F9F6EE] text-[#0B362A] border border-[#E6DFCE]"
            }`}
          >
            <HelpCircle className="w-4 h-4" />
          </span>
          <span
            data-cms={`faq.q${itemIndex}`}
            className={`text-base sm:text-lg font-bold font-serif leading-snug transition-colors duration-300 ${
              isOpen ? "text-[#0B362A]" : "text-[#1E3A30]"
            }`}
          >
            {item.q}
          </span>
        </div>

        <div
          className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
            isOpen
              ? "bg-gradient-to-br from-[#0F4536] to-[#0B362A] text-[#E7C675] rotate-180 shadow-xs"
              : "bg-[#F9F6EE] text-[#0B362A] border border-[#E6DFCE]"
          }`}
        >
          {isOpen ? (
            <Minus className="w-4 h-4" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Answer is always rendered in the DOM so search engines
          can read it; when closed it is hidden with CSS
          (height 0 + overflow hidden) instead of being removed. */}
      <m.div
        initial={false}
        animate={{
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="overflow-hidden"
      >
        <div className="px-5 sm:px-6 pb-6 pt-1">
          <div className="h-px w-full bg-gradient-to-r from-[#C69E4B]/30 via-[#E6DFCE] to-transparent mb-4" />
          <p
            data-cms={`faq.a${itemIndex}`}
            className="text-[#354B43] text-sm sm:text-base leading-relaxed font-sans font-normal"
          >
            {item.a}
          </p>
        </div>
      </m.div>
    </div>
  );
}

export default function FAQSection({
  dict,
  cmsSections,
}: {
  dict: any;
  cmsSections?: Record<string, string> | null;
}) {
  const [openItems, setOpenItems] = useState<number[]>([0]);

  const toggleItem = (idx: number) => {
    setOpenItems((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const baseQuestions: FaqEntry[] = dict?.questions || [];
  const questions: FaqEntry[] = baseQuestions.map((item, idx) => ({
    q: cmsText(cmsSections, `faq.q${idx}`, item.q),
    a: cmsText(cmsSections, `faq.a${idx}`, item.a),
  }));
  const midPoint = Math.ceil(questions.length / 2);
  const leftColumn = questions.slice(0, midPoint);
  const rightColumn = questions.slice(midPoint);

  const helpTitle = cmsText(
    cmsSections,
    "faq.helpTitle",
    "Have a question not answered here?",
  );
  const helpSub = cmsText(
    cmsSections,
    "faq.helpSub",
    "Our support team is available 24/7 on WhatsApp to assist you.",
  );
  const helpCtaLabel = cmsText(cmsSections, "faq.helpCtaLabel", "Ask on WhatsApp");
  const helpCtaHref = cmsHref(
    cmsSections,
    "faq.helpCtaHref",
    "https://wa.me/923222597066?text=Assalamu%20Alaikum%20Al%20Kahaf%20Academy!%20I%20have%20a%20question%20regarding%20your%20online%20Quran%20classes.",
  );

  return (
    <section className="py-20 md:py-28 relative overflow-hidden bg-gradient-to-b from-[#FCFBF8] to-[#F9F6EE] border-b border-[#E6DFCE]">
      {/* Subtle Emerald & Gold Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] bg-[#0B362A]/[0.04] rounded-full blur-[130px] pointer-events-none"
      />

      <div className="mx-auto px-5 sm:px-8 lg:px-10 relative z-10 max-w-[1280px]">
        {/* Header */}
        <div className="text-center mb-14 md:mb-16 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white text-[#0B362A] text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] border border-[#C69E4B]/50 shadow-2xs mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C69E4B]" />
            <span data-cms="faq.tag">{cmsText(cmsSections, "faq.tag", dict?.tag || "Got Questions?")}</span>
          </span>

          <h2
            data-cms="faq.title"
            className="text-3xl sm:text-4xl md:text-[44px] font-serif font-bold text-[#0B362A] tracking-tight"
          >
            {cmsText(cmsSections, "faq.title", dict?.title || "Frequently Asked Questions")}
          </h2>

          <div className="flex items-center justify-center gap-2.5 my-4">
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#FCFBF8]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
          </div>

          <p
            data-cms="faq.subtitle"
            className="text-[#354B43] text-base sm:text-lg leading-relaxed font-sans"
          >
            {cmsText(
              cmsSections,
              "faq.subtitle",
              dict?.subtitle ||
                "Everything you need to know about our online classes, tutors, timings, and payments.",
            )}
          </p>
        </div>

        {/* 2-Column Responsive FAQ Grid */}
        <div className="grid lg:grid-cols-2 gap-5 md:gap-6 items-start">
          <div className="space-y-4">
            {leftColumn.map((item, idx) => (
              <FaqAccordionItem
                key={idx}
                item={item}
                itemIndex={idx}
                isOpen={openItems.includes(idx)}
                onToggle={() => toggleItem(idx)}
              />
            ))}
          </div>

          <div className="space-y-4">
            {rightColumn.map((item, idx) => {
              const actualIdx = midPoint + idx;
              return (
                <FaqAccordionItem
                  key={actualIdx}
                  item={item}
                  itemIndex={actualIdx}
                  isOpen={openItems.includes(actualIdx)}
                  onToggle={() => toggleItem(actualIdx)}
                />
              );
            })}
          </div>
        </div>

        {/* Bottom Direct Contact Box */}
        <div className="mt-14 sm:mt-16 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 sm:gap-6 p-6 sm:px-8 sm:py-5 rounded-3xl bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] border border-[#C69E4B]/60 shadow-[0_18px_44px_rgba(11,54,42,0.22)] max-w-2xl mx-auto text-white">
            <div className="text-center sm:text-left">
              <p
                data-cms="faq.helpTitle"
                className="font-bold text-white text-sm sm:text-base font-serif"
              >
                {helpTitle}
              </p>
              <p data-cms="faq.helpSub" className="text-xs sm:text-sm text-[#D9E5DF] mt-0.5">
                {helpSub}
              </p>
            </div>
            <a
              href={helpCtaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs sm:text-sm transition-all shadow-[0_8px_20px_rgba(37,211,102,0.35)] active:scale-95 shrink-0"
            >
              <FaWhatsapp className="w-4 h-4" />
              <span data-cms="faq.helpCtaLabel" data-cms-href="faq.helpCtaHref">
                {helpCtaLabel}
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
