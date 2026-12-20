"use client";
import React from "react";
import Image from "@/components/ui/cms-image";
import {
  CheckCircle2,
  Heart,
  Shield,
  GraduationCap,
  Globe,
} from "lucide-react";
import { cmsImage, cmsText, isDynamicImageSrc } from "@/lib/cms-sections";

export default function WhyUs({
  dict,
  cmsSections,
}: {
  dict: any;
  cmsSections?: Record<string, string> | null;
}) {
  const icons = [
    <GraduationCap key="grad" className="w-5 h-5" strokeWidth={1.8} />,
    <CheckCircle2 key="check" className="w-5 h-5" strokeWidth={1.8} />,
    <Heart key="heart" className="w-5 h-5" strokeWidth={1.8} />,
    <Shield key="shield" className="w-5 h-5" strokeWidth={1.8} />,
    <Globe key="globe" className="w-5 h-5" strokeWidth={1.8} />,
  ];

  const reasons = (dict?.reasons || []).map((reason: any, idx: number) => ({
    ...reason,
    title: cmsText(cmsSections, `whyUs.reason${idx}.title`, reason.title),
    description: cmsText(
      cmsSections,
      `whyUs.reason${idx}.desc`,
      reason.description,
    ),
    icon: icons[idx % icons.length],
  }));

  const eyebrow = cmsText(cmsSections, "whyUs.eyebrow", "The Al Kahaf Difference");
  const imgUrl = cmsImage(cmsSections, "whyUs.imageUrl", "/images/why-us-quran-emerald.png");
  const imgAlt = cmsText(
    cmsSections,
    "whyUs.imageUrlAlt",
    "Holy Quran on Rehal in an Emerald & Gold Islamic Sanctuary - Al Kahaf Academy",
  );
  const badgeLabel = cmsText(cmsSections, "whyUs.badgeLabel", "Certified Scholars");
  const badgeSub = cmsText(cmsSections, "whyUs.badgeSub", "1-on-1 Live Quran & Tarbiyah");

  return (
    <section className="py-20 sm:py-28 relative overflow-hidden bg-[#F9F6EE] border-b border-[#E6DFCE]">
      {/* Subtle Gold Dot Matrix & Soft Emerald Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.045] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#C69E4B 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-96 h-96 bg-[#0B362A]/[0.06] rounded-full blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#C69E4B]/[0.12] rounded-full blur-[110px] pointer-events-none"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Copy & Reason Cards */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-white text-[#0B362A] text-[11px] font-bold border border-[#C69E4B]/50 tracking-[0.16em] uppercase shadow-2xs mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C69E4B]" />
                <span data-cms="whyUs.eyebrow">{eyebrow}</span>
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-[44px] font-serif font-bold text-[#0B362A] leading-[1.14] tracking-tight">
                <span data-cms="whyUs.title">{dict?.title}</span>{" "}
                <span data-cms="whyUs.highlight" className="text-[#C69E4B] italic">{dict?.highlight}</span>
              </h2>

              <div className="flex items-center gap-2.5 my-4">
                <span className="w-10 h-[2px] bg-[#C69E4B] rounded-full" />
                <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
                <span className="w-10 h-[1.5px] bg-gradient-to-r from-[#C69E4B]/60 to-transparent rounded-full" />
              </div>

              <p
                data-cms="whyUs.description"
                className="text-[#354B43] text-base sm:text-lg leading-relaxed font-sans max-w-2xl"
              >
                {dict?.description}
              </p>
            </div>

            <div className="grid sm:grid-cols-1 gap-3.5 pt-2">
              {reasons.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="group flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white/95 border border-[#E6DFCE] hover:border-[#C69E4B]/70 shadow-[0_6px_22px_rgba(11,54,42,0.04)] hover:shadow-[0_12px_30px_rgba(11,54,42,0.09)] transition-all duration-300"
                >
                  <div className="shrink-0 w-11 h-11 rounded-xl bg-[#0B362A] border border-[#C69E4B]/45 flex items-center justify-center text-[#E7C675] group-hover:bg-gradient-to-br group-hover:from-[#E7C675] group-hover:to-[#C69E4B] group-hover:text-[#07241B] transition-all duration-300 shadow-xs">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h3
                      data-cms={`whyUs.reason${idx}.title`}
                      className="text-base sm:text-lg font-bold text-[#0B362A] font-serif group-hover:text-[#9F7A38] transition-colors leading-snug"
                    >
                      {item.title}
                    </h3>
                    <p
                      data-cms={`whyUs.reason${idx}.desc`}
                      className="text-sm text-[#4A5E57] mt-1 leading-relaxed"
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Sanctuary Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/3] lg:aspect-[4/4.3] rounded-[24px] overflow-hidden border border-[#C69E4B]/70 shadow-[0_18px_42px_rgba(11,54,42,0.16)] bg-[#062119]">
              <Image
                src={imgUrl}
                alt={imgAlt}
                data-cms="whyUs.imageUrl"
                data-cms-kind="image"
                data-cms-alt="whyUs.imageUrlAlt"
                unoptimized={isDynamicImageSrc(imgUrl)}
                fill
                quality={75}
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-500 hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#062119]/75 via-transparent to-transparent pointer-events-none"
              />
              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between gap-2 rounded-2xl bg-[#07241B]/85 backdrop-blur-md border border-[#C69E4B]/45 px-4 py-3 text-white">
                <div>
                  <p
                    data-cms="whyUs.badgeLabel"
                    className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E7C675]"
                  >
                    {badgeLabel}
                  </p>
                  <p
                    data-cms="whyUs.badgeSub"
                    className="text-xs sm:text-sm font-serif font-semibold text-white"
                  >
                    {badgeSub}
                  </p>
                </div>
                <span className="w-2.5 h-2.5 rounded-full bg-[#25D366] ring-4 ring-[#25D366]/25 shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
