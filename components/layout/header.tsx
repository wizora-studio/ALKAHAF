"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useUltraMode } from "@/components/context/ultra-mode-context";
import { useSiteCms } from "@/components/context/site-cms-context";
import { cmsHref, cmsImage, cmsText, isDynamicImageSrc } from "@/lib/cms-sections";

interface NavbarProps {
  lang?: string;
  dict?: any;
}

const Navbar: React.FC<NavbarProps> = ({ dict }) => {
  const [openNavbar, setOpenNavbar] = useState(false);
  const { isUltraMode } = useUltraMode();
  const g = useSiteCms();

  const navigation = dict?.navigation;
  const navLinks = [
    {
      key: "home",
      label: cmsText(g, "nav.home.label", navigation?.home || "Home"),
      href: cmsHref(g, "nav.home.href", "/"),
    },
    {
      key: "about",
      label: cmsText(g, "nav.about.label", navigation?.about || "About"),
      href: cmsHref(g, "nav.about.href", "/about"),
    },
    {
      key: "programs",
      label: cmsText(g, "nav.programs.label", navigation?.programs || "Programs"),
      href: cmsHref(g, "nav.programs.href", "/programs"),
    },
    {
      key: "onlineClasses",
      label: cmsText(
        g,
        "nav.onlineClasses.label",
        navigation?.onlineClasses || "Online Classes",
      ),
      href: cmsHref(g, "nav.onlineClasses.href", "/online-classes"),
    },
    {
      key: "admissions",
      label: cmsText(g, "nav.admissions.label", navigation?.admissions || "Admissions"),
      href: cmsHref(g, "nav.admissions.href", "/admissions"),
    },
    {
      key: "contact",
      label: cmsText(g, "nav.contact.label", navigation?.contact || "Contact"),
      href: cmsHref(g, "nav.contact.href", "/contact"),
    },
  ];
  const logoSrc = cmsImage(g, "logoUrl", "/images/alkahaf-emblem.webp");
  const logoAlt = cmsText(g, "logoUrlAlt", "Al Kahaf Academy - Online Quran Classes");
  const brandName = cmsText(g, "brandName", "Al Kahaf Academy");
  const desktopCtaLabel = cmsText(g, "nav.ctaLabel", "Free 3-Day Trial");
  const desktopCtaHref = cmsHref(g, "nav.ctaHref", "/free-trial");
  const mobileCtaLabel = cmsText(g, "nav.mobileCtaLabel", "Free Trial");
  const mobileDrawerCtaLabel = cmsText(
    g,
    "nav.drawerCtaLabel",
    "Start Free 3-Day Trial →",
  );

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenNavbar(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 w-full z-50 transition-colors duration-300 ${
        isUltraMode
          ? "bg-[#06120C]/95 border-b border-[#C69E4B]/40 backdrop-blur-md text-white"
          : "bg-[#F9F6EE]/95 border-b-0 backdrop-blur-md text-[#0B362A]"
      }`}
    >
      <nav className="mx-auto max-w-[1360px] w-full px-4 py-3 md:py-0 md:px-4 lg:px-10">
        <div className="flex md:h-20 items-center justify-between gap-2 md:gap-3 lg:gap-4">
          {/* LOGO */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 sm:gap-2.5 lg:gap-3 group shrink-0"
          >
            <span className="relative inline-flex items-center justify-center shrink-0">
              <Image
                src={logoSrc}
                alt={logoAlt}
                data-cms="global.logoUrl"
                data-cms-kind="image"
                data-cms-alt="global.logoUrlAlt"
                unoptimized={isDynamicImageSrc(logoSrc)}
                width={256}
                height={256}
                priority
                className="relative h-11 md:h-11 lg:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </span>
            <span
              data-cms="global.brandName"
              className={`font-serif font-bold text-[17px] min-[390px]:text-[19px] md:text-[16px] lg:text-[21px] xl:text-[22px] leading-none tracking-tight whitespace-nowrap transition-colors ${
                isUltraMode ? "text-white" : "text-[#0B362A]"
              }`}
            >
              {brandName}
            </span>
          </Link>

          {/* DESKTOP & TABLET MENU (>= 768px) */}
          <ul
            className={`hidden md:flex items-center md:gap-2.5 lg:gap-5 xl:gap-7 text-[12px] lg:text-[14.5px] xl:text-[15px] font-medium ${
              isUltraMode ? "text-[#E2ECE6]" : "text-[#1E3B31]"
            }`}
          >
            {navLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={`relative whitespace-nowrap transition-colors py-1 ${
                    isUltraMode ? "hover:text-[#E5C378]" : "hover:text-[#0B362A]"
                  }`}
                >
                  <span
                    data-cms={`global.nav.${item.key}.label`}
                    data-cms-href={`global.nav.${item.key}.href`}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* DESKTOP RIGHT CTA (>= 768px) */}
          <div className="hidden md:flex items-center shrink-0">
            <Link
              href={desktopCtaHref}
              className="inline-flex items-center justify-center h-9 lg:h-11 px-3.5 lg:px-6 rounded-full bg-[#0B362A] hover:bg-[#08291F] text-white font-semibold text-[11.5px] lg:text-sm whitespace-nowrap shadow-[0_4px_14px_rgba(11,54,42,0.2)] hover:-translate-y-0.5 active:scale-[0.98] transition-all"
            >
              <span data-cms="global.nav.ctaLabel" data-cms-href="global.nav.ctaHref">
                {desktopCtaLabel}
              </span>
            </Link>
          </div>

          {/* MOBILE RIGHT CONTROLS (< 768px) */}
          <div className="flex items-center gap-1.5 min-[390px]:gap-2.5 md:hidden shrink-0">
            <Link
              href={desktopCtaHref}
              className="inline-flex items-center justify-center h-9 px-3.5 min-[390px]:px-4 rounded-full bg-[#0B362A] hover:bg-[#08291F] text-white font-semibold text-xs whitespace-nowrap shadow-xs active:scale-[0.98] transition-all"
            >
              <span data-cms="global.nav.mobileCtaLabel" data-cms-href="global.nav.ctaHref">
                {mobileCtaLabel}
              </span>
            </Link>

            <button
              onClick={() => setOpenNavbar((prev) => !prev)}
              type="button"
              className={`p-1.5 transition-colors active:scale-95 ${
                isUltraMode
                  ? "text-white hover:text-[#E5C378]"
                  : "text-[#0B362A] hover:text-[#C69E4B]"
              }`}
              aria-label="Toggle Menu"
              aria-expanded={openNavbar}
            >
              {openNavbar ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* MOBILE DRAWER (< 768px) */}
        {openNavbar && (
          <div
            className={`mt-3 rounded-2xl border shadow-xl p-5 md:hidden ${
              isUltraMode
                ? "bg-[#071610]/98 border-[#C69E4B]/40 text-white"
                : "bg-[#FAF7F0] border-[#E6DFCE] text-[#0B362A]"
            }`}
          >
            <ul className="flex flex-col gap-1.5">
              {navLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={() => setOpenNavbar(false)}
                    className={`block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      isUltraMode
                        ? "hover:bg-[#0B362A] hover:text-[#E5C378]"
                        : "hover:bg-[#EFE9D8]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href={desktopCtaHref}
              onClick={() => setOpenNavbar(false)}
              className="mt-4 flex justify-center items-center h-11 rounded-full bg-[#0B362A] hover:bg-[#08291F] text-white text-sm font-semibold shadow-sm active:scale-[0.98] transition-all"
            >
              {mobileDrawerCtaLabel}
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
