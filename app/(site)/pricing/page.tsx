import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PricingPlans from "@/components/sections/PricingPlans";
import Newsletter from "@/components/sections/newsletter";
import FAQSection from "@/components/sections/faq";
import ContactForm from "@/components/sections/contact-form";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsText } from "@/lib/cms-sections";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("pricing", {
    title: "Pricing & Plans, Affordable Online Quran Classes ($30–$55/mo)",
    description:
      "Transparent, affordable online Quran and Islamic studies fee plans starting from $30/month. Choose 2, 3, or 5 days/week with sibling discounts and a 3-day free trial.",
    path: "/pricing",
    keywords: [
      "Online Quran classes pricing",
      "Quran academy fee plans",
      "Affordable online Quran tutor",
      "Al Kahaf Academy pricing",
    ],
  });
}

const PRICING_TRUST_PILLARS = [
  {
    icon: Sparkles,
    title: "3-Day Free Trial",
    sub: "Zero upfront card needed",
  },
  {
    icon: Users,
    title: "1-on-1 Live Classes",
    sub: "Male & female tutors",
  },
  {
    icon: ShieldCheck,
    title: "Sibling Discounts",
    sub: "Family multi-child rates",
  },
  {
    icon: Clock,
    title: "24/7 Rescheduling",
    sub: "No long-term lock-in",
  },
] as const;

export default async function PricingPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("pricing"),
  ]);
  const s = cmsPage?.sections;
  const defaultPricingH1 = `${dict.pricing.title} ${dict.pricing.highlight}`;
  const hasCustomH1 = Boolean(cmsPage?.h1 && cmsPage.h1.trim() !== defaultPricingH1);

  return (
    <main className="bg-[#FCFBF8] text-[#0B362A] overflow-x-clip min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Pricing & Plans", href: "/pricing" }]} />

      {/* Emerald & Gold Pricing Page Hero */}
      <section className="relative py-12 sm:py-16 md:py-20 bg-gradient-to-br from-[#FCFBF8] via-[#F9F6EE] to-[#F3ECD9]/60 border-b border-[#E6DFCE] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage: "radial-gradient(#C69E4B 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 w-[420px] h-[420px] bg-[#0B362A]/[0.05] rounded-full blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 w-[380px] h-[380px] bg-[#C69E4B]/[0.11] rounded-full blur-[100px]"
        />

        <div className="mx-auto max-w-[1160px] px-4 sm:px-8 lg:px-10 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B362A] border border-[#C69E4B]/55 text-[#E7C675] text-[11px] sm:text-xs font-bold uppercase tracking-[0.15em] shadow-[0_6px_18px_rgba(11,54,42,0.16)] mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]" />
            <span data-cms="hero_badge">{cmsPage?.hero_badge || dict.pricing.badge || "Affordable & Flexible"}</span>
          </div>

          <h1
            data-cms="h1"
            className="text-3xl sm:text-5xl lg:text-[54px] font-serif font-bold text-[#0B362A] leading-[1.14] tracking-tight mb-4"
          >
            {hasCustomH1 ? (
              cmsPage?.h1
            ) : (
              <>
                {dict.pricing.title}{" "}
                <span className="text-[#C69E4B] italic">{dict.pricing.highlight}</span>
              </>
            )}
          </h1>

          <div className="flex items-center justify-center gap-2.5 my-4">
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/65 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/65 rounded-full" />
          </div>

          <p
            data-cms="subtitle"
            className="text-sm sm:text-lg text-[#354B43] max-w-2xl mx-auto font-sans leading-relaxed"
          >
            {cmsPage?.subtitle || dict.pricing.description}
          </p>

          {/* Compact Trust Pillars — clean 2x2 grid on iOS/mobile, 4 cols on desktop */}
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto text-left">
            {PRICING_TRUST_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-2.5 sm:gap-3 p-3.5 sm:p-4 rounded-2xl bg-white/90 border border-[#E6DFCE] shadow-[0_6px_18px_rgba(11,54,42,0.04)]"
                >
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/45 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p
                      data-cms={`pricing.pillar${idx}.title`}
                      className="text-xs sm:text-sm font-bold font-serif text-[#0B362A] leading-tight"
                    >
                      {cmsText(s, `pricing.pillar${idx}.title`, item.title)}
                    </p>
                    <p
                      data-cms={`pricing.pillar${idx}.sub`}
                      className="text-[11px] sm:text-xs text-[#4A5E57] mt-0.5 leading-snug"
                    >
                      {cmsText(s, `pricing.pillar${idx}.sub`, item.sub)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PricingPlans dict={dict.pricing} hideHeader cmsSections={s} />

      {/* Emerald Family Savings & Free Trial Banner */}
      <section className="py-12 sm:py-16 bg-[#FCFBF8] border-b border-[#E6DFCE]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-8 lg:px-10">
          <div className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] border border-[#C69E4B]/65 p-6 sm:p-10 text-white shadow-[0_22px_52px_rgba(11,54,42,0.22)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[7px] rounded-[21px] border border-[#C69E4B]/24"
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <p
                  data-cms="pricing.bannerEyebrow"
                  className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#E7C675]"
                >
                  {cmsText(s, "pricing.bannerEyebrow", "Try Before Paying Anything")}
                </p>
                <h2
                  data-cms="pricing.bannerTitle"
                  className="text-2xl sm:text-3xl font-serif font-bold text-white leading-tight"
                >
                  {cmsText(
                    s,
                    "pricing.bannerTitle",
                    "Start Your 3-Day Free 1-on-1 Evaluation Trial",
                  )}
                </h2>
                <p
                  data-cms="pricing.bannerDesc"
                  className="text-sm sm:text-base text-[#D9E5DF] leading-relaxed"
                >
                  {cmsText(
                    s,
                    "pricing.bannerDesc",
                    "Meet your certified teacher live, test class timings, and ask about multi-sibling or Quran + Urdu/Arabic combo savings with zero registration fees.",
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <Link
                  href={cmsHref(s, "pricing.bannerCtaHref", "/free-trial")}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] text-sm font-bold shadow-[0_10px_24px_rgba(198,158,75,0.3)] transition-all active:scale-95 touch-manipulation"
                >
                  <span data-cms="pricing.bannerCtaLabel" data-cms-href="pricing.bannerCtaHref">
                    {cmsText(s, "pricing.bannerCtaLabel", "Book 3-Day Free Trial")}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="https://wa.me/923222597066?text=Assalamu%20Alaikum%20Al%20Kahaf%20Academy!%20I%20would%20like%20to%20ask%20about%20tuition%20plans%20and%20sibling%20discounts."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-bold shadow-[0_8px_20px_rgba(37,211,102,0.3)] transition-all active:scale-95 touch-manipulation"
                >
                  <FaWhatsapp className="w-4 h-4 shrink-0" />
                  <span data-cms="pricing.waLabel">
                    {cmsText(s, "pricing.waLabel", "Ask on WhatsApp")}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FAQSection dict={dict.faq} cmsSections={s} />
      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
