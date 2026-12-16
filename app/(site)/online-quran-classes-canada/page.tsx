import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-canada", {
    title: "Online Quran Classes Canada",
    description:
      "Live 1-on-1 online Quran classes for families in Canada, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across PST, MST, CST, EST & Atlantic time. Start a free 3-day trial.",
    path: "/online-quran-classes-canada",
    keywords: [
      "online Quran classes Canada",
      "Quran teacher Canada",
      "online Quran classes for kids Canada",
      "female Quran teacher Canada",
      "online Hifz classes Canada",
      "Quran classes Toronto",
      "Quran classes Vancouver",
      "Al Kahaf Academy",
    ],
  });
}

const CANADA_FAQS = [
  {
    question: "How do online Quran classes work across Canadian time zones?",
    answer:
      "Classes are scheduled in your local Canadian time (Pacific, Mountain, Central, Eastern, Atlantic or Newfoundland time) so your slot stays the same for your family all year round. When the clocks change for daylight saving in March and November, your local class time does not move. Most Canadian families choose after-school slots between 3:30pm and 7:00pm local time, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Canada?",
    answer:
      "Yes. Girls and sisters in Canada can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in Canada?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in Canadian dollars (CAD) by card or bank transfer, as well as in USD. There are no extra currency charges.",
  },
  {
    question: "Do classes run during Canadian school holidays and summer break?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. Families can pause, reschedule, or arrange extra revision classes around the summer break, March break, winter break and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new Canadian student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const CANADA_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const CANADA_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local Canadian time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local Canadian time)",
    desc: "For working adults, high-school students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes that fit around weekend Islamic school, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local Canadian time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

export default async function OnlineQuranClassesCanadaPage() {
  const dict = await getDictionary();
  const canadaCourses = CANADA_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="canada"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Canada"
      path="/online-quran-classes-canada"
      jsonLd={{
        name: "Online Quran Classes Canada",
        description:
          "Live 1-on-1 online Quran classes for families in Canada, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across PST, MST, CST, EST & Atlantic time.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in Canada",
        description:
          "Live 1-on-1 Quran lessons for Canadian Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life in Canada.",
        badgeText: "For Families Across Canada",
        imageSrc: "/images/mosques/canada.webp",
        imageAlt: "Baitun Nur Mosque Calgary — Online Quran Classes Canada, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Canadian Time",
        title: "Built Around Canadian Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across Canada (from Toronto and Vancouver to Montreal, Calgary, Ottawa and Edmonton) in live 1-on-1 classes that fit around the Canadian school day. Your child learns with one dedicated teacher, at the same local time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "Because classes are scheduled in your local time zone, from Pacific time in British Columbia to Newfoundland time in the east, the switch between standard time and daylight saving never moves your slot. Weekend classes also pair well with weekend Islamic school. Many families use our 1-on-1 lessons for the personal attention their child cannot get in a group class. Parents receive monthly progress updates, and every class is open for a parent to observe.",
        ],
        benefitsHeading: "What Canadian Families Get",
        benefits: [
          "After-school and weekend slots in your local Canadian time zone, 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in Canadian dollars (CAD) by card or bank transfer, $30, $40 or $55 a month, no long-term contract",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Canadian Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: CANADA_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for Canadian Learners",
        title: "The Right Programme for Every Canadian Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager balancing Hifz with high school, or an adult returning to the Quran after years away. There is a structured path, all taught live 1-on-1.",
        courses: canadaCourses,
      }}
      faqsSection={{
        badgeText: "Canadian Families Ask",
        title: "Frequently Asked Questions, Canada Classes",
        faqs: CANADA_FAQS,
      }}
    />
  );
}
