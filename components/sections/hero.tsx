"use client";

import React from "react";
import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/cms-image";
import { Users, Clock, Star } from "lucide-react";
import { cmsText } from "@/lib/cms-sections";

interface HeroSectionProps {
  dict?: any;
  lang?: string;
  cmsPage?: {
    h1?: string;
    subtitle?: string;
    hero_badge?: string;
    primary_cta_label?: string;
    primary_cta_href?: string;
    secondary_cta_label?: string;
    secondary_cta_href?: string;
    hero_image_url?: string;
    hero_image_alt?: string;
    sections?: Record<string, string>;
  } | null;
}

const AUDIENCE_LINKS = [
  { label: "Kids", href: "/quran-classes-for-kids" },
  { label: "Sisters", href: "/quran-classes-for-sisters" },
  { label: "Adults", href: "/quran-classes-for-adults" },
];

const HeroSection: React.FC<HeroSectionProps> = ({ cmsPage }) => {
  const badgeText = cmsPage?.hero_badge || "Al Kahaf Academy, Online Quran Academy";
  const defaultH1 = "Online Quran Classes for Kids & Adults";
  const h1Text = cmsPage?.h1 || defaultH1;
  const isDefaultSplitH1 = h1Text.trim() === defaultH1;
  const primaryLabel = cmsPage?.primary_cta_label || "Start Free 3-Day Trial →";
  const primaryHref = cmsPage?.primary_cta_href || "/free-trial";
  const secondaryLabel = cmsPage?.secondary_cta_label || "Explore Courses";
  const secondaryHref = cmsPage?.secondary_cta_href || "/courses";
  const heroImageUrl =
    cmsPage?.hero_image_url || "/images/hero-quran-sanctuary-v2.png";
  const heroImageAlt =
    cmsPage?.hero_image_alt ||
    "Open Holy Quran on wooden rehal beside a laptop displaying an Arabic Tajweed lesson under a glowing brass lantern";
  const s = cmsPage?.sections;
  const trustText = cmsText(s, "hero.trustBadge", "Rated 4.9/5 by Families");
  const isDefaultTrust = trustText.trim() === "Rated 4.9/5 by Families";
  const cardTitle = cmsText(s, "hero.cardTitle", "Certified Male & Female Teachers");
  const cardSub = cmsText(s, "hero.cardSub", "Noorani Qaida · Tajweed · Hifz");
  const cardAddon = cmsText(s, "hero.cardAddon", "Optional Arabic & Urdu Add-on");
  const pill1 = cmsText(s, "hero.pill1", "1-on-1 Live Classes");
  const pill2 = cmsText(s, "hero.pill2", "24/7 Flexible Timings");
  return (
    <section className="relative w-full bg-[#F9F6EE] text-[#0B362A] border-b border-[#E6DFCE] overflow-hidden">
      {/* Subtle Islamic Geometric Pattern Watermark in Top-Left Corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute top-0 left-0 w-[230px] h-[230px] md:w-[390px] md:h-[390px] opacity-[0.14]"
        style={{
          maskImage:
            "radial-gradient(circle at 0% 0%, black 0%, rgba(0,0,0,0.45) 45%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(circle at 0% 0%, black 0%, rgba(0,0,0,0.45) 45%, transparent 75%)",
        }}
      >
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full text-[#C69E4B]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="islamic-girih-tl"
              width="60"
              height="60"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M30 0 L38 22 L60 30 L38 38 L30 60 L22 38 L0 30 L22 22 Z"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <polygon
                points="30,9 45,15 51,30 45,45 30,51 15,45 9,30 15,15"
                stroke="currentColor"
                strokeWidth="0.7"
              />
              <circle
                cx="30"
                cy="30"
                r="6"
                stroke="currentColor"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="240" height="240" fill="url(#islamic-girih-tl)" />
        </svg>
      </div>

      {/* SVG ClipPath for Moorish Pointed Scalloped Arch */}
      <svg
        width="0"
        height="0"
        className="absolute pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <clipPath
            id="hero-moorish-arch-clip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0.5 0.052 C 0.5625 0.11 0.6525 0.136 0.7175 0.192 C 0.785 0.184 0.855 0.224 0.855 0.284 C 0.895 0.316 0.90 0.368 0.90 0.416 L 0.90 0.952 L 0.10 0.952 L 0.10 0.416 C 0.10 0.368 0.105 0.316 0.145 0.284 C 0.145 0.224 0.215 0.184 0.2825 0.192 C 0.3475 0.136 0.4375 0.11 0.5 0.052 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto max-w-[1360px] w-full px-4 sm:px-6 md:px-8 lg:px-10 pt-5 pb-9 md:py-10 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-[52fr_48fr] items-center gap-7 md:gap-8 lg:gap-12">
          {/* Copy Column (Centered on Mobile, Left-Aligned on Desktop) */}
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            {/* Bismillah Above Brand Eyebrow (Stacked, Adab & Visual Hierarchy) */}
            <div className="inline-flex flex-col items-center max-w-full mb-4 md:mb-5 lg:mb-6">
              <div className="relative w-[175px] sm:w-[210px] md:w-[190px] lg:w-[230px] xl:w-[260px] h-9 sm:h-10 md:h-9 lg:h-11 xl:h-12 shrink-0 mb-2 sm:mb-2.5 lg:mb-3">
                <Image
                  src="/images/bismillah-compact.png"
                  alt="Bismillah ir-Rahman ir-Rahim"
                  fill
                  loading="eager"
                  quality={85}
                  sizes="(max-width: 640px) 175px, (max-width: 1024px) 210px, 260px"
                  className="object-contain object-center"
                />
              </div>
              <p
                data-cms="hero_badge"
                className="text-[10.5px] min-[390px]:text-[11px] sm:text-xs md:text-[10px] lg:text-[12px] xl:text-[13.5px] font-bold tracking-[0.11em] min-[390px]:tracking-[0.13em] sm:tracking-[0.20em] md:tracking-[0.12em] lg:tracking-[0.18em] xl:tracking-[0.22em] uppercase text-[#9F7A38] leading-snug text-center md:text-left"
              >
                {badgeText}
              </p>
            </div>

            {/* Editorial Serif Headline */}
            <h1
              data-cms="h1"
              className="font-serif font-bold text-[#0B362A] text-[31px] min-[390px]:text-[34px] md:text-[34px] lg:text-[48px] xl:text-[58px] leading-[1.06] tracking-tight mb-3.5 md:mb-4 lg:mb-5"
            >
              {isDefaultSplitH1 ? (
                <>
                  <span className="whitespace-nowrap">Online Quran Classes</span>{" "}
                  <span className="block italic font-semibold text-[#C69E4B] mt-0.5">
                    for Kids &amp; Adults
                  </span>
                </>
              ) : (
                h1Text
              )}
            </h1>

            {/* Subtitle (strictly no em-dashes) */}
            <p
              data-cms="subtitle"
              className="font-sans text-[#354B43] text-[13.5px] sm:text-sm lg:text-[17px] leading-[1.55] md:leading-[1.6] max-w-[330px] sm:max-w-[440px] md:max-w-[540px] mb-5 md:mb-7 lg:mb-8"
            >
              {cmsPage?.subtitle &&
              cmsPage.subtitle !==
                "Live 1-on-1 Noorani Qaida, Tajweed, and Hifz with certified male and female teachers for families across the USA, UK, Canada, and Australia." ? (
                cmsPage.subtitle
              ) : (
                <>
                  Live 1-on-1 Noorani Qaida, Tajweed, and Hifz with certified male
                  and female teachers
                  <span className="md:hidden">.</span>
                  <span className="hidden md:inline">
                    {" "}
                    for families across the USA, UK, Canada, and Australia.
                  </span>
                </>
              )}
            </p>

            {/* CTA Buttons (Stacked Full-Width on Mobile, Side-by-Side on Desktop) */}
            <div className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-2.5 md:gap-3.5 w-full max-w-[330px] md:max-w-none md:w-auto mb-3.5 md:mb-4">
              <Link
                href={primaryHref}
                data-cms="primary_cta_label"
                data-cms-href="primary_cta_href"
                className="inline-flex items-center justify-center w-full md:w-auto h-11 lg:h-12 px-6 lg:px-7 rounded-full bg-[#0B362A] hover:bg-[#08291F] text-white font-semibold text-sm lg:text-[15px] whitespace-nowrap shadow-[0_8px_20px_rgba(11,54,42,0.22)] hover:-translate-y-0.5 active:scale-[0.98] transition-all"
              >
                {primaryLabel}
              </Link>
              <Link
                href={secondaryHref}
                data-cms="secondary_cta_label"
                data-cms-href="secondary_cta_href"
                className="inline-flex items-center justify-center w-full md:w-auto h-11 lg:h-12 px-6 lg:px-7 rounded-full bg-[#F9F6EE] hover:bg-[#EFE9D8] text-[#0B362A] border border-[#0B362A]/35 font-semibold text-sm lg:text-[15px] whitespace-nowrap hover:-translate-y-0.5 active:scale-[0.98] transition-all"
              >
                {secondaryLabel}
              </Link>
            </div>

            {/* Family Rating Trust Line */}
            <div className="inline-flex items-center justify-center md:justify-start gap-2 mb-3.5 md:mb-4">
              <div
                className="inline-flex items-center gap-0.5 text-[#C69E4B]"
                aria-hidden="true"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-[#C69E4B] text-[#C69E4B]"
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <span
                data-cms="hero.trustBadge"
                className="text-xs lg:text-[13.5px] font-semibold text-[#0B362A]"
              >
                {isDefaultTrust ? (
                  <>
                    Rated <span className="text-[#9F7A38]">4.9/5</span> by Families
                  </>
                ) : (
                  trustText
                )}
              </span>
            </div>

            {/* Audience Quick Links */}
            <p className="text-xs lg:text-sm font-sans text-[#41574F]">
              <span className="md:hidden">Programs for: </span>
              <span className="hidden md:inline">Dedicated programs for </span>
              {AUDIENCE_LINKS.map((item, idx) => (
                <React.Fragment key={item.href}>
                  {idx > 0 && " · "}
                  <Link
                    href={item.href}
                    className="font-semibold text-[#0B362A] underline decoration-[#C69E4B]/70 underline-offset-4 hover:text-[#C69E4B] transition-colors"
                  >
                    {item.label}
                  </Link>
                </React.Fragment>
              ))}
            </p>

            {/* Divider + 2-Item Bottom Trust Bar */}
            <div className="w-full max-w-[330px] md:max-w-[540px] border-t border-[#E4DCC8] mt-4 md:mt-7 lg:mt-8 pt-4 md:pt-5 flex flex-wrap items-center justify-center md:justify-start gap-x-6 md:gap-x-8 gap-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs lg:text-[13.5px] font-medium text-[#2A3F38]">
                <Users
                  className="w-4 h-4 text-[#C69E4B] shrink-0"
                  strokeWidth={1.65}
                />
                <span className="md:hidden">1-on-1 Live</span>
                <span data-cms="hero.pill1" className="hidden md:inline">{pill1}</span>
              </div>
              <div className="inline-flex items-center gap-2 text-xs lg:text-[13.5px] font-medium text-[#2A3F38]">
                <Clock
                  className="w-4 h-4 text-[#C69E4B] shrink-0"
                  strokeWidth={1.65}
                />
                <span className="md:hidden">24/7 Slots</span>
                <span data-cms="hero.pill2" className="hidden md:inline">{pill2}</span>
              </div>
            </div>
          </div>

          {/* Arch Visual Column (Below Copy on Mobile, Right Column on Desktop) */}
          <div className="relative flex justify-center md:justify-end">
            <div className="relative w-full max-w-[350px] sm:max-w-[385px] md:max-w-[360px] lg:max-w-[460px] xl:max-w-[505px] aspect-[4/4.6]">
              {/* Clipped Hero Image directly on cream background */}
              <div
                className="relative w-full h-full overflow-hidden"
                style={{
                  clipPath: "url(#hero-moorish-arch-clip)",
                  WebkitClipPath: "url(#hero-moorish-arch-clip)",
                }}
              >
                <Image
                  src={heroImageUrl}
                  alt={heroImageAlt}
                  data-cms="hero_image_url"
                  data-cms-kind="image"
                  data-cms-alt="hero_image_alt"
                  unoptimized={
                    heroImageUrl.startsWith("/api/") ||
                    heroImageUrl.startsWith("http")
                  }
                  fill
                  priority
                  fetchPriority="high"
                  quality={75}
                  sizes="(min-width: 1280px) 505px, (min-width: 1024px) 460px, (min-width: 640px) 385px, 350px"
                  className="object-cover object-[center_58%]"
                />
              </div>

              {/* Double Brushed-Gold Moorish Arch Border Overlay */}
              <svg
                viewBox="0 0 400 500"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full"
              >
                <path
                  d="M 200 10 C 228 42 268 56 296 86 C 326 82 356 104 356 138 C 374 156 376 184 376 208 L 376 490 L 24 490 L 24 208 C 24 184 26 156 44 138 C 44 104 74 82 104 86 C 132 56 172 42 200 10 Z"
                  fill="none"
                  stroke="#C69E4B"
                  strokeWidth="2.2"
                  strokeLinejoin="miter"
                />
                <path
                  d="M 200 26 C 225 55 261 68 287 96 C 314 92 342 112 342 142 C 358 158 360 184 360 208 L 360 476 L 40 476 L 40 208 C 40 184 42 158 58 142 C 58 112 86 92 113 96 C 139 68 175 55 200 26 Z"
                  fill="none"
                  stroke="#C69E4B"
                  strokeWidth="1.65"
                  strokeLinejoin="miter"
                />
              </svg>

              {/* Transparent Frosted Emerald Card with Inner Gold Hairline Frame */}
              <div className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[74%] max-w-[240px] text-center md:left-auto md:translate-x-0 md:-left-3 lg:-left-10 md:bottom-[5%] lg:bottom-[7%] md:w-auto md:max-w-[216px] lg:max-w-[244px] md:text-left z-20 rounded-2xl bg-[#0B362A]/68 backdrop-blur-md border border-[#C69E4B]/70 px-3.5 py-2.5 md:px-4 md:py-3 lg:px-5 lg:py-4 shadow-[0_18px_40px_rgba(11,54,42,0.24)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] rounded-xl border border-[#C69E4B]/45"
                />
                <div className="relative z-10">
                  <p
                    data-cms="hero.cardTitle"
                    className="font-sans font-semibold text-white text-[12.5px] md:text-[13px] lg:text-[15px] leading-snug drop-shadow-xs"
                  >
                    {cardTitle}
                  </p>
                  <p
                    data-cms="hero.cardSub"
                    className="font-sans text-[10px] md:text-[10.5px] lg:text-[11px] text-[#EEF4F1] mt-1 md:mt-1.5 lg:mt-2"
                  >
                    {cardSub}
                  </p>
                  <p
                    data-cms="hero.cardAddon"
                    className="font-sans text-[10px] md:text-[10.5px] lg:text-[11px] font-medium text-[#F0CE7A] mt-0.5"
                  >
                    {cardAddon}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
