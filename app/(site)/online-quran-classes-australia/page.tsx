import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-australia", {
    title: "Online Quran Classes Australia",
    description:
      "Live 1-on-1 online Quran classes for families in Australia, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across AEST, ACST & AWST. Start a free 3-day trial.",
    path: "/online-quran-classes-australia",
    keywords: [
      "online Quran classes Australia",
      "Quran teacher Australia",
      "online Quran classes for kids Australia",
      "female Quran teacher Australia",
      "online Hifz classes Australia",
      "Quran classes Sydney",
      "Quran classes Melbourne",
      "Al Kahaf Academy",
    ],
  });
}

const AU_FAQS = [
  {
    question: "How do online Quran classes work across Australian time zones?",
    answer:
      "Classes are scheduled in your local Australian time (AEST in Sydney, Melbourne and Brisbane, ACST in Adelaide, and AWST in Perth) so your slot stays the same for your family. Note that Queensland does not observe daylight saving, while New South Wales, Victoria and South Australia do, so we confirm your local time with you whenever the clocks change. Most Australian families choose after-school slots between 3:30pm and 7:00pm local time, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Australia?",
    answer:
      "Yes. Girls and sisters in Australia can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in Australia?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in Australian dollars (AUD) by bank transfer or card, as well as in USD.",
  },
  {
    question: "Do classes run during Australian school holidays and term breaks?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. Because the Australian school year runs from late January, with the long summer holidays in December and January, families can pause, reschedule, or arrange extra revision classes around term breaks, the summer holidays and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new Australian student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const AU_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const AU_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local Australian time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local Australian time)",
    desc: "For working adults, high-school students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for busy school weeks, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local Australian time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

export default async function OnlineQuranClassesAustraliaPage() {
  const dict = await getDictionary();
  const auCourses = AU_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="australia"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Australia"
      path="/online-quran-classes-australia"
      jsonLd={{
        name: "Online Quran Classes Australia",
        description:
          "Live 1-on-1 online Quran classes for families in Australia, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across AEST, ACST & AWST.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in Australia",
        description:
          "Live 1-on-1 Quran lessons for Australian Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life across Australia.",
        badgeText: "For Families Across Australia",
        imageSrc: "/images/mosques/australia.webp",
        imageAlt: "Auburn Gallipoli Mosque Sydney — Online Quran Classes Australia, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Australian Time",
        title: "Built Around Australian Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across Australia (from Sydney and Melbourne to Brisbane, Perth, Adelaide and Canberra) in live 1-on-1 classes that fit around the Australian school day. Your child learns with one dedicated teacher, at the same local time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "Australia spans three time zones, and daylight saving applies in some states but not others, so we schedule every class in your local time and confirm it with you whenever the clocks change. Parents receive monthly progress updates, and every class is open for a parent to observe, so you always know exactly how your child is progressing, from the first Noorani Qaida lesson to Hifz.",
        ],
        benefitsHeading: "What Australian Families Get",
        benefits: [
          "After-school and weekend slots in your local time (AEST, ACST or AWST), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in Australian dollars (AUD) by bank transfer or card, as well as in USD",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Australian Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: AU_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for Australian Learners",
        title: "The Right Programme for Every Australian Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager working towards Hifz alongside their studies, or an adult returning to the Quran. There is a structured path, all taught live 1-on-1.",
        courses: auCourses,
      }}
      faqsSection={{
        badgeText: "Australian Families Ask",
        title: "Frequently Asked Questions, Australia Classes",
        faqs: AU_FAQS,
      }}
    />
  );
}
