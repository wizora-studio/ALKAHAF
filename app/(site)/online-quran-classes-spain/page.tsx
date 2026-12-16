import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-spain", {
    title: "Online Quran Classes Spain",
    description:
      "Live 1-on-1 online Quran classes for families in Spain, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    path: "/online-quran-classes-spain",
    keywords: [
      "online Quran classes Spain",
      "Quran teacher Spain",
      "online Quran classes for kids Spain",
      "female Quran teacher Spain",
      "online Hifz classes Spain",
      "Quran classes Madrid",
      "Quran classes Barcelona",
      "Al Kahaf Academy",
    ],
  });
}

const ES_FAQS = [
  {
    question: "What time are online Quran classes in Spain?",
    answer:
      "Classes are scheduled in Spanish local time, CET in winter and CEST in summer, so your slot stays the same for your family all year round, including when the clocks change in March and October. Most Spanish families choose after-school slots between 4:00pm and 7:30pm, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Spain?",
    answer:
      "Yes. Girls and sisters in Spain can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in Spain?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in euros (€ EUR) by bank transfer or card, as well as in USD.",
  },
  {
    question: "Do classes run during Spanish school holidays?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. Spanish schools break for a long summer holiday from late June to early September, plus the Easter (Semana Santa) break. Families can pause, reschedule, or arrange extra revision classes around the school holidays and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new Spanish student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const ES_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const ES_TIMINGS = [
  {
    title: "After School",
    timing: "4:00 PM – 7:30 PM (Spanish time)",
    desc: "The most popular slots for school-age children, after the Spanish school day and the afternoon break, before dinner.",
  },
  {
    title: "Evenings",
    timing: "7:30 PM – 10:00 PM (Spanish time)",
    desc: "For working adults, older students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for busy school weeks, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (Spanish time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

export default async function OnlineQuranClassesSpainPage() {
  const dict = await getDictionary();
  const esCourses = ES_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="spain"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Spain"
      path="/online-quran-classes-spain"
      jsonLd={{
        name: "Online Quran Classes Spain",
        description:
          "Live 1-on-1 online Quran classes for families in Spain, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in Spain",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in Spain, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Spanish family life.",
        badgeText: "For Families Across Spain",
        imageSrc: "/images/mosques/spain.webp",
        imageAlt: "Mezquita Mayor de Granada — Online Quran Classes Spain, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Spanish Time",
        title: "Built Around Spanish Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across Spain (from Madrid and Barcelona to Valencia, Seville, Zaragoza and Malaga) in live 1-on-1 classes that fit around the Spanish school day. Your child learns with one dedicated teacher, at the same Spanish time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "Many Spanish families tell us the hardest part of Quran learning is finding a qualified teacher locally, especially outside Madrid and Barcelona, and especially a female teacher for daughters. Our live online classes solve that: the same certified teacher every week, at a time that fits around school, homework and family life. Parents receive monthly progress updates, and every class is open for a parent to observe.",
        ],
        benefitsHeading: "What Spanish Families Get",
        benefits: [
          "After-school and weekend slots in Spanish time (CET/CEST), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in euros (€ EUR) by bank transfer or card, as well as in USD",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Spanish Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: ES_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for Spanish Learners",
        title: "The Right Programme for Every Spanish Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager working towards Hifz, or an adult returning to the Quran. There is a structured path, all taught live 1-on-1.",
        courses: esCourses,
      }}
      faqsSection={{
        badgeText: "Spanish Families Ask",
        title: "Frequently Asked Questions, Spanish Classes",
        faqs: ES_FAQS,
      }}
    />
  );
}
