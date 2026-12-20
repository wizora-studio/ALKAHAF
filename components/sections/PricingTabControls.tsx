"use client";

import React, { useEffect, useState } from "react";
import Link from "@/components/ui/intent-link";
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
  currency,
  quranPrices,
  languagePrices,
  dict,
}: {
  category: PricingCategory;
  onCategoryChange: (next: PricingCategory) => void;
  languageTrack: LanguageTrack;
  onLanguageTrackChange: (next: LanguageTrack) => void;
  symbol: CurrencySymbol;
  currency?: Currency;
  quranPrices?: readonly [number, number, number];
  languagePrices?: readonly [number, number, number];
  dict?: any;
}) {
  const activeQuranPrices = quranPrices ?? getQuranPrices("USD");
  const activeLanguagePrices = languagePrices ?? getLanguagePrices("USD");
  const arabicPrices = getLanguagePrices(currency ?? "USD", "arabic");
  const urduPrices = getLanguagePrices(currency ?? "USD", "urdu");
  const languageRangeMin = Math.min(arabicPrices[0], urduPrices[0]);
  const languageRangeMax = Math.max(arabicPrices[2], urduPrices[2]);
  const quranLabel = dict?.tabs?.quran || "Quran Courses";
  const languagesLabel = dict?.tabs?.languages || "Urdu & Arabic";
  const urduLabel = dict?.plusUrdu || "Urdu";
  const arabicLabel = dict?.plusArabic || "Arabic";

  return (
    <div id="languages" className="flex flex-col items-center gap-5 mb-10 sm:mb-12">
      {/* Primary Category Switcher */}
      <div
        role="tablist"
        aria-label="Course pricing categories"
        className="w-full max-w-[460px] sm:w-auto sm:max-w-none grid grid-cols-1 min-[360px]:grid-cols-2 sm:inline-flex items-stretch sm:items-center gap-1.5 sm:gap-2 p-1.5 rounded-2xl bg-white border border-[#E6DFCE] shadow-[0_8px_24px_rgba(11,54,42,0.06)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={category === "quran"}
          onClick={() => onCategoryChange("quran")}
          className={`inline-flex flex-col min-[480px]:flex-row items-center justify-center gap-1 min-[480px]:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs min-[390px]:text-sm font-bold transition-all cursor-pointer touch-manipulation min-h-[46px] text-center ${
            category === "quran"
              ? "bg-gradient-to-r from-[#0F4536] to-[#0B362A] text-white border border-[#C69E4B]/50 shadow-[0_8px_20px_rgba(11,54,42,0.22)]"
              : "text-[#354B43] hover:text-[#0B362A] hover:bg-[#F9F6EE]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{quranLabel}</span>
          </span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold tabular-nums whitespace-nowrap ${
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
          className={`inline-flex flex-col min-[480px]:flex-row items-center justify-center gap-1 min-[480px]:gap-2 px-3 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs min-[390px]:text-sm font-bold transition-all cursor-pointer touch-manipulation min-h-[46px] text-center ${
            category === "languages"
              ? "bg-gradient-to-r from-[#0F4536] to-[#0B362A] text-white border border-[#C69E4B]/50 shadow-[0_8px_20px_rgba(11,54,42,0.22)]"
              : "text-[#354B43] hover:text-[#0B362A] hover:bg-[#F9F6EE]"
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Languages className="w-4 h-4 shrink-0" />
            <span>{languagesLabel}</span>
          </span>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold tabular-nums whitespace-nowrap ${
              category === "languages"
                ? "bg-[#C69E4B]/20 text-[#E7C675] border border-[#C69E4B]/40"
                : "bg-[#F9F6EE] text-[#9F7A38] border border-[#E6DFCE]"
            }`}
          >
            {symbol}
            {languageRangeMin}–{symbol}
            {languageRangeMax}
          </span>
        </button>
      </div>

      {/* Language Track Selector when Languages tab is active */}
      {category === "languages" && (
        <div className="flex flex-col items-center gap-2.5 w-full">
          <div
            role="group"
            aria-label="Select language track"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-2xl sm:rounded-full bg-white border border-[#C69E4B]/40 shadow-2xs max-w-full"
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
                  className={`px-3.5 sm:px-4 py-2 sm:py-1.5 min-h-[38px] rounded-xl sm:rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer touch-manipulation ${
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
          <p className="text-xs sm:text-sm text-[#354B43] font-medium text-center px-2">
            Dedicated 1-on-1 live {languageTrack === "urdu" ? "Urdu" : "Arabic"} classes —{" "}
            <strong className="text-[#0B362A] tabular-nums">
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
  currency,
}: {
  category: PricingCategory;
  onCategoryChange: (next: PricingCategory) => void;
  symbol: CurrencySymbol;
  currency?: Currency;
}) {
  const arabicPrices = getLanguagePrices(currency ?? "USD", "arabic");
  const urduPrices = getLanguagePrices(currency ?? "USD", "urdu");
  return (
    <div className="mt-10 text-center">
      {category === "quran" ? (
        <div className="inline-flex flex-wrap items-center justify-center gap-2 w-full sm:w-auto max-w-xl mx-auto px-4 sm:px-5 py-3 rounded-2xl bg-white border border-[#E6DFCE] text-xs sm:text-sm text-[#354B43] font-medium shadow-2xs">
          <span>Looking for standalone Urdu or Arabic language classes?</span>
          <button
            type="button"
            onClick={() => onCategoryChange("languages")}
            className="inline-flex items-center gap-1 text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 cursor-pointer touch-manipulation transition-colors"
          >
            <span>
              View Urdu &amp; Arabic Plans (Arabic {symbol}
              {arabicPrices[0]}–{symbol}
              {arabicPrices[2]}, Urdu {symbol}
              {urduPrices[0]}–{symbol}
              {urduPrices[2]}/mo)
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C69E4B]" />
          </button>
        </div>
      ) : (
        <div className="inline-flex flex-wrap items-center justify-center gap-2 w-full sm:w-auto max-w-xl mx-auto px-4 sm:px-5 py-3 rounded-2xl bg-white border border-[#E6DFCE] text-xs sm:text-sm text-[#354B43] font-medium shadow-2xs">
          <span>Taking Quran + Urdu/Arabic together?</span>
          <Link
            href="/admissions#admission-form"
            className="text-[#0B362A] hover:text-[#9F7A38] font-bold underline decoration-[#C69E4B]/70 underline-offset-4 touch-manipulation transition-colors"
          >
            Ask for Combo Discount on Admission
          </Link>
          <span className="text-[#C69E4B] hidden sm:inline">•</span>
          <button
            type="button"
            onClick={() => onCategoryChange("quran")}
            className="text-[#0B362A] hover:text-[#9F7A38] font-bold cursor-pointer touch-manipulation transition-colors"
          >
            Back to Quran Plans
          </button>
        </div>
      )}
    </div>
  );
}
