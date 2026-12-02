import React from "react";

export type CountryKey =
  | "saudi"
  | "uk"
  | "usa"
  | "canada"
  | "australia"
  | "europe"
  | "germany"
  | "france"
  | "netherlands"
  | "ireland"
  | "spain"
  | "italy";

export interface CountryVisualTheme {
  key: CountryKey;
  label: string;
  shortCode: string;
  timezoneTag: string;
  currencyTag: string;
  landmarkName: string;
  stripeColors: [string, string, string];
  accentPrimary: string;
  accentSoft: string;
  glowClass: string;
}

export const COUNTRY_THEMES: Record<CountryKey, CountryVisualTheme> = {
  saudi: {
    key: "saudi",
    label: "Saudi Arabia",
    shortCode: "KSA",
    timezoneTag: "AST (UTC+3)",
    currencyTag: "SAR 100 · 130 · 150 /mo",
    landmarkName: "Al-Masjid an-Nabawi & Minarets",
    stripeColors: ["#006C35", "#FFFFFF", "#006C35"],
    accentPrimary: "#006C35",
    accentSoft: "rgba(0, 108, 53, 0.06)",
    glowClass: "from-[#006C35]/7 via-[#C5A059]/10 to-[#006C35]/5",
  },
  uk: {
    key: "uk",
    label: "United Kingdom",
    shortCode: "UK",
    timezoneTag: "GMT / BST",
    currencyTag: "£ GBP • $ USD",
    landmarkName: "Elizabeth Tower & Tower Bridge",
    stripeColors: ["#012169", "#FFFFFF", "#C8102E"],
    accentPrimary: "#012169",
    accentSoft: "rgba(1, 33, 105, 0.06)",
    glowClass: "from-[#012169]/6 via-[#C5A059]/8 to-[#C8102E]/5",
  },
  usa: {
    key: "usa",
    label: "United States",
    shortCode: "USA",
    timezoneTag: "EST · CST · MST · PST",
    currencyTag: "$ USD",
    landmarkName: "Statue of Liberty & Capitol",
    stripeColors: ["#3C3B6E", "#FFFFFF", "#B22234"],
    accentPrimary: "#3C3B6E",
    accentSoft: "rgba(60, 59, 110, 0.06)",
    glowClass: "from-[#3C3B6E]/6 via-[#C5A059]/8 to-[#B22234]/5",
  },
  canada: {
    key: "canada",
    label: "Canada",
    shortCode: "CA",
    timezoneTag: "PST – Atlantic",
    currencyTag: "CA$ CAD • $ USD",
    landmarkName: "CN Tower & Maple Leaf",
    stripeColors: ["#D80621", "#FFFFFF", "#D80621"],
    accentPrimary: "#B91C1C",
    accentSoft: "rgba(216, 6, 33, 0.06)",
    glowClass: "from-[#D80621]/6 via-[#C5A059]/8 to-[#D80621]/4",
  },
  australia: {
    key: "australia",
    label: "Australia",
    shortCode: "AU",
    timezoneTag: "AEST · ACST · AWST",
    currencyTag: "A$ AUD • $ USD",
    landmarkName: "Sydney Harbour & Southern Cross",
    stripeColors: ["#00008B", "#C5A059", "#C8102E"],
    accentPrimary: "#0F3D5E",
    accentSoft: "rgba(15, 61, 94, 0.06)",
    glowClass: "from-[#00008B]/6 via-[#C5A059]/10 to-[#0F766E]/5",
  },
  europe: {
    key: "europe",
    label: "Europe",
    shortCode: "EU",
    timezoneTag: "CET / CEST · GMT",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "European Horizon",
    stripeColors: ["#003399", "#FFCC00", "#003399"],
    accentPrimary: "#003399",
    accentSoft: "rgba(0, 51, 153, 0.06)",
    glowClass: "from-[#003399]/7 via-[#C5A059]/9 to-[#003399]/5",
  },
  germany: {
    key: "germany",
    label: "Germany",
    shortCode: "DE",
    timezoneTag: "CET / CEST",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "Brandenburg Gate",
    stripeColors: ["#18181B", "#DD0000", "#FFCE00"],
    accentPrimary: "#991B1B",
    accentSoft: "rgba(221, 0, 0, 0.05)",
    glowClass: "from-[#18181B]/5 via-[#C5A059]/10 to-[#DD0000]/5",
  },
  france: {
    key: "france",
    label: "France",
    shortCode: "FR",
    timezoneTag: "CET / CEST",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "Eiffel Tower",
    stripeColors: ["#0055A4", "#FFFFFF", "#EF4135"],
    accentPrimary: "#0055A4",
    accentSoft: "rgba(0, 85, 164, 0.06)",
    glowClass: "from-[#0055A4]/6 via-[#C5A059]/8 to-[#EF4135]/5",
  },
  netherlands: {
    key: "netherlands",
    label: "Netherlands",
    shortCode: "NL",
    timezoneTag: "CET / CEST",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "Windmill & Canal Houses",
    stripeColors: ["#AE1C28", "#FFFFFF", "#21468B"],
    accentPrimary: "#21468B",
    accentSoft: "rgba(33, 70, 139, 0.06)",
    glowClass: "from-[#EA580C]/6 via-[#C5A059]/8 to-[#21468B]/6",
  },
  ireland: {
    key: "ireland",
    label: "Ireland",
    shortCode: "IE",
    timezoneTag: "GMT / IST",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "Ha'penny Bridge & Shamrock",
    stripeColors: ["#169B62", "#FFFFFF", "#FF883E"],
    accentPrimary: "#169B62",
    accentSoft: "rgba(22, 155, 98, 0.06)",
    glowClass: "from-[#169B62]/7 via-[#C5A059]/8 to-[#FF883E]/5",
  },
  spain: {
    key: "spain",
    label: "Spain",
    shortCode: "ES",
    timezoneTag: "CET / CEST",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "Andalusian Arches",
    stripeColors: ["#AA151B", "#F1BF00", "#AA151B"],
    accentPrimary: "#AA151B",
    accentSoft: "rgba(170, 21, 27, 0.06)",
    glowClass: "from-[#AA151B]/6 via-[#F1BF00]/9 to-[#AA151B]/5",
  },
  italy: {
    key: "italy",
    label: "Italy",
    shortCode: "IT",
    timezoneTag: "CET / CEST",
    currencyTag: "€ EUR • $ USD",
    landmarkName: "Roman Colosseum",
    stripeColors: ["#009246", "#FFFFFF", "#CE2B37"],
    accentPrimary: "#009246",
    accentSoft: "rgba(0, 146, 70, 0.06)",
    glowClass: "from-[#009246]/6 via-[#C5A059]/8 to-[#CE2B37]/5",
  },
};

