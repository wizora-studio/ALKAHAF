import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-usa", {
    title: "Online Quran Classes USA",
    description:
      "Live 1-on-1 online Quran classes for families in the USA, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across EST, CST, MST & PST. Start a free 3-day trial.",
    path: "/online-quran-classes-usa",
    keywords: [
      "online Quran classes USA",
      "Quran teacher USA",
      "online Quran classes for kids USA",
      "female Quran teacher USA",
      "online Hifz classes USA",
      "Quran classes New York",
      "Quran classes Houston",
      "Al Kahaf Academy",
    ],
  });
}

const USA_FAQS = [
  {
    question: "How do online Quran classes work across US time zones?",
    answer:
      "Classes are scheduled in your local US time (Eastern, Central, Mountain or Pacific) so your slot stays the same for your family all year round. When the clocks change for daylight saving in March and November, your local class time does not move. Most American families choose after-school slots between 3:30pm and 7:00pm local time, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in the USA?",
    answer:
      "Yes. Girls and sisters in the USA can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in the USA?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You pay in US dollars by card or bank transfer. There are no extra currency charges.",
  },
  {
    question: "Do classes run during US school holidays and summer break?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. Families can pause, reschedule, or arrange extra revision classes around the summer break, winter break, spring break and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new US student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const USA_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const USA_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local US time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local US time)",
    desc: "For working adults, high-school students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes that fit around weekend Islamic school, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local US time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

export default async function OnlineQuranClassesUsaPage() {
  const dict = await getDictionary();
  const usaCourses = USA_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="usa"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes USA"
      path="/online-quran-classes-usa"
      jsonLd={{
        name: "Online Quran Classes USA",
        description:
          "Live 1-on-1 online Quran classes for families in the USA, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across EST, CST, MST & PST.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in the USA",
        description:
          "Live 1-on-1 Quran lessons for American Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life in the United States.",
        badgeText: "For Families Across the USA",
        imageSrc: "/images/mosques/usa.webp",
        imageAlt: "Islamic Center of America — Online Quran Classes USA, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On US Time",
        title: "Built Around American Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across the United States (from New York and New Jersey to Houston, Chicago, Dearborn, Los Angeles, Atlanta and Dallas) in live 1-on-1 classes that fit around the American school day. Your child learns with one dedicated teacher, at the same local time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "Because classes are scheduled in your local time zone, the switch between standard time and daylight saving never moves your slot. Weekend classes also pair well with weekend Islamic school. Many families use our 1-on-1 lessons for the personal attention their child cannot get in a group class. Parents receive monthly progress updates, and every class is open for a parent to observe.",
        ],
        benefitsHeading: "What US Families Get",
        benefits: [
          "After-school and weekend slots in your local US time zone (EST, CST, MST or PST), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Simple USD pricing, $30, $40 or $55 a month, no long-term contract",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, US Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: USA_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for US Learners",
        title: "The Right Programme for Every US Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager balancing Hifz with high school, or an adult returning to the Quran after years away. There is a structured path, all taught live 1-on-1.",
        courses: usaCourses,
      }}
      faqsSection={{
        badgeText: "US Families Ask",
        title: "Frequently Asked Questions, US Classes",
        faqs: USA_FAQS,
      }}
    />
  );
}
