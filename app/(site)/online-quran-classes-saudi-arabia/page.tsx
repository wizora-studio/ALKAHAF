import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import PricingPlans from "@/components/sections/PricingPlans";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Online Quran Classes Saudi Arabia (SAR 120–200/mo)",
  description:
    "Live 1-on-1 online Quran classes for families in Saudi Arabia (Riyadh, Jeddah, Dammam, Makkah & Madinah). Noorani Qaida, Tajweed & Hifz with certified male & female teachers. Plans from 120 SAR/month with a free 3-day trial.",
  path: "/online-quran-classes-saudi-arabia",
  keywords: [
    "online Quran classes Saudi Arabia",
    "online Quran teacher Riyadh",
    "online Quran teacher Jeddah",
    "Quran classes Dammam Khobar",
    "female Quran teacher Saudi Arabia",
    "online Hifz classes Saudi Arabia",
    "Quran tuition Saudi Riyal SAR",
    "Al Kahaf Academy",
  ],
});

const SAUDI_FAQS = [
  {
    question: "How much do online Quran classes cost in Saudi Arabia?",
    answer:
      "Monthly 1-on-1 Quran plans in Saudi Arabia are 120 SAR/month for 2 days a week, 170 SAR/month for 3 days a week, and 200 SAR/month for 5 days a week — starting with a completely free 3-day trial. You can pay conveniently in Saudi Riyals (SAR) via bank transfer or card with no hidden fees.",
  },
  {
    question: "What timings are available for families in Saudi Arabia?",
    answer:
      "All classes follow Arabia Standard Time (AST, UTC+3) year-round. Families across Riyadh, Jeddah, Makkah, Madinah, Dammam, Khobar, and Jubail commonly book after-school slots between 2:30 PM and 6:30 PM AST, or evening classes after Maghrib and Isha between 7:00 PM and 10:30 PM AST — 7 days a week, including Friday and Saturday weekends.",
  },
  {
    question: "Can sisters and daughters learn with a female Quran teacher in KSA?",
    answer:
      "Yes. Sisters and young girls across Saudi Arabia can request a certified female Quran teacher (Qariah or Hafiza) for every lesson. All classes are private 1-on-1 sessions, and parents are welcome to observe at any time.",
  },
  {
    question: "Do you teach both expatriate and Arabic-speaking families in Saudi Arabia?",
    answer:
      "Yes. Our certified teachers teach smoothly in English, Urdu, and Arabic. Expatriate families in international schools (British, American, Pakistani, and Indian curricula) love our clear English and Urdu instruction alongside authentic Arabic Tajweed and Hifz.",
  },
  {
    question: "Is there a free trial before paying in Saudi Riyals?",
    answer:
      "Yes. Every new student in Saudi Arabia receives a free 3-day trial (30-minute live 1-on-1 sessions) before choosing a monthly plan. No payment or card details are required to start your trial.",
  },
];

const SAUDI_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const SAUDI_TIMINGS = [
  {
    title: "After School (AST)",
    timing: "2:30 PM – 6:30 PM (Saudi time)",
    desc: "Ideal slots right after Saudi & international school finishes, scheduled around Asr prayer time.",
  },
  {
    title: "Evenings After Maghrib / Isha",
    timing: "7:00 PM – 10:30 PM (Saudi time)",
    desc: "Calm evening sessions for children, university students, and working professionals across KSA.",
  },
  {
    title: "Saudi Weekend (Fri & Sat)",
    timing: "Friday & Saturday, flexible slots",
    desc: "Dedicated weekend slots tailored to the Saudi Friday–Saturday weekend for Hifz & Tajweed revision.",
  },
  {
    title: "Morning & Fajr Slots",
    timing: "Flexible early morning slots (AST)",
    desc: "Popular for adult Hifz memorization, homeschoolers, and sisters free during the morning.",
  },
];