export function CountryFlagSvg({
  countryKey,
  className = "w-5 h-3.5",
}: {
  countryKey: CountryKey;
  className?: string;
}) {
  const baseClass = `inline-block shrink-0 rounded-[3px] ring-1 ring-black/12 shadow-2xs overflow-hidden ${className}`;

  switch (countryKey) {
    case "saudi":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="36" fill="#006C35" />
          {/* Stylized white Shahadah calligraphy strokes & horizontal sword */}
          <path
            d="M15 11.5h30M18 15.5h24M21 19h18"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.95"
          />
          <path
            d="M16 25.5h27l-2.5-2M16 25.5v-1.8"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "uk":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="36" fill="#012169" />
          <path d="M0 0L60 36M60 0L0 36" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M0 0L60 36M60 0L0 36" stroke="#C8102E" strokeWidth="4" />
          <path d="M30 0V36M0 18H60" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M30 0V36M0 18H60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      );

    case "usa":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="36" fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect
              key={i}
              y={i * (36 / 13)}
              width="60"
              height={36 / 13}
              fill="#B22234"
            />
          ))}
          <rect width="26" height={(36 / 13) * 7} fill="#3C3B6E" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={4 + col * 6}
                cy={4 + row * 5.6}
                r="1.15"
                fill="#FFFFFF"
              />
            ))
          )}
          {[0, 1].map((row) =>
            [0, 1, 2].map((col) => (
              <circle
                key={`s-${row}-${col}`}
                cx={7 + col * 6}
                cy={6.8 + row * 5.6}
                r="1.1"
                fill="#FFFFFF"
              />
            ))
          )}
        </svg>
      );

    case "canada":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="36" fill="#FFFFFF" />
          <rect width="15" height="36" fill="#D80621" />
          <rect x="45" width="15" height="36" fill="#D80621" />
          <path
            d="M30 6.5l2 4.2 3.8-1.4-1.5 5.4 3.5-0.8-1.1 2.9 3.1 1.6-1.2 1.8.8 2.2-4.7-.5.5 3.1-3.9-.4v5h-2.6v-5l-3.9.4.5-3.1-4.7.5.8-2.2-1.2-1.8 3.1-1.6-1.1-2.9 3.5.8-1.5-5.4 3.8 1.4z"
            fill="#D80621"
          />
        </svg>
      );

    case "australia":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="36" fill="#00008B" />
          <g>
            <rect width="28" height="18" fill="#012169" />
            <path d="M0 0L28 18M28 0L0 18" stroke="#FFFFFF" strokeWidth="3.5" />
            <path d="M0 0L28 18M28 0L0 18" stroke="#C8102E" strokeWidth="1.8" />
            <path d="M14 0V18M0 9H28" stroke="#FFFFFF" strokeWidth="5" />
            <path d="M14 0V18M0 9H28" stroke="#C8102E" strokeWidth="3" />
          </g>
          <circle cx="14" cy="27" r="2.7" fill="#FFFFFF" />
          <circle cx="44" cy="8" r="1.7" fill="#FFFFFF" />
          <circle cx="38" cy="15" r="1.7" fill="#FFFFFF" />
          <circle cx="50" cy="14" r="1.7" fill="#FFFFFF" />
          <circle cx="44" cy="26" r="1.7" fill="#FFFFFF" />
          <circle cx="48" cy="20" r="1.1" fill="#FFFFFF" />
        </svg>
      );

    case "europe":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="36" fill="#003399" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const cx = 30 + 11 * Math.sin(angle);
            const cy = 18 - 11 * Math.cos(angle);
            return <circle key={i} cx={cx} cy={cy} r="1.45" fill="#FFCC00" />;
          })}
        </svg>
      );

    case "germany":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="12" fill="#18181B" />
          <rect y="12" width="60" height="12" fill="#DD0000" />
          <rect y="24" width="60" height="12" fill="#FFCE00" />
        </svg>
      );

    case "france":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="20" height="36" fill="#0055A4" />
          <rect x="20" width="20" height="36" fill="#FFFFFF" />
          <rect x="40" width="20" height="36" fill="#EF4135" />
        </svg>
      );

    case "netherlands":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="12" fill="#AE1C28" />
          <rect y="12" width="60" height="12" fill="#FFFFFF" />
          <rect y="24" width="60" height="12" fill="#21468B" />
        </svg>
      );

    case "ireland":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="20" height="36" fill="#169B62" />
          <rect x="20" width="20" height="36" fill="#FFFFFF" />
          <rect x="40" width="20" height="36" fill="#FF883E" />
        </svg>
      );

    case "spain":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="60" height="9" fill="#AA151B" />
          <rect y="9" width="60" height="18" fill="#F1BF00" />
          <rect y="27" width="60" height="9" fill="#AA151B" />
          <rect x="14" y="13" width="6" height="10" rx="2" fill="#AA151B" />
          <rect x="15.5" y="15" width="3" height="6" rx="1" fill="#F1BF00" />
          <rect x="11.5" y="14.5" width="1.5" height="7" fill="#AA151B" />
          <rect x="21" y="14.5" width="1.5" height="7" fill="#AA151B" />
        </svg>
      );

    case "italy":
      return (
        <svg viewBox="0 0 60 36" className={baseClass} aria-hidden="true">
          <rect width="20" height="36" fill="#009246" />
          <rect x="20" width="20" height="36" fill="#FFFFFF" />
          <rect x="40" width="20" height="36" fill="#CE2B37" />
        </svg>
      );
  }
}

