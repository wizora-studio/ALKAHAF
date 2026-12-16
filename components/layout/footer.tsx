"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Globe, Phone, ArrowRight, Sparkles } from "lucide-react";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { useSiteCms } from "@/components/context/site-cms-context";
import { cmsHref, cmsImage, cmsText, isDynamicImageSrc } from "@/lib/cms-sections";

interface FooterProps {
  lang?: string;
  dict?: any;
}

const COUNTRY_LINKS = [
  { label: "Saudi Arabia", href: "/online-quran-classes-saudi-arabia" },
  { label: "UK", href: "/online-quran-classes-uk" },
  { label: "USA", href: "/online-quran-classes-usa" },
  { label: "Canada", href: "/online-quran-classes-canada" },
  { label: "Australia", href: "/online-quran-classes-australia" },
  { label: "Europe", href: "/online-quran-classes-europe" },
  { label: "Germany", href: "/online-quran-classes-germany" },
  { label: "France", href: "/online-quran-classes-france" },
  { label: "Netherlands", href: "/online-quran-classes-netherlands" },
  { label: "Ireland", href: "/online-quran-classes-ireland" },
  { label: "Spain", href: "/online-quran-classes-spain" },
  { label: "Italy", href: "/online-quran-classes-italy" },
];

const Footer: React.FC<FooterProps> = ({ lang: propLang, dict }) => {
  const pathname = usePathname();
  const lang = propLang || pathname.split("/")[1] || "en";
  void lang;
  const g = useSiteCms();

  const getLocalizedHref = (href: string) => href;

  const footerDict = dict?.footer || {
    mission:
      "Al Kahaf Academy, online Quran and Islamic education for children and adults, official website: www.alkahafacademy.com. Shaping hearts and minds in the light of the Qur'an since 2015.",
    programsTitle: "Our Programs",
    quickLinksTitle: "Quick Links",
    stayConnectedTitle: "Stay Connected",
    copyright: "© Al Kahaf Academy. Licensed & Registered.",
    developedBy: "Developed by",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    available: "100% Online Quran Academy Worldwide",
    social: {
      facebook: "https://www.facebook.com/profile.php?id=61573956185952",
      instagram: "https://www.instagram.com/alkahafacademyy",
    },
  };
  const footerLogoSrc = cmsImage(g, "footer.logoUrl", "/images/alkahaf-logo.webp");
  const footerLogoAlt = cmsText(
    g,
    "footer.logoAlt",
    "Al Kahaf Academy - Nurturing Faith, Inspiring Knowledge",
  );

  return (
    <footer className="relative bg-gradient-to-b from-[#0E3F31] via-[#092F24] to-[#051B14] border-t-2 border-[#C69E4B]/65 pt-16 sm:pt-20 pb-24 sm:pb-28 text-[#EAF1ED] overflow-hidden">
      {/* Subtle Islamic Geometric Pattern Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `radial-gradient(#E7C675 1px, transparent 1px)`,
          backgroundSize: "30px 30px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 w-[520px] h-[520px] rounded-full bg-[#C69E4B]/12 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full bg-[#25D366]/[0.07] blur-[120px]"
      />

      <div className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top Sanctuary Free-Trial Strip */}
        <div className="rounded-3xl bg-white/[0.05] border border-[#C69E4B]/40 backdrop-blur-sm p-6 sm:p-8 mb-14 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-[0_18px_44px_rgba(0,0,0,0.22)]">
          <div className="text-center lg:text-left space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E7C675]">
              <Sparkles className="w-3.5 h-3.5" />
              <span data-cms="global.footer.available">
                {cmsText(
                  g,
                  "footer.available",
                  footerDict.available || "100% Online Quran Academy Worldwide",
                )}
              </span>
            </div>
            <h3
              data-cms="global.footer.bannerTitle"
              className="font-serif text-xl sm:text-2xl font-bold text-white"
            >
              {cmsText(
                g,
                "footer.bannerTitle",
                "Start Learning with a Free 3-Day 1-on-1 Trial Class",
              )}
            </h3>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href={getLocalizedHref(cmsHref(g, "footer.bookHref", "/free-trial"))}
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#E7C675] to-[#C69E4B] hover:from-[#F2D388] hover:to-[#D4AD58] text-[#07241B] text-xs sm:text-sm font-bold shadow-[0_8px_22px_rgba(198,158,75,0.28)] transition-all"
            >
              <span data-cms="global.footer.bookLabel" data-cms-href="global.footer.bookHref">
                {cmsText(g, "footer.bookLabel", "Book Free Trial")}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href={cmsHref(
                g,
                "footer.waHref",
                "https://wa.me/923222597066?text=Assalamu%20Alaikum%20Al%20Kahaf%20Academy!%20I%20would%20like%20to%20inquire%20about%20online%20Quran%20classes.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold shadow-md transition-all"
            >
              <FaWhatsapp className="w-4 h-4" />
              <span data-cms="global.footer.waLabel" data-cms-href="global.footer.waHref">
                {cmsText(g, "footer.waLabel", "WhatsApp 24/7")}
              </span>
            </a>
          </div>
        </div>

        {/* Main 12-Column Emerald Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-[#C69E4B]/22">
          {/* Column 1: Brand, Mission & Stay Connected (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Link
              href={getLocalizedHref("/")}
              className="group relative inline-flex items-center"
            >
              <span
                aria-hidden="true"
                className="absolute -inset-2 rounded-full bg-[#E7C675]/16 blur-xl pointer-events-none"
              />
              <Image
                src={footerLogoSrc}
                alt={footerLogoAlt}
                data-cms="global.footer.logoUrl"
                data-cms-kind="image"
                data-cms-alt="global.footer.logoAlt"
                unoptimized={isDynamicImageSrc(footerLogoSrc)}
                width={1280}
                height={932}
                className="relative h-22 sm:h-24 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            <p
              data-cms="global.footer.mission"
              className="text-[#CDE0D6] max-w-sm font-sans text-sm leading-relaxed"
            >
              {cmsText(g, "footer.mission", footerDict.mission)}
            </p>

            {/* Stay Connected Details */}
            <div className="space-y-3 pt-1 text-sm text-[#D8E7DF]">
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-[#E7C675] shrink-0 mt-1" />
                <span data-cms="global.footer.timezoneNote" className="leading-snug">
                  {cmsText(
                    g,
                    "footer.timezoneNote",
                    "Worldwide Live Online Classes — 24/7 (UK, USA, Canada, Australia & Europe)",
                  )}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#E7C675] shrink-0" />
                <a
                  href={cmsHref(g, "footer.phoneHref", "https://wa.me/923222597066")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E7C675] transition-colors font-semibold text-white"
                >
                  <span data-cms="global.footer.phoneDisplay" data-cms-href="global.footer.phoneHref">
                    {cmsText(g, "footer.phoneDisplay", "+92 322 2597066 (WhatsApp 24/7)")}
                  </span>
                </a>
              </div>
            </div>

            {/* Socials & Official Site Pill */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={
                  footerDict.social?.facebook ||
                  "https://www.facebook.com/profile.php?id=61573956185952"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Al Kahaf Academy Official Facebook Page"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.08] border border-[#C69E4B]/35 text-xs font-bold text-white hover:bg-[#C69E4B] hover:text-[#07241B] hover:border-[#E7C675] transition-all"
              >
                <FaFacebookF className="w-3 h-3" />
                <span>Facebook</span>
              </a>
              <a
                href={
                  footerDict.social?.instagram ||
                  "https://www.instagram.com/alkahafacademyy"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Al Kahaf Academy Official Instagram Profile"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.08] border border-[#C69E4B]/35 text-xs font-bold text-white hover:bg-[#C69E4B] hover:text-[#07241B] hover:border-[#E7C675] transition-all"
              >
                <FaInstagram className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
              <span className="inline-flex items-center px-3 py-2 rounded-full bg-[#C69E4B]/14 border border-[#C69E4B]/40 text-[#E7C675] text-[11px] font-semibold">
                www.alkahafacademy.com
              </span>
            </div>
          </div>

          {/* Column 2: Programs & Who We Teach (3 cols) */}
          <div className="lg:col-span-3 space-y-8">
            <div className="space-y-4">
              <h4 className="text-base font-bold text-white font-serif tracking-wide flex items-center gap-2">
                <span className="w-5 h-[2px] bg-[#E7C675] rounded-full" />
                <span data-cms="global.footer.programsTitle">
                  {cmsText(g, "footer.programsTitle", footerDict.programsTitle)}
                </span>
              </h4>
              <ul className="space-y-2.5 text-[#C8D9D0] font-sans text-sm">
                <li>
                  <Link
                    href={getLocalizedHref("/courses/noorani-qaida")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Noorani Qaida &amp; Nazra Online</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={getLocalizedHref("/courses/tajweed")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Online Quran with Tajweed</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={getLocalizedHref("/courses/hifz")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Online Hifz Quran Program</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={getLocalizedHref("/online-hifz-classes")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Online Hifz Classes, Memorization</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={getLocalizedHref("/courses/arabic")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Quranic Arabic Language</span>
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-base font-bold text-white font-serif tracking-wide flex items-center gap-2">
                <span className="w-5 h-[2px] bg-[#E7C675] rounded-full" />
                <span data-cms="global.footer.whoTitle">
                  {cmsText(g, "footer.whoTitle", "Who We Teach")}
                </span>
              </h4>
              <ul className="space-y-2.5 text-[#C8D9D0] font-sans text-sm">
                <li>
                  <Link
                    href={getLocalizedHref("/quran-classes-for-kids")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Quran Classes for Kids</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={getLocalizedHref("/quran-classes-for-sisters")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Quran Classes for Sisters</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={getLocalizedHref("/quran-classes-for-adults")}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/80 shrink-0" />
                    <span>Quran Classes for Adults</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Classes in Your Country (3 cols — Clean 2-col Grid) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-base font-bold text-white font-serif tracking-wide flex items-center gap-2">
              <span className="w-5 h-[2px] bg-[#E7C675] rounded-full" />
              <span data-cms="global.footer.countriesTitle">
                {cmsText(g, "footer.countriesTitle", "Classes in Your Country")}
              </span>
            </h4>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-[#C8D9D0] font-sans text-sm">
              {COUNTRY_LINKS.map((country) => (
                <li key={country.href}>
                  <Link
                    href={getLocalizedHref(country.href)}
                    className="hover:text-[#E7C675] transition-colors flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]/75 shrink-0" />
                    <span className="truncate">{country.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Quick Links (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-base font-bold text-white font-serif tracking-wide flex items-center gap-2">
              <span className="w-5 h-[2px] bg-[#E7C675] rounded-full" />
              <span data-cms="global.footer.quickLinksTitle">
                {cmsText(g, "footer.quickLinksTitle", footerDict.quickLinksTitle)}
              </span>
            </h4>
            <ul className="space-y-2 text-[#C8D9D0] font-sans text-sm">
              <li>
                <Link
                  href={getLocalizedHref("/courses")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  All Courses
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/programs")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  {dict?.navigation?.programs || "Programs"}
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/online-classes")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  {dict?.navigation?.onlineClasses || "Online Classes"}
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/teachers")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  Our Teachers &amp; Methodology
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/pricing")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  Pricing &amp; Fee Plans
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/schedule")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  24/7 Class Schedule
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/free-trial")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  Free 3-Day Trial
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/faq")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/blog")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  Quran Learning Guides &amp; Blog
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/admissions")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  {dict?.navigation?.admissions || "Admissions"}
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/contact")}
                  className="hover:text-[#E7C675] transition-colors"
                >
                  {dict?.navigation?.contact || "Contact"}
                </Link>
              </li>
              <li>
                <Link
                  href={getLocalizedHref("/admissions")}
                  className="text-[#E7C675] font-semibold hover:text-white transition-colors"
                >
                  Enroll Now →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs sm:text-sm text-[#AFC4B9]">
          <p data-cms="global.footer.copyright">
            {cmsText(
              g,
              "footer.copyright",
              footerDict.copyright.replace("{year} ", "").replace("{year}", ""),
            )}
          </p>

          <div className="flex items-center gap-2">
            <span>{footerDict.developedBy}</span>
            <a
              href="https://wizora.studio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E7C675] hover:text-white font-bold transition-colors"
            >
              wizora.studio
            </a>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href={getLocalizedHref("/privacy-policy")}
              className="hover:text-[#E7C675] transition-colors"
            >
              <span data-cms="global.footer.privacyPolicy">
                {cmsText(g, "footer.privacyPolicy", footerDict.privacyPolicy)}
              </span>
            </Link>
            <Link
              href={getLocalizedHref("/terms-conditions")}
              className="hover:text-[#E7C675] transition-colors"
            >
              <span data-cms="global.footer.termsOfService">
                {cmsText(g, "footer.termsOfService", footerDict.termsOfService)}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
