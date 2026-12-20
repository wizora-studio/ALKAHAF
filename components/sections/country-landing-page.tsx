import React from "react";
import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/server-image";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ContactForm from "@/components/sections/contact-form";
import Newsletter from "@/components/sections/newsletter";
import {
  Breadcrumbs,
  CourseJsonLd,
  FAQPageJsonLd,
} from "@/components/seo/JsonLd";
import { getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsText } from "@/lib/cms-sections";
import {
  COUNTRY_THEMES,
  CountryFlagSvg,
  CountryLandmarkSvg,
  type CountryKey,
} from "@/components/ui/country-visuals";
import { LocalizedCourseStartingPrice } from "@/components/ui/LocalizedPriceText";
import {
  BookOpen,
  Check,
  Clock,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Languages,
} from "lucide-react";

export interface CountryTimingSlot {
  title: string;
  timing: string;
  desc: string;
}

export interface CountryFAQ {
  question: string;
  answer: string;
}

export interface CountryLinkCard {
  countryKey: CountryKey;
  name: string;
  href: string;
  desc: string;
}

export interface CountryLandingPageProps {
  countryKey: CountryKey;
  dict: any;
  breadcrumbName: string;
  path: string;
  jsonLd: {
    name: string;
    description: string;
    price?: string;
    priceCurrency?: string;
  };
  pricingSection?: React.ReactNode;
  extraSections?: React.ReactNode;
  hero: {
    title: string;
    description: string;
    badgeText: string;
    imageSrc: string;
    imageAlt: string;
    primaryAction: { text: string; href: string };
    secondaryAction: { text: string; href: string };
  };
  overview: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    benefitsHeading: string;
    benefits: string[];
  };
  timingsCard: {
    eyebrow: string;
    priceText: string;
    priceNote: string;
    slots: CountryTimingSlot[];
    ctaText: string;
    ctaHref: string;
  };
  countryPagesSection?: {
    eyebrow: string;
    title: string;
    description: string;
    items: CountryLinkCard[];
  };
  programsSection: {
    eyebrow: string;
    title: string;
    description: string;
    courses: any[];
  };
  faqsSection: {
    badgeText: string;
    title: string;
    faqs: CountryFAQ[];
  };
}

function getCourseIcon(slug: string) {
  switch (slug) {
    case "noorani-qaida":
      return <BookOpen className="w-5 h-5" />;
    case "tajweed":
      return <Sparkles className="w-5 h-5" />;
    case "hifz":
      return <GraduationCap className="w-5 h-5" />;
    default:
      return <Languages className="w-5 h-5" />;
  }
}