export function CountryLandmarkSvg({
  countryKey,
  className = "w-full h-full",
}: {
  countryKey: CountryKey;
  className?: string;
}) {
  switch (countryKey) {
    case "saudi":
      // Al-Masjid an-Nabawi Green Dome & Twin Minarets Silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            <rect x="64" y="164" width="292" height="16" rx="2" />
            <rect x="108" y="122" width="204" height="42" />
            <path d="M168 122c0-28 19-46 42-46s42 18 42 46h-84z" />
            <rect x="208" y="62" width="4" height="16" />
            <circle cx="210" cy="60" r="3.5" />
            <path d="M116 122V54l8-20 8 20v68h-16z" />
            <rect x="112" y="72" width="24" height="5" />
            <rect x="114" y="96" width="20" height="5" />
            <path d="M288 122V54l8-20 8 20v68h-16z" />
            <rect x="284" y="72" width="24" height="5" />
            <rect x="286" y="96" width="20" height="5" />
            {[126, 152, 178, 224, 250, 276].map((x) => (
              <rect
                key={x}
                x={x}
                y="136"
                width="14"
                height="28"
                rx="7"
                fill="#FCFBF8"
              />
            ))}
          </g>
        </svg>
      );

    case "uk":
      // Elizabeth Tower (Big Ben) & Tower Bridge silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {/* Big Ben */}
            <path d="M72 180V74h26v106H72zm4-106l9-32 9 32H76zm9-44l2 12h-4l2-12z" />
            <rect x="69" y="72" width="32" height="5" />
            <circle cx="85" cy="92" r="8" fill="#FCFBF8" />
            <circle cx="85" cy="92" r="6" />
            {/* Tower Bridge twin gothic towers & suspension */}
            <path d="M180 180V66l14-26 14 26v114h-28zm100 0V66l14-26 14 26v114h-28z" />
            <rect x="198" y="84" width="90" height="8" />
            <rect x="140" y="146" width="220" height="8" />
            <path
              d="M140 146 Q165 110 180 88 M308 88 Q325 112 360 146"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
            />
          </g>
        </svg>
      );

    case "usa":
      // US Capitol Dome & Statue of Liberty torch silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {/* Capitol building */}
            <rect x="120" y="144" width="180" height="36" />
            <rect x="168" y="120" width="84" height="24" />
            <path d="M174 120c0-32 18-50 36-50s36 18 36 50h-72z" />
            <rect x="204" y="48" width="12" height="24" />
            <path d="M210 34l4 14h-8l4-14z" />
            {/* Statue of Liberty silhouette */}
            <path d="M352 180l6-66-10-22 6-6 12 20 8-32 5 2-4 32 10 8-4 70h-29z" />
            <circle cx="378" cy="60" r="5" />
          </g>
        </svg>
      );

    case "canada":
      // CN Tower + Stylized Maple Leaf silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {/* CN Tower */}
            <path d="M286 180l6-108h8l6 108h-20z" />
            <ellipse cx="296" cy="68" rx="22" ry="7" />
            <ellipse cx="296" cy="54" rx="12" ry="4" />
            <rect x="294.5" y="14" width="3" height="42" />
            {/* Stylized skyline blocks */}
            <rect x="210" y="118" width="26" height="62" />
            <rect x="242" y="132" width="28" height="48" />
            <rect x="326" y="124" width="28" height="56" />
            {/* Maple Leaf watermark */}
            <path d="M110 56l7 15 14-5-6 20 13-3-4 11 11 6-4 7 3 8-17-2 2 11-14-1v20h-10v-20l-14 1 2-11-17 2 3-8-4-7 11-6-4-11 13 3-6-20 14 5z" />
          </g>
        </svg>
      );

    case "australia":
      // Sydney Opera House sails + Southern Cross stars
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {/* Opera House Shells */}
            <path d="M70 162c8-56 38-92 68-104-12 36-10 72 4 104H70z" />
            <path d="M138 162c8-66 44-106 78-118-14 42-12 82 4 118h-82z" />
            <path d="M216 162c6-48 32-78 58-88-10 30-8 62 4 88h-62z" />
            <path d="M276 162c4-32 22-52 40-60-8 22-6 42 4 60h-44z" />
            <rect x="52" y="162" width="310" height="18" rx="3" />
            {/* Southern Cross subtle stars */}
            <circle cx="348" cy="44" r="4" />
            <circle cx="328" cy="68" r="3.5" />
            <circle cx="368" cy="64" r="3.5" />
            <circle cx="348" cy="96" r="4" />
          </g>
        </svg>
      );

    case "europe":
      // European Star Ring + Architectural Arches
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const cx = 290 + 52 * Math.sin(angle);
              const cy = 78 - 52 * Math.cos(angle);
              return <circle key={i} cx={cx} cy={cy} r="5.5" />;
            })}
            <path d="M90 180v-48c0-18 14-32 32-32s32 14 32 32v48h-16v-46c0-9-7-16-16-16s-16 7-16 16v46H90z" />
            <path d="M168 180v-48c0-18 14-32 32-32s32 14 32 32v48h-16v-46c0-9-7-16-16-16s-16 7-16 16v46h-16z" />
          </g>
        </svg>
      );

    case "germany":
      // Brandenburg Gate silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            <rect x="85" y="166" width="250" height="14" />
            {/* 6 Columns */}
            {[102, 142, 182, 226, 266, 306].map((x) => (
              <rect key={x} x={x} y="82" width="12" height="84" />
            ))}
            {/* Entablature & Attic */}
            <rect x="88" y="68" width="244" height="16" />
            <rect x="132" y="48" width="156" height="20" />
            {/* Quadriga crown silhouette */}
            <path d="M180 48c6-16 18-24 30-24s24 8 30 24h-60z" />
            <rect x="208" y="14" width="4" height="16" />
          </g>
        </svg>
      );

    case "france":
      // Eiffel Tower silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            <path d="M266 180c12-34 20-76 24-136h10c4 60 12 102 24 136h-18c-3-16-6-26-11-26s-8 10-11 26h-18z" />
            <rect x="273" y="114" width="44" height="6" />
            <rect x="282" y="78" width="26" height="5" />
            <rect x="293" y="18" width="4" height="28" />
            {/* Parisian roof skyline */}
            <path d="M120 180v-44l14-14h42l14 14v44h-70z" />
            <path d="M332 180v-38l12-12h36l12 12v38h-60z" />
          </g>
        </svg>
      );

    case "netherlands":
      // Dutch Windmill & Amsterdam Canal Houses
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {/* Windmill */}
            <path d="M276 180l14-88h22l14 88h-50z" />
            <circle cx="301" cy="84" r="10" />
            <path
              d="M254 37l94 94M348 37l-94 94"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Canal Step-Gable Houses */}
            <path d="M110 180v-62h10v-10h10v-10h16v10h10v10h10v62h-56z" />
            <path d="M174 180v-70l24-22 24 22v70h-48z" />
          </g>
        </svg>
      );

    case "ireland":
      // Ha'penny Bridge Arch & Shamrock
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            {/* Ha'penny Bridge Arch */}
            <path d="M60 156c50-46 150-46 200 0v24H60v-24z" />
            <path
              d="M68 136c48-40 136-40 184 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
            />
            {/* Shamrock motif */}
            <circle cx="330" cy="64" r="18" />
            <circle cx="312" cy="88" r="18" />
            <circle cx="348" cy="88" r="18" />
            <path d="M326 98h8l4 44h-12z" />
          </g>
        </svg>
      );

    case "spain":
      // Andalusian Alhambra Moorish Arches
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            <rect x="82" y="42" width="256" height="16" rx="4" />
            {[102, 166, 230, 294].map((x) => (
              <rect key={x} x={x} y="96" width="12" height="84" />
            ))}
            <path d="M108 96c0-26 26-38 32-38s32 12 32 38h-14c0-14-10-22-18-22s-18 8-18 22h-14z" />
            <path d="M172 96c0-26 26-38 32-38s32 12 32 38h-14c0-14-10-22-18-22s-18 8-18 22h-14z" />
            <path d="M236 96c0-26 26-38 32-38s32 12 32 38h-14c0-14-10-22-18-22s-18 8-18 22h-14z" />
          </g>
        </svg>
      );

    case "italy":
      // Roman Colosseum multi-tier arches silhouette
      return (
        <svg viewBox="0 0 420 180" className={className} aria-hidden="true">
          <g fill="currentColor">
            <path d="M74 180V78h92v-22h166v124H74z" />
            <rect x="64" y="166" width="278" height="14" rx="2" />
            {[96, 134, 172, 210, 248, 286].map((x) => (
              <rect
                key={`b-${x}`}
                x={x}
                y="124"
                width="18"
                height="34"
                rx="9"
                fill="#FCFBF8"
              />
            ))}
            {[172, 210, 248, 286].map((x) => (
              <rect
                key={`m-${x}`}
                x={x}
                y="78"
                width="18"
                height="32"
                rx="9"
                fill="#FCFBF8"
              />
            ))}
          </g>
        </svg>
      );
  }
}
