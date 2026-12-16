import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-france", {
    title: "Online Quran Classes France",
    description:
      "Live 1-on-1 online Quran classes for families in France, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    path: "/online-quran-classes-france",
    keywords: [
      "online Quran classes France",
      "Quran teacher France",
      "online Quran classes for kids France",
      "female Quran teacher France",
      "online Hifz classes France",
      "Quran classes Paris",
      "Quran classes Lyon",
      "Al Kahaf Academy",
    ],
  });
}

const FR_FAQS = [
  {
    question: "What time are online Quran classes in France?",
    answer:
      "Classes are scheduled in French local time, CET in winter and CEST in summer, so your slot stays the same for your family all year round, including when the clocks change in March and October. Most French families choose after-school slots between 3:30pm and 7:00pm, with evening and weekend slots also available, 7 days a week. Wednesday afternoons, when many French primary schools finish early, are a popular slot for younger children.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in France?",
    answer:
      "Yes. Girls and sisters in France can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in France?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in euros (€ EUR) by bank transfer or card, as well as in USD.",
  },
  {
    question: "Do classes run during French school holidays?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. French school holidays are organised by zones, so the dates differ between regions, for example, the winter and spring breaks fall in different weeks in Paris, Lyon and Marseille. Families can pause, reschedule, or arrange extra revision classes around their zone's holidays and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new French student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const FR_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const FR_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (French time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Wednesday Afternoons",
    timing: "Flexible Wednesday afternoon slots (French time)",
    desc: "A popular choice for younger children, as many French primary schools finish early on Wednesdays.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (French time)",
    desc: "For working adults, older students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for busy school weeks, including longer Hifz and Tajweed sessions.",
  },
];

export default async function OnlineQuranClassesFrancePage() {
  const dict = await getDictionary();
  const frCourses = FR_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="france"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes France"
      path="/online-quran-classes-france"
      jsonLd={{
        name: "Online Quran Classes France",
        description:
          "Live 1-on-1 online Quran classes for families in France, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in France",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in France, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit French family life.",
        badgeText: "For Families Across France",
        imageSrc: "/images/mosques/france.webp",
        imageAlt: "Grand Mosque of Paris — Online Quran Classes France, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On French Time",
        title: "Built Around French Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across France (from Paris and Lyon to Marseille, Lille, Toulouse and Strasbourg) in live 1-on-1 classes that fit around the French school day. Your child learns with one dedicated teacher, at the same French time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "The French school week has its own rhythm, including early finishes on Wednesday afternoons for many younger children, and our flexible slots are built around it. Whether your child is starting with the Arabic alphabet or working towards Hifz, the same teacher follows their progress week after week. Parents receive monthly progress updates, and every class is open for a parent to observe.",
        ],
        benefitsHeading: "What French Families Get",
        benefits: [
          "After-school, Wednesday-afternoon and weekend slots in French time (CET/CEST), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in euros (€ EUR) by bank transfer or card, as well as in USD",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, French Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: FR_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for French Learners",
        title: "The Right Programme for Every French Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager working towards Hifz, or an adult returning to the Quran. There is a structured path, all taught live 1-on-1.",
        courses: frCourses,
      }}
      faqsSection={{
        badgeText: "French Families Ask",
        title: "Frequently Asked Questions, France Classes",
        faqs: FR_FAQS,
      }}
    />
  );
}
