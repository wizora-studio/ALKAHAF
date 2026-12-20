import Link from "@/components/ui/intent-link";
import Image from "@/components/ui/server-image";
import { ArrowRight, LucideIcon } from "lucide-react";

interface PagesHeroProps {
  title: string;
  highlight?: string;
  description: string;
  badge?: {
    text: string;
    icon: LucideIcon;
  };
  imageSrc?: string;
  imageAlt?: string;
  primaryAction?: {
    text: string;
    href: string;
  };
  secondaryAction?: {
    text: string;
    href: string;
  };
  video?: React.ReactNode;
}

const PagesHero = ({
  title,
  highlight,
  description,
  badge,
  imageSrc = "/images/online-learning.png",
  imageAlt = "Al Kahaf Academy online Quran learning",
  primaryAction,
  secondaryAction,
  video,
}: PagesHeroProps) => {
  return (
    <section className="relative py-16 md:py-22 bg-gradient-to-br from-[#FCFBF8] via-[#F9F6EE] to-[#F3ECD9]/55 border-b border-[#E6DFCE] overflow-hidden">
      {/* Subtle Gold Dot Backdrop & Emerald Ambient Glow */}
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
        className="pointer-events-none absolute -top-28 right-0 w-[440px] h-[440px] rounded-full bg-[#0B362A]/[0.06] blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 w-[380px] h-[380px] rounded-full bg-[#C69E4B]/[0.12] blur-[100px]"
      />

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10 relative z-10 grid md:grid-cols-12 gap-10 md:gap-12 items-center">
        <div className="md:col-span-6 lg:col-span-6 text-[#0B362A] space-y-5">
          {badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B362A] border border-[#C69E4B]/55 text-[#E7C675] text-xs sm:text-sm font-bold tracking-wide shadow-[0_6px_18px_rgba(11,54,42,0.16)]">
              <badge.icon className="w-4 h-4 shrink-0" />
              <span data-cms="hero_badge">{badge.text}</span>
            </div>
          )}

          <h1
            data-cms="h1"
            className="text-4xl md:text-5xl lg:text-[54px] font-serif font-bold leading-[1.12] tracking-tight text-[#0B362A]"
          >
            {title}{" "}
            {highlight && (
              <span className="text-[#C69E4B] italic">{highlight}</span>
            )}
          </h1>

          {/* Gold Diamond Accent */}
          <div className="flex items-center gap-2.5 pt-0.5">
            <span className="w-10 h-[2px] bg-[#C69E4B] rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-[#C69E4B]/60 to-transparent rounded-full" />
          </div>

          <p
            data-cms="subtitle"
            className="text-base sm:text-lg text-[#354B43] leading-relaxed max-w-xl font-sans"
          >
            {description}
          </p>

          {(primaryAction || secondaryAction) && (
            <div className="flex flex-wrap gap-3.5 pt-2">
              {primaryAction && (
                <Link
                  href={primaryAction.href}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 md:px-8 md:py-4 bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] hover:from-[#135442] hover:to-[#0B362A] text-white border border-[#C69E4B]/55 font-bold rounded-full transition-all shadow-[0_12px_28px_rgba(11,54,42,0.22)] hover:-translate-y-0.5 active:scale-95 text-sm md:text-base"
                >
                  <span data-cms="primary_cta_label" data-cms-href="primary_cta_href">
                    {primaryAction.text}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#E7C675] transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
              {secondaryAction && (
                <Link
                  href={secondaryAction.href}
                  className="inline-flex items-center px-7 py-3.5 md:px-8 md:py-4 bg-white border border-[#C69E4B]/50 text-[#0B362A] font-bold rounded-full hover:bg-[#0B362A] hover:text-white hover:border-[#0B362A] transition-all shadow-sm active:scale-95 text-sm md:text-base"
                >
                  <span data-cms="secondary_cta_label" data-cms-href="secondary_cta_href">
                    {secondaryAction.text}
                  </span>
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Right Clean Framed Media */}
        <div className="md:col-span-6 lg:col-span-6 relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-br from-[#C69E4B]/22 via-[#E7C675]/8 to-[#0B362A]/14 blur-2xl"
          />
          <div className="relative rounded-[28px] bg-white/85 p-2 border border-[#C69E4B]/45 shadow-[0_24px_60px_rgba(11,54,42,0.16)]">
            <div className="aspect-video rounded-[20px] overflow-hidden relative group bg-[#EFE9D8]">
              {video ? (
                <div className="w-full h-full">{video}</div>
              ) : (
                <>
                  <Image
                    src={imageSrc}
                    alt={imageAlt}
                    data-cms="hero_image_url"
                    data-cms-kind="image"
                    data-cms-alt="hero_image_alt"
                    unoptimized={
                      imageSrc.startsWith("/api/") || imageSrc.startsWith("http")
                    }
                    fill
                    priority
                    quality={85}
                    sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1359px) calc(50vw - 68px), 598px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062119]/22 via-transparent to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[8px] rounded-[14px] border border-[#E7C675]/45"
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PagesHero;
