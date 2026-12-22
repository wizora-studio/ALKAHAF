"use client";

import Link from "@/components/ui/intent-link";
import { usePathname } from "next/navigation";
import React, { useEffect, useId, useRef, useState } from "react";
import Image from "@/components/ui/cms-image";
import {
  ArrowRight, BookMarked, BookOpen, ChevronDown, Headphones,
  Languages, Laptop, Menu, MessageCircle, Mic, Smile, UserRound, Users, X, type LucideIcon,
} from "lucide-react";
import { useUltraMode } from "@/components/context/ultra-mode-context";
import { useSiteCms } from "@/components/context/site-cms-context";
import { cmsHref, cmsImage, cmsText, isDynamicImageSrc } from "@/lib/cms-sections";

interface NavbarProps {
  lang?: string;
  dict?: any;
}

type NavLink = { key: string; label: string; href: string };
type ProgramLink = { label: string; href: string; icon: LucideIcon; key?: string };

// Keep this list small and public. A CMS link can point anywhere, including
// outside the site. Let Next manage the lifetime of the actual route data.
const mainRoutes = ["/", "/about", "/admissions", "/contact", "/blog", "/free-trial"];
const courseRoutes = ["/courses/tajweed", "/courses/noorani-qaida", "/courses/hifz", "/courses/arabic"];
function canWarmMenu() {
  if (process.env.NODE_ENV !== "production" || window.self !== window.top) return false;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  return !connection?.saveData && !connection?.effectiveType?.includes("2g");
}

const courses = [
  { label: "Noorani Qaida & Nazra", href: "/courses/noorani-qaida", icon: BookOpen },
  { label: "Quran with Tajweed", href: "/courses/tajweed", icon: Mic },
  { label: "Hifz Quran Program", href: "/courses/hifz", icon: BookMarked },
  { label: "Quranic Arabic", href: "/courses/arabic", icon: Languages },
  { label: "Urdu Language", href: "/pricing?tab=languages#languages", icon: MessageCircle },
];

const classes = [
  { label: "Online Hifz Classes", href: "/online-hifz-classes", icon: Headphones },
  { label: "Classes for Kids", href: "/quran-classes-for-kids", icon: Smile },
  { label: "Classes for Sisters", href: "/quran-classes-for-sisters", icon: UserRound },
  { label: "Classes for Adults", href: "/quran-classes-for-adults", icon: Users },
];

