import type { Currency } from "@/lib/currency";

export type PricingCategory = "quran" | "languages";
export type LanguageTrack = "urdu" | "arabic";

export interface PricingTier {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  popular: boolean;
  enrollHref: string;
}

export const QURAN_PRICES = [30, 40, 55] as const;
export const LANGUAGE_PRICES = [30, 40, 55] as const;
export const URDU_PRICES = [35, 45, 60] as const;

export const SAUDI_QURAN_PRICES = [100, 130, 150] as const;
export const SAUDI_LANGUAGE_PRICES = [140, 185, 230] as const;

// UAE dirham prices: the Saudi riyal prices converted at 1 SAR = 0.9793 AED
// (both currencies are pegged to USD: 3.75 SAR and 3.6725 AED per USD),
// rounded to whole dirhams. Quran: 100→98, 130→127, 150→147.
// Languages: 140→137, 185→181, 230→225.
export const SAR_TO_AED = 0.9793;
export const UAE_QURAN_PRICES = [98, 127, 147] as const;
export const UAE_LANGUAGE_PRICES = [137, 181, 225] as const;

export type CurrencySymbol = "$" | "€" | "SAR " | "AED ";

export function getQuranPrices(currency: Currency): readonly [number, number, number] {
  if (currency === "SAR") return SAUDI_QURAN_PRICES;
  if (currency === "AED") return UAE_QURAN_PRICES;
  return QURAN_PRICES;
}

export function getLanguagePrices(
  currency: Currency,
  language: LanguageTrack = "urdu",
): readonly [number, number, number] {
  if (currency === "SAR") return SAUDI_LANGUAGE_PRICES;
  if (currency === "AED") return UAE_LANGUAGE_PRICES;
  return language === "arabic" ? LANGUAGE_PRICES : URDU_PRICES;
}

export function getCurrencySymbol(currency: Currency): CurrencySymbol {
  if (currency === "EUR") return "€";
  if (currency === "SAR") return "SAR ";
  if (currency === "AED") return "AED ";
  return "$";
}

export function formatCurrencyAmount(amount: number, currency: Currency): string {
  return `${getCurrencySymbol(currency)}${amount}`;
}

const DEFAULT_URDU_PLANS: Omit<PricingTier, "enrollHref">[] = [
  {
    id: "urdu-days2",
    name: "2 Days a Week",
    price: URDU_PRICES[0],
    period: "/month",
    description: "Steady beginner pace for Urdu reading, writing & everyday speaking.",
    features: [
      "2 Days / Week (30 mins per session)",
      "Live 1-on-1 Interactive Urdu Classes",
      "Urdu Alphabet, Reading & Writing Basics",
      "Everyday Spoken Urdu & Vocabulary",
      "Male or Female Native Urdu Tutor",
      "Monthly Progress Tracking",
    ],
    popular: false,
  },
  {
    id: "urdu-days3",
    name: "3 Days a Week",
    price: URDU_PRICES[1],
    period: "/month",
    description: "Our most popular balanced pace for confident Urdu speaking & literacy.",
    features: [
      "3 Days / Week (30 mins per session)",
      "Live 1-on-1 Interactive Urdu Classes",
      "Fluent Speaking, Reading & Writing",
      "Grammar, Sentence Building & Stories",
      "Choice of Male or Female Teacher",
      "Regular Progress Reports & Feedback",
    ],
    popular: true,
  },
  {
    id: "urdu-days5",
    name: "5 Days a Week",
    price: URDU_PRICES[2],
    period: "/month",
    description: "Intensive daily practice for rapid Urdu fluency, reading & comprehension.",
    features: [
      "5 Days / Week (Monday to Friday)",
      "30 Minutes Daily Live Urdu Session",
      "Accelerated Spoken Fluency & Confidence",
      "Reading, Writing & Grammar Mastery",
      "Daily Teacher Notes & Practice Sheets",
      "Personalized Pace for Kids & Adults",
    ],
    popular: false,
  },
];

