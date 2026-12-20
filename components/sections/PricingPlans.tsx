"use client";

import React from "react";
import { m } from "framer-motion";
import { Check, Calendar, Laptop, Users, Globe2, Star, ArrowRight } from "lucide-react";
import Link from "@/components/ui/intent-link";
import type { Currency } from "@/lib/currency";
import {
  buildLanguagePlans,
  buildQuranPlans,
  type CurrencySymbol,
  type PricingTier,
} from "@/lib/pricing-plans";
import {
  PricingCategoryPrompt,
  PricingTabControls,
  usePricingSelection,
} from "@/components/sections/PricingTabControls";
import { cmsText } from "@/lib/cms-sections";

const PLAN_ICONS = [
  <Laptop key="2d" className="w-6 h-6" strokeWidth={1.8} />,
  <Users key="3d" className="w-6 h-6" strokeWidth={1.8} />,
  <Calendar key="5d" className="w-6 h-6" strokeWidth={1.8} />,
];

function PlanCard({
  plan,
  index,
  dict,
  symbol,
  category,
  cmsSections,
}: {
  plan: PricingTier;
  index: number;
  dict: any;
  symbol: CurrencySymbol;
  category: string;
  cmsSections?: Record<string, string> | null;
}) {
  const isPopular = Boolean(plan.popular);
  const planName = cmsText(cmsSections, `pricing.${category}.${index}.name`, plan.name);
  const planDesc = cmsText(cmsSections, `pricing.${category}.${index}.desc`, plan.description);
  const popularLabel = cmsText(cmsSections, "pricing.popularBadge", dict?.popular || "Most Popular");
  const enrollLabel = cmsText(cmsSections, "pricing.enrollNow", dict?.enrollNow || "Enroll Now");

  return (
    <m.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      whileHover={{ y: -8 }}
      className={`relative p-6 sm:p-8 rounded-[28px] flex flex-col h-full transition-all duration-300 ${
        isPopular
          ? "mt-3 lg:mt-0 bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white border-2 border-[#C69E4B]/80 shadow-[0_24px_54px_rgba(11,54,42,0.28)] lg:-translate-y-2 z-10"
          : "bg-white text-[#0B362A] border border-[#E6DFCE] shadow-[0_12px_34px_rgba(11,54,42,0.06)] hover:border-[#C69E4B]/70 hover:shadow-[0_22px_46px_rgba(198,158,75,0.16)]"
      }`}
    >
      {isPopular && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[7px] rounded-[21px] border border-[#C69E4B]/26"
          />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 bg-gradient-to-r from-[#E7C675] to-[#C69E4B] text-[#07241B] font-bold px-4 py-1.5 rounded-full text-[11px] uppercase shadow-md tracking-wider">
            <Star className="w-3 h-3 fill-[#07241B]" />
            <span data-cms="pricing.popularBadge">{popularLabel}</span>
          </div>
        </>
      )}

      {/* Header */}
      <div
        className={`relative z-10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-300 ${
          isPopular
            ? "bg-gradient-to-br from-[#E7C675] to-[#C69E4B] text-[#07241B] shadow-[0_8px_18px_rgba(198,158,75,0.35)]"
            : "bg-[#F9F6EE] border border-[#E6DFCE] text-[#0B362A]"
        }`}
      >
        {PLAN_ICONS[index] || PLAN_ICONS[0]}
      </div>

      <h3
        data-cms={`pricing.${category}.${index}.name`}
        className={`relative z-10 text-2xl font-bold mb-2 font-serif ${
          isPopular ? "text-white" : "text-[#0B362A]"
        }`}
      >
        {planName}
      </h3>
      <p
        data-cms={`pricing.${category}.${index}.desc`}
        className={`relative z-10 text-sm mb-6 min-h-[42px] leading-relaxed ${
          isPopular ? "text-[#D9E5DF]" : "text-[#4A5E57]"
        }`}
      >
        {planDesc}
      </p>

      <div className="relative z-10 flex items-baseline gap-1.5 mb-6">
        <span
          className={`text-4xl sm:text-[42px] font-bold font-serif tracking-tight tabular-nums ${
            isPopular ? "text-white" : "text-[#0B362A]"
          }`}
        >
          {symbol}
          {plan.price}
        </span>
        <span
          className={`font-medium text-sm ${
            isPopular ? "text-[#E7C675]" : "text-[#6B7F77]"
          }`}
        >
          {plan.period}
        </span>
      </div>

      <div
        className={`relative z-10 h-px w-full mb-6 ${
          isPopular
            ? "bg-gradient-to-r from-transparent via-[#C69E4B]/35 to-transparent"
            : "bg-gradient-to-r from-transparent via-[#E6DFCE] to-transparent"
        }`}
      />

      {/* Features */}
      <ul className="relative z-10 space-y-3.5 mb-8 flex-grow">
        {plan.features.map((feature: string, i: number) => (
          <li key={i} className="flex items-start gap-3">
            <div
              className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                isPopular
                  ? "bg-[#C69E4B]/20 border border-[#E7C675]/50 text-[#E7C675]"
                  : "bg-[#F3ECD9] border border-[#C69E4B]/40 text-[#9F7A38]"
              }`}
            >
              <Check className="w-3 h-3 stroke-[2.75]" />
            </div>
            <span
              data-cms={`pricing.${category}.${index}.f${i}`}
              className={`text-sm leading-snug font-medium ${
                isPopular ? "text-[#F2F7F4]" : "text-[#2A3F38]"
              }`}
            >
              {cmsText(cmsSections, `pricing.${category}.${index}.f${i}`, feature)}
            </span>
          </li>
        ))}
      </ul>

      {/* Action */}
      <Link
        href={plan.enrollHref}
        className={`relative z-10 w-full min-h-[48px] py-3.5 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 active:scale-95 touch-manipulation ${
          isPopular
            ? "bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] shadow-[0_10px_24px_rgba(198,158,75,0.3)]"
            : "bg-[#F9F6EE] hover:bg-[#0B362A] text-[#0B362A] hover:text-white border border-[#E6DFCE] hover:border-[#0B362A]"
        }`}
        aria-label={`${enrollLabel} in ${planName}`}
      >
        <span data-cms="pricing.enrollNow">{enrollLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </m.div>
  );
}

const PricingPlans = ({
  dict,
  forcedCurrency,
  hideHeader = false,
  cmsSections,
}: {
  dict: any;
  forcedCurrency?: Currency;
  hideHeader?: boolean;
  cmsSections?: Record<string, string> | null;
}) => {
  const {
    currency,
    symbol,
    quranPrices,
    languagePrices,
    category,
    setCategory,
    languageTrack,
    setLanguageTrack,
  } = usePricingSelection(forcedCurrency);

  const plans =
    category === "quran"
      ? buildQuranPlans(dict, "/admissions#admission-form", currency)
      : buildLanguagePlans(dict, languageTrack, "/admissions#admission-form", currency);

  return (
    <section
      className={`${
        hideHeader ? "pt-10 pb-18 sm:pt-14 sm:pb-24" : "py-20 sm:py-28"
      } bg-[#F9F6EE] relative overflow-hidden border-b border-[#E6DFCE]`}
    >
      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="absolute -top-28 left-1/4 w-[520px] h-[520px] bg-[#0B362A]/[0.05] rounded-full blur-[120px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-1/4 w-[520px] h-[520px] bg-[#C69E4B]/[0.1] rounded-full blur-[120px] pointer-events-none"
      />

      <div className="mx-auto max-w-[1240px] px-4 sm:px-8 lg:px-10 relative z-10">
        {!hideHeader && (
          <m.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="text-center mb-10"
          >
            <span className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-white text-[#0B362A] text-[11px] font-bold border border-[#C69E4B]/50 tracking-[0.16em] uppercase shadow-2xs mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C69E4B]" />
              <span data-cms="pricing.eyebrow">
                {cmsText(
                  cmsSections,
                  "pricing.eyebrow",
                  currency === "SAR"
                    ? "Saudi Arabia Monthly Tuition (SAR)"
                    : currency === "CAD"
                      ? "Canada Monthly Tuition (CAD)"
                      : "Flexible Monthly Tuition",
                )}
              </span>
            </span>

            <h2 className="text-3xl sm:text-4xl md:text-[44px] font-serif font-bold text-[#0B362A] tracking-tight">
              <span data-cms="pricing.title">
                {cmsText(cmsSections, "pricing.title", dict?.title)}
              </span>{" "}
              <span data-cms="pricing.highlight" className="text-[#C69E4B] italic">
                {cmsText(cmsSections, "pricing.highlight", dict?.highlight)}
              </span>
            </h2>

            <div className="flex items-center justify-center gap-2.5 my-4">
              <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
              <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
              <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
            </div>

            <p
              data-cms="pricing.description"
              className="text-[#354B43] max-w-xl mx-auto font-sans text-sm sm:text-base"
            >
              {cmsText(cmsSections, "pricing.description", dict?.description)}
            </p>
          </m.div>
        )}

        <PricingTabControls
          category={category}
          onCategoryChange={setCategory}
          languageTrack={languageTrack}
          onLanguageTrackChange={setLanguageTrack}
          symbol={symbol}
          currency={currency}
          quranPrices={quranPrices}
          languagePrices={languagePrices}
          dict={dict}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-8 max-w-7xl mx-auto items-stretch">
          {plans.map((plan, index) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              index={index}
              dict={dict}
              symbol={symbol}
              category={category}
              cmsSections={cmsSections}
            />
          ))}
        </div>

        <PricingCategoryPrompt
          category={category}
          onCategoryChange={setCategory}
          symbol={symbol}
          currency={currency}
        />

        {/* Global Timezones Support Badge */}
        <div className="mt-6 text-center">
          <div className="inline-flex items-start sm:items-center gap-2.5 px-4 sm:px-5 py-3 sm:py-2.5 rounded-2xl sm:rounded-full bg-white/75 border border-[#0B362A]/15 text-xs sm:text-sm text-[#2A3F38] font-medium text-left sm:text-center max-w-3xl">
            <Globe2 className="w-4 h-4 text-[#0B362A] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Saudi Arabia (AST)</strong>, <strong>UK (GMT/BST)</strong>, <strong>USA &amp; Canada (EST/CST/PST)</strong>, <strong>Australia (AEST/AWST)</strong>, and <strong>Europe (CET)</strong> time zones fully supported worldwide.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingPlans;