export default async function OnlineQuranClassesSaudiArabiaPage() {
  const dict = await getDictionary();
  const saudiCourses = SAUDI_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="saudi"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Saudi Arabia"
      path="/online-quran-classes-saudi-arabia"
      jsonLd={{
        name: "Online Quran Classes Saudi Arabia",
        description:
          "Live 1-on-1 online Quran classes for families in Saudi Arabia, Noorani Qaida, Tajweed & Hifz with certified male & female teachers. Monthly plans: 120 SAR (2 days), 170 SAR (3 days), 200 SAR (5 days).",
        price: "120",
        priceCurrency: "SAR",
      }}
      hero={{
        title: "Online Quran Classes in Saudi Arabia",
        description:
          "Live 1-on-1 Quran lessons for families across Riyadh, Jeddah, Makkah, Madinah, Dammam & Khobar — Noorani Qaida, Tajweed and Hifz with certified male & female teachers in local Saudi time (AST), starting from 120 SAR/month.",
        badgeText: "For Families Across Saudi Arabia (KSA)",
        imageSrc: "/images/mosques/saudi-arabia.webp",
        imageAlt: "Grand Mosque courtyard in Saudi Arabia — Online Quran Classes Saudi Arabia, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Saudi SAR Plans", href: "#saudi-pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Saudi Time (AST)",
        title: "Built Around Family Life in Saudi Arabia",
        paragraphs: [
          "Al Kahaf Academy serves Muslim families across the Kingdom of Saudi Arabia — including Riyadh, Jeddah, Makkah, Madinah, Dammam, Al Khobar, Jubail, Yanbu, Taif, and Abha — with structured 1-on-1 live Quran classes from the comfort of home. Whether your children attend an international school (British, American, Pakistani, or Indian) or a local Saudi school, your dedicated teacher follows a consistent schedule in Arabia Standard Time (AST) with respectful timing around daily Salah.",
          "Our Saudi Arabia monthly tuition is simple, affordable, and transparent in Saudi Riyals: 120 SAR/month for 2 days per week, 170 SAR/month for 3 days per week, and 200 SAR/month for 5 days per week. Classes are taught live in English, Urdu, or Arabic by vetted male Qaris and female Qariahs/Hafizas, with regular monthly progress reports for parents.",
        ],
        benefitsHeading: "What Families in Saudi Arabia Get",
        benefits: [
          "Transparent Saudi Riyal (SAR) monthly tuition: 120 SAR (2 days), 170 SAR (3 days), or 200 SAR (5 days)",
          "Flexible slots in Saudi Arabia Time (AST, UTC+3), including Friday–Saturday weekends and post-Maghrib/Isha hours",
          "Certified male & female teachers (Qariahs & Hafizas available for sisters and young girls)",
          "Fluent instruction in English, Urdu, and Arabic for both expat and local families across KSA",
          "Free 3-day live 1-on-1 trial before enrolling, with easy SAR payment and sibling discounts",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Saudi Time (AST)",
        priceText: "From SAR 120/month",
        priceNote: "2 Days: 120 SAR • 3 Days: 170 SAR • 5 Days: 200 SAR • 3-Day Free Trial",
        slots: SAUDI_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      pricingSection={
        <div id="saudi-pricing">
          <PricingPlans dict={dict.pricing} forcedCurrency="SAR" />
        </div>
      }
      programsSection={{
        eyebrow: "Programmes for Saudi Arabia Learners",
        title: "The Right Programme for Every Student in KSA",
        description:
          "From a child taking first steps in Noorani Qaida in Riyadh or Jeddah to dedicated Hifz-ul-Quran or applied Tajweed mastery, every student receives a tailored 1-on-1 path.",
        courses: saudiCourses,
      }}
      faqsSection={{
        badgeText: "Saudi Arabia Families Ask",
        title: "Frequently Asked Questions, Saudi Arabia Classes",
        faqs: SAUDI_FAQS,
      }}
    />
  );
}