const DEFAULT_ARABIC_PLANS: Omit<PricingTier, "enrollHref">[] = [
  {
    id: "arabic-days2",
    name: "2 Days a Week",
    price: LANGUAGE_PRICES[0],
    period: "/month",
    description: "Steady foundational pace for Arabic reading, vocabulary & basics.",
    features: [
      "2 Days / Week (30 mins per session)",
      "Live 1-on-1 Interactive Arabic Classes",
      "Arabic Script, Pronunciation & Vocabulary",
      "Essential Quranic & Everyday Phrases",
      "Male or Female Certified Arabic Tutor",
      "Monthly Progress Tracking",
    ],
    popular: false,
  },
  {
    id: "arabic-days3",
    name: "3 Days a Week",
    price: LANGUAGE_PRICES[1],
    period: "/month",
    description: "Most popular balanced track for Quranic & spoken Arabic progress.",
    features: [
      "3 Days / Week (30 mins per session)",
      "Live 1-on-1 Interactive Arabic Classes",
      "Quranic & Conversational Arabic Fluency",
      "Core Grammar (Nahu & Sarf) Basics",
      "Choice of Male or Female Teacher",
      "Regular Progress Reports & Feedback",
    ],
    popular: true,
  },
  {
    id: "arabic-days5",
    name: "5 Days a Week",
    price: LANGUAGE_PRICES[2],
    period: "/month",
    description: "Intensive daily immersion for rapid Arabic reading & comprehension.",
    features: [
      "5 Days / Week (Monday to Friday)",
      "30 Minutes Daily Live Arabic Session",
      "Accelerated Reading & Conversation",
      "Word-by-Word Quranic Comprehension",
      "Daily Teacher Notes & Feedback",
      "Comprehensive Grammar & Vocabulary",
    ],
    popular: false,
  },
];

export function buildQuranPlans(
  dict: any,
  baseEnrollHref: string,
  currency: Currency = "USD",
): PricingTier[] {
  const prices = getQuranPrices(currency);
  const specs = [
    {
      id: "quran-days2",
      plan: dict?.plans?.days2 || dict?.plans?.group || dict?.plans?.online,
      price: prices[0],
      popular: false,
    },
    {
      id: "quran-days3",
      plan: dict?.plans?.days3 || dict?.plans?.private,
      price: prices[1],
      popular: true,
    },
    {
      id: "quran-days5",
      plan: dict?.plans?.days5 || dict?.plans?.weekend || dict?.plans?.weekend_morning,
      price: prices[2],
      popular: false,
    },
  ];

  return specs
    .filter((item) => item.plan && item.plan.name)
    .map((item) => ({
      id: item.id,
      name: item.plan.name,
      price: item.price,
      period: item.plan.period || dict?.perMonth || "/month",
      description: item.plan.description || "",
      features: Array.isArray(item.plan.features) ? item.plan.features : [],
      popular: item.popular,
      enrollHref: baseEnrollHref,
    }));
}

export function buildLanguagePlans(
  dict: any,
  language: LanguageTrack,
  enrollPath: string,
  currency: Currency = "USD",
): PricingTier[] {
  const prices = getLanguagePrices(currency, language);
  const defaults = language === "urdu" ? DEFAULT_URDU_PLANS : DEFAULT_ARABIC_PLANS;
  const dictTrack = dict?.languagePlans?.[language];
  const keys = ["days2", "days3", "days5"] as const;
  const [pathOnly, hash] = enrollPath.split("#");
  const querySeparator = pathOnly.includes("?") ? "&" : "?";
  const enrollHref = `${pathOnly}${querySeparator}program=${language}${hash ? `#${hash}` : ""}`;

  return defaults.map((fallback, index) => {
    const override = dictTrack?.[keys[index]];
    return {
      id: fallback.id,
      name: override?.name || fallback.name,
      price: prices[index],
      period: override?.period || fallback.period,
      description: override?.description || fallback.description,
      features:
        Array.isArray(override?.features) && override.features.length > 0
          ? override.features
          : fallback.features,
      popular: fallback.popular,
      enrollHref,
    };
  });
}
