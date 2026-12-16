import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-uk", {
    title: "Online Quran Classes UK",
    description:
      "Live 1-on-1 online Quran classes for families in the UK, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in GMT/BST. Start a free 3-day trial.",
    path: "/online-quran-classes-uk",
    keywords: [
      "online Quran classes UK",
      "Quran teacher UK",
      "online Quran classes for kids UK",
      "female Quran teacher UK",
      "online Hifz classes UK",
      "Quran classes London",
      "Al Kahaf Academy",
    ],
  });
}

const UK_FAQS = [
  {
    question: "What time are online Quran classes in the UK?",
    answer:
      "Classes are scheduled in UK local time, so your slot stays the same for your family all year round, including when the clocks change between GMT in winter and BST (British Summer Time) in summer. Most UK families choose after-school slots between 3:30pm and 7:00pm, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in the UK?",
    answer:
      "Yes. Girls and sisters in the UK can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in the UK?",
    answer:
      "Plans start from $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in pounds sterling (£ GBP) by bank transfer or card, as well as in USD.",
  },
  {
    question: "Do classes run during UK school holidays and half-term?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. Families can pause, reschedule, or arrange extra revision classes around half-term, the summer holidays, and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new UK student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const UK_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const UK_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (UK time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (UK time)",
    desc: "For working adults, teens revising for GCSEs, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for busy school weeks, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (UK time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

export default async function OnlineQuranClassesUkPage() {
  const dict = await getDictionary();
  const ukCourses = UK_PROGRAM_SLUGS.map((slug) => getCourseBySlug(slug)).filter(
    Boolean,
  );

  return (
    <CountryLandingPage
      countryKey="uk"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes UK"
      path="/online-quran-classes-uk"
      jsonLd={{
        name: "Online Quran Classes UK",
        description:
          "Live 1-on-1 online Quran classes for families in the UK, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in GMT/BST.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in the UK",
        description:
          "Live 1-on-1 Quran lessons for British Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit UK life.",
        badgeText: "For Families Across the UK",
        imageSrc: "/images/mosques/uk.webp",
        imageAlt: "London Central Mosque — Online Quran Classes UK, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On UK Time",
        title: "Built Around British Family Life",
        paragraphs: [
          "Al Kahaf Academy teaches students across the UK (from London and Birmingham to Manchester, Bradford, Leicester and smaller towns) in live 1-on-1 classes that fit around the British school day. Your child learns with one dedicated teacher, at the same UK time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "Because classes are scheduled in UK local time, the clocks going forward or back between GMT and BST never moves your slot. Parents receive monthly progress updates, and every class is open for a parent to observe, so you always know exactly how your child is progressing.",
        ],
        benefitsHeading: "What UK Families Get",
        benefits: [
          "After-school and weekend slots in UK time (GMT/BST), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in pounds sterling (£ GBP) by bank transfer or card",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, UK Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: UK_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      programsSection={{
        eyebrow: "Programmes for UK Learners",
        title: "The Right Programme for Every UK Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager preparing for Hifz alongside GCSEs, or an adult returning to the Quran. There is a structured path, all taught live 1-on-1.",
        courses: ukCourses,
      }}
      faqsSection={{
        badgeText: "UK Families Ask",
        title: "Frequently Asked Questions, UK Classes",
        faqs: UK_FAQS,
      }}
    />
  );
}