function ProgramsDropdown({
  programs,
  onlineClasses,
  triggerClass,
  isUltraMode,
  onNavigate,
}: {
  programs: NavLink;
  onlineClasses: NavLink;
  triggerClass: string;
  isUltraMode: boolean;
  onNavigate?: () => void;
}) {
  const [mode, setMode] = useState<"closed" | "hover" | "expanded">("closed");
  const open = mode !== "closed";
  const pathname = usePathname();
  const [warmCourses, setWarmCourses] = useState(false);
  const listId = useId();
  const item = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const groups: { title: string; links: ProgramLink[] }[] = [
    { title: "Courses", links: courses },
    { title: "Classes", links: [{ ...onlineClasses, icon: Laptop }, ...classes] },
  ];

  function navigate() {
    setMode("closed");
    onNavigate?.();
  }

  useEffect(() => {
    if (!open || warmCourses || !canWarmMenu()) return;
    // Skip incidental passes across the dropdown.
    const timer = window.setTimeout(() => setWarmCourses(true), 120);
    return () => window.clearTimeout(timer);
  }, [open, warmCourses]);

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !item.current?.contains(event.target)) {
        setMode("closed");
      }
    }
    function dismissHover(event: KeyboardEvent) {
      if (event.key === "Escape") setMode("closed");
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissHover);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissHover);
    };
  }, [open]);

  return (
    <li
      ref={item}
      className="relative"
      onPointerEnter={(event) => {
        if (!onNavigate && event.pointerType === "mouse" && !open) setMode("hover");
      }}
      onPointerLeave={(event) => {
        if (onNavigate || event.pointerType !== "mouse") return;
        if (item.current?.querySelector("a:focus-visible")) return;
        setMode("closed");
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMode("closed");
      }}
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        setMode("closed");
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setMode(mode === "expanded" ? "closed" : "expanded")}
        className={`cursor-pointer ${triggerClass} ${onNavigate ? "flex w-full justify-between" : "inline-flex"} items-center gap-1`}
      >
        {programs.label}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id={listId}
        hidden={!open}
        className="pt-1 md:absolute md:-left-40 md:top-full md:w-[536px] md:pt-4"
      >
        <div className={`overflow-hidden rounded-2xl border md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto md:shadow-[0_18px_48px_rgba(11,54,42,0.16)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 duration-150 ${
          isUltraMode ? "border-[#C69E4B]/40 bg-[#071610]" : "border-[#E6DFCE] bg-[#FFFEFA]"
        }`}>
          <div className="grid gap-3 px-2 py-3 md:grid-cols-2 md:gap-0 md:px-0 md:py-5">
            {groups.map((group) => (
              <div key={group.title} className={`md:px-3 md:even:border-l ${isUltraMode ? "border-white/15" : "border-[#E6DFCE]"}`}>
                <div className={`mb-1 flex items-center gap-2 px-2 font-serif text-lg font-bold md:px-3 ${isUltraMode ? "text-[#E5C378]" : "text-[#0B362A]"}`}>
                  <span className="h-0.5 w-4 bg-[#C69E4B]" />
                  {group.title}
                </div>
                <ul aria-label={group.title}>
                  {group.links.map((link) => (
                    <li key={link.key ?? link.href}>
                      <Link
                        href={link.href}
                        warm={open && warmCourses && link.href !== pathname && courseRoutes.includes(link.href)}
                        onClick={navigate}
                        className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2 py-2 text-[13px] font-medium transition-colors md:px-3 md:text-sm ${
                          isUltraMode ? "hover:bg-[#103928] focus-visible:bg-[#103928]" : "hover:bg-[#F6F1E5] focus-visible:bg-[#F6F1E5]"
                        }`}
                      >
                        <link.icon aria-hidden="true" size={17} strokeWidth={1.8} className={`shrink-0 ${isUltraMode ? "text-[#E5C378]" : "text-[#996F29]"}`} />
                        {link.key ? (
                          <span data-cms={`global.nav.${link.key}.label`} data-cms-href={`global.nav.${link.key}.href`}>{link.label}</span>
                        ) : link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="grid gap-1 bg-[#0B362A] px-2 py-1 text-[13px] font-semibold text-white md:grid-cols-2 md:gap-0 md:px-3">
            <Link href={programs.href} warm={open && warmCourses && programs.href === "/programs" && pathname !== "/programs"} onClick={navigate} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:text-[#E7C675] md:mr-3">
              <span>All <span data-cms="global.nav.programs.label" data-cms-href="global.nav.programs.href">{programs.label}</span></span>
              <ArrowRight size={16} className="text-[#E7C675]" />
            </Link>
            <Link href="/courses" onClick={navigate} className="flex items-center justify-between rounded-lg px-3 py-2.5 hover:text-[#E7C675] md:ml-3">
              All Courses <ArrowRight size={16} className="text-[#E7C675]" />
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}

const Navbar: React.FC<NavbarProps> = ({ dict }) => {
  const pathname = usePathname();
  const [warmNav, setWarmNav] = useState(false);
  const [openNavbar, setOpenNavbar] = useState(false);
  const { isUltraMode } = useUltraMode();
  const g = useSiteCms();

  const navigation = dict?.navigation;
  const programs = {
    key: "programs",
    label: cmsText(g, "nav.programs.label", navigation?.programs || "Programs"),
    href: cmsHref(g, "nav.programs.href", "/programs"),
  };
  const onlineClasses = {
    key: "onlineClasses",
    label: cmsText(g, "nav.onlineClasses.label", navigation?.onlineClasses || "Online Classes"),
    href: cmsHref(g, "nav.onlineClasses.href", "/online-classes"),
  };
  const navLinks = [
    {
      key: "home",
      label: cmsText(g, "nav.home.label", navigation?.home || "Home"),
      href: cmsHref(g, "nav.home.href", "/"),
    },
    programs,
    {
      key: "about",
      label: cmsText(g, "nav.about.label", navigation?.about || "About"),
      href: cmsHref(g, "nav.about.href", "/about"),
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
    {
      key: "blog",
      label: cmsText(g, "nav.blog.label", navigation?.blog || "Blog"),
      href: cmsHref(g, "nav.blog.href", "/blog"),
    },
  ];
  const desktopLinkClass = `relative whitespace-nowrap transition-colors py-1 ${
    isUltraMode ? "hover:text-[#E5C378]" : "hover:text-[#0B362A]"
  }`;
  const mobileLinkClass = `block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
    isUltraMode ? "hover:bg-[#0B362A] hover:text-[#E5C378]" : "hover:bg-[#EFE9D8]"
  }`;
  const logoSrc = cmsImage(g, "logoUrl", "/images/alkahaf-emblem.png");
  const logoAlt = cmsText(g, "logoUrlAlt", "Al Kahaf Academy - Online Quran Classes");
  const brandName = cmsText(g, "brandName", "Al Kahaf Academy");
  const desktopCtaLabel = cmsText(g, "nav.ctaLabel", "Free 3-Day Trial");
  const desktopCtaHref = cmsHref(g, "nav.ctaHref", "/free-trial");
  function warmLink(href: string) {
    return warmNav && href !== pathname && mainRoutes.includes(href);
  }
  const mobileCtaLabel = cmsText(g, "nav.mobileCtaLabel", "Free Trial");
  const mobileDrawerCtaLabel = cmsText(
    g,
    "nav.drawerCtaLabel",
    "Start Free 3-Day Trial →",
  );

  useEffect(() => {
    if (warmNav || !canWarmMenu()) return;
    // Start before the pointer reaches a specific link, but never for an
    // idle page, a touch scroll, or a visitor reading lower on the page.
    function approach(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.clientY <= 200) setWarmNav(true);
    }
    window.addEventListener("pointermove", approach, { passive: true });
    return () => window.removeEventListener("pointermove", approach);
  }, [warmNav]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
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
      className={`sticky top-0 w-full ${openNavbar ? "z-[90]" : "z-50"} transition-colors duration-300 ${
        isUltraMode
          ? "bg-[#06120C]/95 border-b border-[#C69E4B]/40 backdrop-blur-md text-white"
          : "bg-[#F9F6EE]/95 border-b-0 backdrop-blur-md text-[#0B362A]"
      }`}
    >
      <nav
        className="mx-auto max-w-[1360px] w-full px-2 min-[360px]:px-4 py-3 md:py-0 lg:px-10"
        onFocusCapture={event => {
          if (event.target.matches(":focus-visible") && canWarmMenu()) setWarmNav(true);
        }}
      >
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
                sizes="(min-width: 1024px) 56px, 44px"
                loading="eager"
                className="relative h-11 md:h-11 lg:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </span>
            <span
              data-cms="global.brandName"
              className={`font-serif font-bold text-[15px] min-[360px]:text-[17px] min-[390px]:text-[19px] md:text-[16px] lg:text-[21px] xl:text-[22px] leading-none tracking-tight whitespace-nowrap transition-colors ${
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
            {navLinks.map((item) => item.key === "programs" ? (
              <ProgramsDropdown
                key={item.key}
                programs={item}
                onlineClasses={onlineClasses}
                triggerClass={desktopLinkClass}
                isUltraMode={isUltraMode}
              />
            ) : (
              <li key={item.key}>
                <Link
                  href={item.href}
                  warm={warmLink(item.href)}
                  className={desktopLinkClass}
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
              warm={warmLink(desktopCtaHref)}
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
              warm={warmLink(desktopCtaHref)}
              className="inline-flex items-center justify-center h-9 px-2.5 min-[360px]:px-3.5 min-[390px]:px-4 rounded-full bg-[#0B362A] hover:bg-[#08291F] text-white font-semibold text-xs whitespace-nowrap shadow-xs active:scale-[0.98] transition-all"
            >
              <span data-cms="global.nav.mobileCtaLabel" data-cms-href="global.nav.ctaHref">
                {mobileCtaLabel}
              </span>
            </Link>

            <button
              onClick={() => {
                if (!openNavbar && canWarmMenu()) setWarmNav(true);
                setOpenNavbar((prev) => !prev);
              }}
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
            className={`mt-3 max-h-[calc(100dvh_-_6rem)] overflow-y-auto rounded-2xl border shadow-xl p-5 md:hidden ${
              isUltraMode
                ? "bg-[#071610]/98 border-[#C69E4B]/40 text-white"
                : "bg-[#FAF7F0] border-[#E6DFCE] text-[#0B362A]"
            }`}
          >
            <ul className="flex flex-col gap-1.5">
              {navLinks.map((item) => item.key === "programs" ? (
                <ProgramsDropdown
                  key={item.key}
                  programs={item}
                  onlineClasses={onlineClasses}
                  triggerClass={mobileLinkClass}
                  isUltraMode={isUltraMode}
                  onNavigate={() => setOpenNavbar(false)}
                />
              ) : (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    warm={warmLink(item.href)}
                    onClick={() => setOpenNavbar(false)}
                    className={mobileLinkClass}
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
