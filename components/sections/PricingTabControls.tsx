"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Languages, ArrowRight } from "lucide-react";
import type { Currency } from "@/lib/currency";
import { useAutoCurrency } from "@/lib/use-auto-currency";
import {
  getCurrencySymbol,
  getLanguagePrices,
  getQuranPrices,
  type CurrencySymbol,
  type LanguageTrack,
  type PricingCategory,
} from "@/lib/pricing-plans";

export function usePricingSelection(forcedCurrency?: Currency) {
  const currency = useAutoCurrency(forcedCurrency);
  const [category, setCategory] = useState<PricingCategory>("quran");
  const [languageTrack, setLanguageTrack] = useState<LanguageTrack>("urdu");

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab")?.toLowerCase();
      const programParam = (
        params.get("lang") || params.get("program")
      )?.toLowerCase();

      if (tabParam === "languages" || window.location.hash === "#languages") {
        setCategory("languages");
      }

      if (programParam === "arabic" || programParam === "urdu") {
        setCategory("languages");
        setLanguageTrack(programParam);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return {
    currency,
    symbol: getCurrencySymbol(currency),
    quranPrices: getQuranPrices(currency),
    languagePrices: getLanguagePrices(currency, languageTrack),
    category,
    setCategory,
    languageTrack,
    setLanguageTrack,
  };
}

export function PricingTabControls({
  category,
  onCategoryChange,
  languageTrack,
  onLanguageTrackChange,
  symbol,
  quranPrices,
  languagePrices,
  dict,
}: {
  category: PricingCategory;
  onCategoryChange: (next: PricingCategory) => void;
  languageTrack: LanguageTrack;
  onLanguageTrackChange: (next: LanguageTrack) => void;
  symbol: CurrencySymbol;
  quranPrices?: readonly [number, number, number];
  languagePrices?: readonly [number, number, number];
  dict?: any;
}) {
  const activeQuranPrices = quranPrices ?? getQuranPrices("USD");
  const activeLanguagePrices = languagePrices ?? getLanguagePrices("USD");
  const quranLabel = dict?.tabs?.quran || "Quran Courses";
  const languagesLabel = dict?.tabs?.languages || "Urdu & Arabic";
  const urduLabel = dict?.plusUrdu || "Urdu";
  const arabicLabel = dict?.plusArabic || "Arabic";

  return (
    <div id="languages" className="flex flex-col items-center gap-5 mb-12">
      {/* Primary Category Switcher */}
      <div
        role="tablist"
        aria-label="Course pricing categories"
        className="inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-white border border-[#E6DFCE] shadow-[0_8px_24px_rgba(11,54,42,0.06)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === "quran"}
          onClick={() => onCategoryChange("quran")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            category === "quran"
              ? "bg-gradient-to-r from-[#0F4536] to-[#0B362A] text-white border border-[#C69E4B]/50 shadow-[0_8px_20px_rgba(11,54,42,0.22)]"
              : "text-[#354B43] hover:text-[#0B362A] hover:bg-[#F9F6EE]"
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>{quranLabel}</span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
              category === "quran"
                ? "bg-[#C69E4B]/20 text-[#E7C675] border border-[#C69E4B]/40"
                : "bg-[#F9F6EE] text-[#9F7A38] border border-[#E6DFCE]"
            }`}
          >
            {symbol}
            {activeQuranPrices[0]}–{symbol}
            {activeQuranPrices[2]}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={category === "languages"}
          onClick={() => onCategoryChange("languages")}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
            category === "languages"
              ? "bg-gradient-to-r from-[#0F4536] to-[#0B362A] text-white border border-[#C69E4B]/50 shadow-[0_8px_20px_rgba(11,54,42,0.22)]"
              : "text-[#354B43] hover:text-[#0B362A] hover:bg-[#F9F6EE]"
          }`}
        >
          <Languages className="w-4 h-4 shrink-0" />
          <span>{languagesLabel}</span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
              category === "languages"
                ? "bg-[#C69E4B]/20 text-[#E7C675] border border-[#C69E4B]/40"
                : "bg-[#F9F6EE] text-[#9F7A38] border border-[#E6DFCE]"
            }`}
          >
            {symbol}
            {activeLanguagePrices[0]}–{symbol}
            {activeLanguagePrices[2]}
          </span>
        </button>
      </div>

      {/* Language Track Selector when Languages tab is active */}
      {category === "languages" && (
        <div className="flex flex-col items-center gap-2.5">
          <div
            role="group"
            aria-label="Select language track"
            className="inline-flex items-center gap-2 p-1 rounded-full bg-white border border-[#C69E4B]/40 shadow-2xs"
          >
            {(
              [
                { id: "urdu", label: `${urduLabel} Language` },
                { id: "arabic", label: `${arabicLabel} Language` },
              ] as const
            ).map((option) => {
              const active = languageTrack === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onLanguageTrackChange(option.id)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? "bg-[#0B362A] text-[#E7C675] shadow-sm"
                      : "text-[#354B43] hover:text-[#0B362A]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs sm:text-sm text-[#354B43] font-medium text-center">
            Dedicated 1-on-1 live {languageTrack === "urdu" ? "Urdu" : "Arabic"} classes —{" "}
            <strong className="text-[#0B362A]">
              {symbol}
              {activeLanguagePrices[0]} / {symbol}
              {activeLanguagePrices[1]} / {symbol}
              {activeLanguagePrices[2]}
            </strong>{" "}
            per month.
          </p>
        </div>
      )}
    </div>
  );
}

export function PricingCategoryPrompt({
  category,
  onCategoryChange,
  symbol,
  languagePrices,
}: {
  category: PricingCategory;
  onCategoryChange: (next: PricingCategory) => void;
  symbol: CurrencySymbol;
  languagePrices?: readonly [number, number, number];
}) {
  const activeLanguagePrices = languagePrices ?? getLanguagePrices("USD");
  return (
    <div className="mt-10 text-center">
      {category === "quran" ? (
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border border-[#E6DFCE] text-xs sm:text-sm text-[#354B43] font-medium shadow-2xs">
          <span>Looking for standalone Urdu or Arabic language classes?</span>
          <button
            type="button"
            onClick={() => onCategoryChange("languages")}
            className="inline-flex items-center gap-1 text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 cursor-pointer transition-colors"
          >
            <span>
              View Urdu &amp; Arabic Plans ({symbol}
              {activeLanguagePrices[0]}–{symbol}
              {activeLanguagePrices[2]}/mo)
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C69E4B]" />
          </button>
        </div>
      ) : (
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border border-[#E6DFCE] text-xs sm:text-sm text-[#354B43] font-medium shadow-2xs">
          <span>Taking Quran + Urdu/Arabic together?</span>
          <Link
            href="/admissions#admission-form"
            className="text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 transition-colors"
          >
            Ask for Combo Discount on Admission
          </Link>
          <span className="text-[#C69E4B]">•</span>
          <button
            type="button"
            onClick={() => onCategoryChange("quran")}
            className="text-[#0B362A] hover:text-[#9F7A38] font-bold cursor-pointer transition-colors"
          >
            Back to Quran Plans
          </button>
        </div>
      )}
    </div>
  );
}
