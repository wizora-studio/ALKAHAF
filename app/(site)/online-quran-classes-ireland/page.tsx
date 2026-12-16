import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-ireland", {
    title: "Online Quran Classes Ireland",
    description:
      "Live 1-on-1 online Quran classes for families in Ireland, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings on Irish time (GMT/IST). Start a free 3-day trial.",
    path: "/online-quran-classes-ireland",
    keywords: [
      "online Quran classes Ireland",
      "Quran teacher Ireland",
      "online Quran classes for kids Ireland",
      "female Quran teacher Ireland",
      "online Hifz classes Ireland",
      "Quran classes Dublin",
      "Quran classes Cork",
      "Al Kahaf Academy",
    ],
  });
}

const IE_FAQS = [
  {
    question: "What time are online Quran classes in Ireland?",
    answer:
      "Classes are scheduled in Irish local time, GMT in winter and IST (Irish Standard Time, one hour ahead) in summer, so your slot stays the same for your family all year round, including when the clocks change in March and October. Most Irish families choose after-school slots between 3:30pm and 7:00pm, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Ireland?",
    answer:
      "Yes. Girls and sisters in Ireland can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in Ireland?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in euros (€ EUR) by bank transfer or card, as well as in USD.",
  },
  {
    question: "Do classes run during Irish school holidays?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. Irish schools break for a long summer holiday from late June to late August, with mid-term breaks in October and February. Families can pause, reschedule, or arrange extra revision classes around the school holidays and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new Irish student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const IE_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const IE_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (Irish time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (Irish time)",
    desc: "For working adults, older students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for busy school weeks, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (Irish time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

export default async function OnlineQuranClassesIrelandPage() {
  const dict = await getDictionary();
  const ieCourses = IE_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="ireland"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Ireland"
      path="/online-quran-classes-ireland"
      jsonLd={{
        name: "Online Quran Classes Ireland",
        description:
          "Live 1-on-1 online Quran classes for families in Ireland, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings on Irish time (GMT/IST).",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in Ireland",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in Ireland, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Irish family life.",
        badgeText: "For Families Across Ireland",
        imageSrc: "/images/mosques/ireland.webp",
        imageAlt: "Islamic Cultural Centre of Ireland Dublin — Online Quran Classes Ireland, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Irish Time",
        title: "Built Around Irish Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across Ireland (from Dublin and Cork to Galway, Limerick and Waterford) in live 1-on-1 classes that fit around the Irish school day. Your child learns with one dedicated teacher, at the same Irish time every week, with lessons in clear English.",
          "Many Irish families tell us the hardest part of Quran learning is finding a qualified teacher locally, especially outside Dublin, and especially a female teacher for daughters. Our live online classes solve that: the same certified teacher every week, at a time that fits around school, homework and family life. Parents receive monthly progress updates, and every class is open for a parent to observe.",
        ],
        benefitsHeading: "What Irish Families Get",
        benefits: [
          "After-school and weekend slots in Irish time (GMT/IST), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in euros (€ EUR) by bank transfer or card, as well as in USD",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Irish Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: IE_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for Irish Learners",
        title: "The Right Programme for Every Irish Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager working towards Hifz, or an adult returning to the Quran. There is a structured path, all taught live 1-on-1.",
        courses: ieCourses,
      }}
      faqsSection={{
        badgeText: "Irish Families Ask",
        title: "Frequently Asked Questions, Irish Classes",
        faqs: IE_FAQS,
      }}
    />
  );
}