export default async function CountryLandingPage({
  countryKey,
  dict,
  breadcrumbName,
  path,
  jsonLd,
  hero: rawHero,
  overview,
  timingsCard,
  pricingSection,
  extraSections,
  countryPagesSection,
  programsSection,
  faqsSection,
}: CountryLandingPageProps) {
  const cmsPage = await getPublicCmsPage(path.replace(/^\/+/, ""));
  const cs = cmsPage?.sections;
  const hero = {
    ...rawHero,
    title: cmsPage?.h1 || rawHero.title,
    description: cmsPage?.subtitle || rawHero.description,
    badgeText: cmsPage?.hero_badge || rawHero.badgeText,
    imageSrc: cmsPage?.hero_image_url || rawHero.imageSrc,
    imageAlt: cmsPage?.hero_image_alt || rawHero.imageAlt,
    primaryAction: {
      text: cmsPage?.primary_cta_label || rawHero.primaryAction.text,
      href: cmsPage?.primary_cta_href || rawHero.primaryAction.href,
    },
    secondaryAction: {
      text: cmsPage?.secondary_cta_label || rawHero.secondaryAction.text,
      href: cmsPage?.secondary_cta_href || rawHero.secondaryAction.href,
    },
  };
  const resolvedFaqs = faqsSection.faqs.map((faq, idx) => ({
    question: cmsText(cs, `country.faqs.q${idx}`, faq.question),
    answer: cmsText(cs, `country.faqs.a${idx}`, faq.answer),
  }));
  const theme = COUNTRY_THEMES[countryKey];

  const programsBg = countryPagesSection ? "bg-white" : "bg-[#FAF7F2]";
  const programsCardBg = countryPagesSection ? "bg-[#FAF7F2]/70" : "bg-white";
  const safeguardingBg = countryPagesSection ? "bg-[#FAF7F2]" : "bg-white";
  const safeguardingCardBg = countryPagesSection ? "bg-white" : "bg-[#FAF7F2]";
  const faqsBg = countryPagesSection ? "bg-white" : "bg-[#FAF7F2]";
  const faqsCardBg = countryPagesSection ? "bg-[#FAF7F2]/80" : "bg-white";

  return (
    <main className="bg-[#FCFBF8] text-[#2D1C13] overflow-hidden min-h-screen">
      <CourseJsonLd
        course={{
          name: jsonLd.name,
          description: jsonLd.description,
          url: path,
          price: jsonLd.price || "25",
          priceCurrency: jsonLd.priceCurrency || "USD",
        }}
      />
      <FAQPageJsonLd faqs={resolvedFaqs} />
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: breadcrumbName, href: path }]} />

      {/* Country-Tailored Hero Section */}
      <section className="relative py-16 md:py-22 bg-gradient-to-br from-[#FCFBF8] via-[#FAF7F2] to-[#F4EFE4] border-b border-[#EAE3D6] overflow-hidden">
        {/* Soft Golden Ambient Glow */}
        <div
          className="absolute -top-24 right-0 w-[480px] h-[480px] bg-[#C5A059]/8 rounded-full blur-[110px] pointer-events-none"
          aria-hidden="true"
        />

        {/* Country Landmark Silhouette Watermark */}
        <div
          className="hidden md:block absolute bottom-0 right-[28%] lg:right-[30%] w-[380px] lg:w-[480px] h-[165px] lg:h-[205px] text-[#2D1C13]/[0.075] pointer-events-none select-none translate-y-1"
          aria-hidden="true"
        >
          <CountryLandmarkSvg countryKey={countryKey} />
        </div>

        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 md:px-12 relative z-10 grid md:grid-cols-12 gap-10 md:gap-12 items-center">
          {/* Left Content */}
          <div className="md:col-span-7 text-[#2D1C13] space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#C5A059]/40 text-[#9F7A38] text-xs sm:text-sm font-bold shadow-2xs">
              <CountryFlagSvg countryKey={countryKey} className="w-5 h-3.5" />
              <span data-cms="hero_badge">{hero.badgeText}</span>
            </div>

            <h1
              data-cms="h1"
              className="text-4xl md:text-5xl lg:text-[54px] font-serif font-bold leading-[1.12] text-[#2D1C13] tracking-tight"
            >
              {hero.title}
            </h1>

            <p
              data-cms="subtitle"
              className="text-base sm:text-lg text-[#5C4A3E] leading-relaxed max-w-2xl font-medium"
            >
              {hero.description}
            </p>

            {/* Quick Country Identity Metadata Chips (purely factual UI badges) */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/85 border border-[#E5DCCB] text-xs font-semibold text-[#2D1C13]">
                <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>{theme.timezoneTag}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/85 border border-[#E5DCCB] text-xs font-semibold text-[#2D1C13]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                <span>{theme.currencyTag}</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href={hero.primaryAction.href}
                className="inline-flex items-center gap-2 px-7 py-3.5 md:px-8 md:py-4 bg-[#C5A059] text-white font-bold rounded-full hover:bg-[#B38F46] transition-all shadow-[0_6px_18px_rgba(197,160,89,0.35)] hover:-translate-y-0.5 active:scale-95 text-sm md:text-base"
              >
                <span data-cms="primary_cta_label" data-cms-href="primary_cta_href">
                  {hero.primaryAction.text}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={hero.secondaryAction.href}
                className="inline-flex items-center gap-2 px-7 py-3.5 md:px-8 md:py-4 bg-white border border-[#DED4C3] text-[#2D1C13] font-bold rounded-full hover:border-[#C5A059] hover:bg-[#FAF7F2] transition-all shadow-xs active:scale-95 text-sm md:text-base"
              >
                <span data-cms="secondary_cta_label" data-cms-href="secondary_cta_href">
                  {hero.secondaryAction.text}
                </span>
              </Link>
            </div>
          </div>

          {/* Right Country Mosque Visual Showcase */}
          <div className="md:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(45,28,19,0.14)] border-4 border-white relative group bg-[#FAF7F2]">
              <div className="aspect-[16/10] relative">
                <Image
                  src={hero.imageSrc}
                  alt={hero.imageAlt}
                  data-cms="hero_image_url"
                  data-cms-kind="image"
                  data-cms-alt="hero_image_alt"
                  unoptimized={
                    hero.imageSrc.startsWith("/api/") ||
                    hero.imageSrc.startsWith("http")
                  }
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 42vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Country Families Choose Al Kahaf + Sticky Timings Card */}
      <section className="py-16 md:py-22 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 grid lg:grid-cols-3 gap-10 lg:gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5EC] border border-[#C5A059]/30">
                <CountryFlagSvg countryKey={countryKey} className="w-4 h-3" />
                <span
                  data-cms="country.overview.eyebrow"
                  className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]"
                >
                  {cmsText(cs, "country.overview.eyebrow", overview.eyebrow)}
                </span>
              </div>
              <h2
                data-cms="country.overview.title"
                className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13] leading-tight"
              >
                {cmsText(cs, "country.overview.title", overview.title)}
              </h2>
              <div className="w-16 h-[3px] bg-[#C5A059] rounded-full" />

              {overview.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  data-cms={`country.overview.p${pIdx}`}
                  className="text-base sm:text-lg text-[#5C4A3E] leading-relaxed"
                >
                  {cmsText(cs, `country.overview.p${pIdx}`, paragraph)}
                </p>
              ))}
            </div>

            <div className="rounded-3xl bg-[#FAF7F2]/80 border border-[#EAE3D6] p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <CountryFlagSvg countryKey={countryKey} className="w-5 h-3.5" />
                <h3
                  data-cms="country.overview.benefitsHeading"
                  className="text-2xl font-serif font-bold text-[#2D1C13]"
                >
                  {cmsText(cs, "country.overview.benefitsHeading", overview.benefitsHeading)}
                </h3>
              </div>
              <ul className="space-y-3">
                {overview.benefits.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#3D2B20] font-medium"
                  >
                    <span className="w-5 h-5 rounded-full bg-white border border-[#C5A059]/45 flex items-center justify-center text-[#9F7A38] shrink-0 mt-0.5 shadow-2xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span data-cms={`country.overview.benefit${idx}`}>
                      {cmsText(cs, `country.overview.benefit${idx}`, point)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Country Timings Sidebar Card */}
          <aside className="lg:col-span-1">
            <div className="relative overflow-hidden bg-[#FAF7F2] rounded-3xl p-7 sm:p-8 border border-[#E6DAC5] shadow-[0_10px_30px_rgba(45,28,19,0.06)] space-y-6 sticky top-28">
              {/* Top Gold Accent */}
              <div
                className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent"
                aria-hidden="true"
              />

              <div className="pt-1">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8E6B2D]">
                    <CountryFlagSvg countryKey={countryKey} className="w-4.5 h-3" />
                    <span data-cms="country.timings.eyebrow">
                      {cmsText(cs, "country.timings.eyebrow", timingsCard.eyebrow)}
                    </span>
                  </span>
                </div>
                <div className="text-3xl font-serif font-bold text-[#2D1C13]">
                  {timingsCard.priceText}
                </div>
                <p
                  data-cms="country.timings.priceNote"
                  className="text-xs text-[#7A685B] mt-1 font-medium"
                >
                  {cmsText(cs, "country.timings.priceNote", timingsCard.priceNote)}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#E6DAC5] text-sm">
                {timingsCard.slots.map((slot, sIdx) => (
                  <div
                    key={slot.title}
                    className="rounded-2xl bg-white border border-[#EAE3D6] p-3.5 flex items-start gap-3 shadow-2xs"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#FAF5EC] border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059] shrink-0 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <p
                        data-cms={`country.timings.slot${sIdx}.title`}
                        className="font-bold text-[#2D1C13] leading-snug"
                      >
                        {cmsText(cs, `country.timings.slot${sIdx}.title`, slot.title)}
                      </p>
                      <p
                        data-cms={`country.timings.slot${sIdx}.timing`}
                        className="text-[#9F7A38] font-semibold text-xs mt-0.5"
                      >
                        {cmsText(cs, `country.timings.slot${sIdx}.timing`, slot.timing)}
                      </p>
                      <p
                        data-cms={`country.timings.slot${sIdx}.desc`}
                        className="text-[#5C4A3E] text-xs sm:text-[13px] mt-1 leading-relaxed"
                      >
                        {cmsText(cs, `country.timings.slot${sIdx}.desc`, slot.desc)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href={cmsHref(cs, "country.timings.ctaHref", timingsCard.ctaHref)}
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-white bg-[#C5A059] hover:bg-[#B38F46] transition-all shadow-[0_6px_18px_rgba(197,160,89,0.3)] hover:-translate-y-0.5"
              >
                <span data-cms="country.timings.ctaText" data-cms-href="country.timings.ctaHref">
                  {cmsText(cs, "country.timings.ctaText", timingsCard.ctaText)}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Optional Country-Specific Extra Sections */}
      {extraSections}

      {/* Optional Country-Specific Monthly Pricing Section */}
      {pricingSection}

      {/* Optional European Country Hub Cards (Europe Page Only) */}
      {countryPagesSection && (
        <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
          <div className="max-w-7xl mx-auto px-5 sm:px-10">
            <div className="max-w-3xl mb-12 space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
                <CountryFlagSvg countryKey={countryKey} className="w-4 h-3" />
                <span>{countryPagesSection.eyebrow}</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
                {countryPagesSection.title}
              </h2>
              <p className="text-[#5C4A3E] text-base leading-relaxed">
                {countryPagesSection.description}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {countryPagesSection.items.map((country) => {
                const subTheme = COUNTRY_THEMES[country.countryKey];
                return (
                  <Link
                    key={country.href}
                    href={country.href}
                    className="relative overflow-hidden p-7 rounded-3xl bg-white border border-[#EAE3D6] hover:border-[#C5A059] shadow-[0_4px_20px_rgba(45,28,19,0.04)] hover:shadow-[0_14px_32px_rgba(197,160,89,0.14)] hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between space-y-4"
                  >
                    <div
                      className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#C5A059]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />

                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between gap-3">
                        <CountryFlagSvg
                          countryKey={country.countryKey}
                          className="w-8 h-5.5 rounded-sm"
                        />
                        <span className="text-[11px] font-bold text-[#7A685B] bg-[#FAF7F2] px-2.5 py-0.5 rounded-full border border-[#EAE3D6]">
                          {subTheme.timezoneTag}
                        </span>
                      </div>
                      <h3 className="text-xl font-serif font-bold text-[#2D1C13] group-hover:text-[#9F7A38] transition-colors">
                        {country.name}
                      </h3>
                      <p className="text-sm text-[#5C4A3E] leading-relaxed">
                        {country.desc}
                      </p>
                    </div>

                    <span className="inline-flex items-center justify-between pt-3 border-t border-[#F0EAE0] text-sm font-bold text-[#9F7A38]">
                      <span>View {country.name} classes</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Programs Suited to Country Learners */}
      <section className={`py-16 md:py-24 ${programsBg} border-b border-[#EAE3D6]`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-12 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF5EC] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              <CountryFlagSvg countryKey={countryKey} className="w-4 h-3" />
              <span data-cms="country.programs.eyebrow">
                {cmsText(cs, "country.programs.eyebrow", programsSection.eyebrow)}
              </span>
            </span>
            <h2
              data-cms="country.programs.title"
              className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]"
            >
              {cmsText(cs, "country.programs.title", programsSection.title)}
            </h2>
            <p
              data-cms="country.programs.desc"
              className="text-[#5C4A3E] text-base leading-relaxed"
            >
              {cmsText(cs, "country.programs.desc", programsSection.description)}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {programsSection.courses.map((course: any) => (
              <Link
                key={course.slug}
                href={`/courses/${course.slug}`}
                className={`p-7 rounded-3xl ${programsCardBg} border border-[#E8DFCF] hover:border-[#C5A059] shadow-[0_6px_22px_rgba(45,28,19,0.04)] hover:shadow-[0_14px_34px_rgba(197,160,89,0.14)] hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between space-y-5`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-11 h-11 rounded-xl bg-[#FAF5EC] border border-[#C5A059]/30 flex items-center justify-center text-[#9F7A38] group-hover:bg-[#C5A059] group-hover:text-white group-hover:border-[#C5A059] transition-colors">
                      {getCourseIcon(course.slug)}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E5D7BC] text-xs font-bold text-[#9F7A38]">
                      <LocalizedCourseStartingPrice
                        startingPrice={course.durationAndFormat.startingPrice}
                        sarAmount={course.slug === "arabic" ? 140 : undefined}
                        forcedCurrency={countryKey === "saudi" ? "SAR" : undefined}
                      />{" "}
                      • {course.durationAndFormat.frequency}
                    </span>
                  </div>

                  <h3 className="text-xl font-serif font-bold text-[#2D1C13] group-hover:text-[#9F7A38] transition-colors">
                    {course.shortTitle}
                  </h3>
                  <p className="text-sm text-[#5C4A3E] leading-relaxed">
                    {course.heroSubtitle}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EFE8DA] flex items-center justify-between text-sm font-bold text-[#9F7A38]">
                  <span>Explore this course</span>
                  <span className="w-7 h-7 rounded-lg bg-[#FAF5EC] border border-[#C5A059]/25 flex items-center justify-center group-hover:bg-[#C5A059] group-hover:text-white group-hover:border-[#C5A059] transition-colors">
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Safeguarding & Qualified Teachers */}
      <section className={`py-16 ${safeguardingBg} border-b border-[#EAE3D6]`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-10 grid md:grid-cols-2 gap-8">
          <div
            className={`p-8 rounded-3xl ${safeguardingCardBg} border border-[#E8DFCF] shadow-[0_4px_20px_rgba(45,28,19,0.04)] space-y-4`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059] shadow-2xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3
              data-cms="country.safe.title"
              className="text-2xl font-serif font-bold text-[#2D1C13]"
            >
              {cmsText(cs, "country.safe.title", "Safe Learning for Your Children")}
            </h3>
            <p
              data-cms="country.safe.desc"
              className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
            >
              {cmsText(
                cs,
                "country.safe.desc",
                "Every class is a private 1-on-1 session, no group strangers, no public chat. Parents can sit in on any lesson, and monthly progress updates keep you in the loop. Girls learn with certified female teachers whenever the family prefers.",
              )}
            </p>
          </div>
          <div
            className={`p-8 rounded-3xl ${safeguardingCardBg} border border-[#E8DFCF] shadow-[0_4px_20px_rgba(45,28,19,0.04)] flex flex-col justify-between space-y-4`}
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059] shadow-2xs">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3
                data-cms="country.qualified.title"
                className="text-2xl font-serif font-bold text-[#2D1C13]"
              >
                {cmsText(cs, "country.qualified.title", "Qualified Teachers, Real Progress")}
              </h3>
              <p
                data-cms="country.qualified.desc"
                className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
              >
                {cmsText(
                  cs,
                  "country.qualified.desc",
                  "Our male and female tutors are certified scholars (Hafiz & Qari) with years of teaching experience. Lessons follow a structured curriculum (Noorani Qaida, Tajweed, Hifz and Quranic Arabic) with regular assessments so progress is visible, not guessed.",
                )}
              </p>
            </div>
            <div className="pt-2">
              <Link
                href={cmsHref(cs, "country.qualified.ctaHref", "/teachers")}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9F7A38] hover:text-[#2D1C13] hover:underline transition-colors"
              >
                <span data-cms="country.qualified.ctaLabel" data-cms-href="country.qualified.ctaHref">
                  {cmsText(
                    cs,
                    "country.qualified.ctaLabel",
                    "Read about our Teacher Qualifications & Selection Standards →",
                  )}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Country FAQs (visible HTML matching FAQPage schema) */}
      <section className={`py-16 md:py-20 ${faqsBg} border-b border-[#EAE3D6]`}>
        <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-8">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF5EC] border border-[#C5A059]/35 text-xs font-bold text-[#9F7A38] shadow-2xs">
              <CountryFlagSvg countryKey={countryKey} className="w-4 h-3" />
              <BookOpen className="w-3.5 h-3.5" />
              <span data-cms="country.faqs.badge">
                {cmsText(cs, "country.faqs.badge", faqsSection.badgeText)}
              </span>
            </span>
            <h2
              data-cms="country.faqs.title"
              className="text-3xl font-serif font-bold text-[#2D1C13]"
            >
              {cmsText(cs, "country.faqs.title", faqsSection.title)}
            </h2>
          </div>

          <div className="space-y-4">
            {resolvedFaqs.map((faq, idx) => (
              <div
                key={idx}
                className={`${faqsCardBg} rounded-2xl p-6 border border-[#E8DFCF] hover:border-[#C5A059]/60 shadow-2xs transition-colors flex items-start gap-4`}
              >
                <span className="w-8 h-8 rounded-xl bg-[#FAF5EC] border border-[#C5A059]/30 text-[#9F7A38] text-xs font-bold font-serif flex items-center justify-center shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="space-y-2">
                  <h3
                    data-cms={`country.faqs.q${idx}`}
                    className="text-lg font-serif font-bold text-[#2D1C13]"
                  >
                    {faq.question}
                  </h3>
                  <p
                    data-cms={`country.faqs.a${idx}`}
                    className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
                  >
                    {faq.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Learning for kids, sisters or adults? */}
      <section className="py-12 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-4xl mx-auto px-5 sm:px-10 text-center space-y-4">
          <h2
            data-cms="country.audience.title"
            className="text-2xl font-serif font-bold text-[#2D1C13]"
          >
            {cmsText(cs, "country.audience.title", "Learning for Kids, Sisters or Adults?")}
          </h2>
          <p className="inline-block px-6 py-3.5 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] text-sm sm:text-base text-[#5C4A3E] leading-relaxed">
            Every class is live and 1-on-1. Choose the page made for your
            learner:{" "}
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
      </section>

      <ContactForm dict={dict.contact} cmsSections={cs} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
