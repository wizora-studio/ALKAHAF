"use client";

import React from "react";
import { Country } from "@/lib/countries";

interface CountryFlagProps {
  country: Country;
  className?: string;
  width?: number;
  height?: number;
}

/**
 * Renders crisp inline SVG flags for primary academy markets (zero external CDN requests)
 * with a clean ISO badge fallback for all remaining countries.
 */
function renderInlineSvgFlag(code: string, name: string, className: string) {
  const base = `inline-block shrink-0 rounded-[2px] ring-1 ring-black/10 shadow-2xs overflow-hidden ${className}`;

  switch (code) {
    case "US":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={i * (36 / 13)} width="60" height={36 / 13} fill="#B22234" />
          ))}
          <rect width="26" height={(36 * 7) / 13} fill="#3C3B6E" />
          <g fill="#FFFFFF" opacity="0.9">
            <circle cx="5" cy="4" r="1.1" />
            <circle cx="11" cy="4" r="1.1" />
            <circle cx="17" cy="4" r="1.1" />
            <circle cx="22" cy="4" r="1.1" />
            <circle cx="8" cy="8.5" r="1.1" />
            <circle cx="14" cy="8.5" r="1.1" />
            <circle cx="20" cy="8.5" r="1.1" />
            <circle cx="5" cy="13" r="1.1" />
            <circle cx="11" cy="13" r="1.1" />
            <circle cx="17" cy="13" r="1.1" />
            <circle cx="22" cy="13" r="1.1" />
          </g>
        </svg>
      );
    case "GB":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#012169" />
          <path d="M0 0L60 36M60 0L0 36" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M0 0L60 36M60 0L0 36" stroke="#C8102E" strokeWidth="4" />
          <path d="M30 0V36M0 18H60" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M30 0V36M0 18H60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      );
    case "PK":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#01411C" />
          <rect width="15" height="36" fill="#FFFFFF" />
          <circle cx="38" cy="18" r="9.5" fill="#FFFFFF" />
          <circle cx="40.8" cy="16.4" r="8.2" fill="#01411C" />
          <polygon points="43,12 44.2,15 47.4,15 44.8,16.8 45.8,19.8 43,18 40.2,19.8 41.2,16.8 38.6,15 41.8,15" fill="#FFFFFF" />
        </svg>
      );
    case "CA":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#FFFFFF" />
          <rect width="15" height="36" fill="#D80621" />
          <rect x="45" width="15" height="36" fill="#D80621" />
          <polygon points="30,6 32.8,13.5 38,12 35.5,18 40,21 33.5,22 33.5,29 26.5,29 26.5,22 20,21 24.5,18 22,12 27.2,13.5" fill="#D80621" />
        </svg>
      );
    case "SA":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#006C35" />
          <path d="M16 14 H44 M18 18 H42" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 25 H44 L41 23" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "AE":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#00732F" />
          <rect y="12" width="60" height="12" fill="#FFFFFF" />
          <rect y="24" width="60" height="12" fill="#000000" />
          <rect width="16" height="36" fill="#FF0000" />
        </svg>
      );
    case "AU":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#012169" />
          <rect width="28" height="18" fill="#012169" />
          <path d="M0 0L28 18M28 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M14 0V18M0 9H28" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M14 0V18M0 9H28" stroke="#E4002B" strokeWidth="3" />
          <circle cx="14" cy="27" r="3" fill="#FFFFFF" />
          <circle cx="45" cy="9" r="2" fill="#FFFFFF" />
          <circle cx="51" cy="16" r="1.8" fill="#FFFFFF" />
          <circle cx="44" cy="22" r="2" fill="#FFFFFF" />
          <circle cx="45" cy="29" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case "FR":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="20" height="36" fill="#002395" />
          <rect x="20" width="20" height="36" fill="#FFFFFF" />
          <rect x="40" width="20" height="36" fill="#ED2939" />
        </svg>
      );
    case "DE":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#000000" />
          <rect y="12" width="60" height="12" fill="#DD0000" />
          <rect y="24" width="60" height="12" fill="#FFCE00" />
        </svg>
      );
    case "QA":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#8D1B3D" />
          <polygon points="0,0 18,0 23,3 18,6 23,9 18,12 23,15 18,18 23,21 18,24 23,27 18,30 23,33 18,36 0,36" fill="#FFFFFF" />
        </svg>
      );
    case "OM":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#FFFFFF" />
          <rect y="12" width="60" height="12" fill="#DB161B" />
          <rect y="24" width="60" height="12" fill="#008000" />
          <rect width="16" height="36" fill="#DB161B" />
        </svg>
      );
    case "KW":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#007A3D" />
          <rect y="12" width="60" height="12" fill="#FFFFFF" />
          <rect y="24" width="60" height="12" fill="#CE1126" />
          <polygon points="0,0 16,12 16,24 0,36" fill="#000000" />
        </svg>
      );
    case "BH":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#CE1126" />
          <polygon points="0,0 18,0 24,4.5 18,9 24,13.5 18,18 24,22.5 18,27 24,31.5 18,36 0,36" fill="#FFFFFF" />
        </svg>
      );
    case "IN":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#FF9933" />
          <rect y="12" width="60" height="12" fill="#FFFFFF" />
          <rect y="24" width="60" height="12" fill="#138808" />
          <circle cx="30" cy="18" r="4" fill="none" stroke="#000080" strokeWidth="1.2" />
        </svg>
      );
    case "BD":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#006A4E" />
          <circle cx="27" cy="18" r="9" fill="#F42A41" />
        </svg>
      );
    case "MY":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={i * (36 / 14)} width="60" height={36 / 14} fill="#CC0001" />
          ))}
          <rect width="28" height="20" fill="#010066" />
          <circle cx="13" cy="10" r="6" fill="#FFCC00" />
          <circle cx="15" cy="10" r="5" fill="#010066" />
        </svg>
      );
    case "TR":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#E30A17" />
          <circle cx="24" cy="18" r="8.5" fill="#FFFFFF" />
          <circle cx="26.5" cy="18" r="6.8" fill="#E30A17" />
          <polygon points="35,18 39,19.4 37.5,15.5 39,20.5 35,18" fill="#FFFFFF" />
          <circle cx="36.5" cy="18" r="2.2" fill="#FFFFFF" />
        </svg>
      );
    case "NL":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#AE1C28" />
          <rect y="12" width="60" height="12" fill="#FFFFFF" />
          <rect y="24" width="60" height="12" fill="#21468B" />
        </svg>
      );
    case "IE":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="20" height="36" fill="#169B62" />
          <rect x="20" width="20" height="36" fill="#FFFFFF" />
          <rect x="40" width="20" height="36" fill="#FF883E" />
        </svg>
      );
    case "ES":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="9" fill="#AA151B" />
          <rect y="9" width="60" height="18" fill="#F1BF00" />
          <rect y="27" width="60" height="9" fill="#AA151B" />
        </svg>
      );
    case "IT":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="20" height="36" fill="#009246" />
          <rect x="20" width="20" height="36" fill="#FFFFFF" />
          <rect x="40" width="20" height="36" fill="#CE2B37" />
        </svg>
      );
    case "EG":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="12" fill="#CE1126" />
          <rect y="12" width="60" height="12" fill="#FFFFFF" />
          <rect y="24" width="60" height="12" fill="#000000" />
          <circle cx="30" cy="18" r="3" fill="#C09300" />
        </svg>
      );
    case "ID":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="18" fill="#FF0000" />
          <rect y="18" width="60" height="18" fill="#FFFFFF" />
        </svg>
      );
    case "NZ":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="36" fill="#00247D" />
          <path d="M0 0L28 18M28 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M14 0V18M0 9H28" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M14 0V18M0 9H28" stroke="#CC142B" strokeWidth="3" />
          <circle cx="45" cy="10" r="2.2" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.7" />
          <circle cx="51" cy="16" r="2" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.7" />
          <circle cx="45" cy="27" r="2.5" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.7" />
        </svg>
      );
    case "SG":
      return (
        <svg viewBox="0 0 60 36" className={base} role="img" aria-label={name}>
          <rect width="60" height="18" fill="#EF3340" />
          <rect y="18" width="60" height="18" fill="#FFFFFF" />
          <circle cx="13" cy="9" r="5" fill="#FFFFFF" />
          <circle cx="15" cy="9" r="4.3" fill="#EF3340" />
        </svg>
      );
    default:
      return null;
  }
}

export default function CountryFlag({
  country,
  className = "w-5 h-3.5",
}: CountryFlagProps) {
  const code = (country?.code || "").toUpperCase();
  const inlineSvg = code ? renderInlineSvgFlag(code, country.name, className) : null;

  if (inlineSvg) {
    return (
      <span className="inline-flex items-center justify-center shrink-0">
        {inlineSvg}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center shrink-0 min-w-[22px] h-4 px-1 rounded-[3px] bg-[#0B362A]/10 border border-[#C69E4B]/40 text-[9px] font-bold tracking-tight text-[#0B362A]"
      role="img"
      aria-label={country?.name || "Country"}
    >
      {code || "🌐"}
    </span>
  );
}
