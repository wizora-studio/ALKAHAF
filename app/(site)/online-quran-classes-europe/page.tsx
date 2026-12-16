import React from "react";
import type { Metadata } from "next";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";
import type { CountryKey } from "@/components/ui/country-visuals";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-europe", {
    title: "Online Quran Classes Europe",
    description:
      "Live 1-on-1 online Quran classes for families across Europe, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    path: "/online-quran-classes-europe",
    keywords: [
      "online Quran classes Europe",
      "Quran teacher Europe",
      "online Quran classes for kids Europe",
      "female Quran teacher Europe",
      "online Hifz classes Europe",
      "Quran classes Germany",
      "Quran classes France",
      "Al Kahaf Academy",
    ],
  });
}

const EU_FAQS = [
  {
    question: "How do online Quran classes work across European time zones?",
    answer:
      "Most of continental Europe runs on CET in winter and CEST in summer, so classes are scheduled in your local European time and your slot stays the same when the clocks change. Families in the UK and Ireland follow GMT/BST instead. See our dedicated UK page for those timings. Most European families choose after-school slots between 3:30pm and 7:00pm local time, with evening and weekend slots also available, 7 days a week.",
  },
  {
    question: "Which European countries do you teach in?",
    answer:
      "We teach students right across Europe, including Germany, France, the Netherlands, Spain, Italy, Sweden, Norway, Denmark, Belgium, Switzerland and Austria. Dedicated pages with local timings are available for Germany, France, the Netherlands, Ireland, Spain and Italy, and for the UK. If your country is not listed, your classes are still scheduled in your local time. Just tell us your city when you book the free trial.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Europe?",
    answer:
      "Yes. Girls and sisters in Europe can request a certified female teacher (Qariah or Hafiza) for every class. All lessons are live 1-on-1 and private, and parents are welcome to observe any session.",
  },
  {
    question: "How much do online Quran classes cost in Europe?",
    answer:
      "Plans are $30/month for 2 days a week, $40/month for 3 days, and $55/month for 5 days, with a free 3-day trial first. You can pay in euros (€ EUR) by bank transfer or card, as well as in USD.",
  },
  {
    question: "Do classes run during European school holidays?",
    answer:
      "Yes, classes run all year, and your schedule is flexible. School holiday dates differ across Europe (for example, summer holidays fall in different months in Germany and France) so families can pause, reschedule, or arrange extra revision classes around their local holidays and Ramadan. Just message your coordinator in advance.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new European student starts with a free 30-minute live trial class with a qualified teacher. It checks the student's current level, lets your child meet the teacher, and agrees the best days and times, with no payment taken.",
  },
];

const EU_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const EU_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local European time)",
    desc: "The most popular slots for school-age children, straight after school, before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local European time)",
    desc: "For working adults, older students, and families who prefer a later slot.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for busy school weeks, including longer Hifz and Tajweed sessions.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local European time)",
    desc: "For homeschooling families, younger children, and adults free during the day.",
  },
];

const EU_COUNTRY_PAGES: {
  countryKey: CountryKey;
  name: string;
  href: string;
  desc: string;
}[] = [
  {
    countryKey: "uk",
    name: "United Kingdom",
    href: "/online-quran-classes-uk",
    desc: "After-school classes on UK time (GMT/BST) for families in London, Birmingham, Manchester and across the UK.",
  },
  {
    countryKey: "germany",
    name: "Germany",
    href: "/online-quran-classes-germany",
    desc: "Classes on German time (CET/CEST) for families in Berlin, Hamburg, Munich, Frankfurt and across Germany.",
  },
  {
    countryKey: "france",
    name: "France",
    href: "/online-quran-classes-france",
    desc: "Classes on French time (CET/CEST) for families in Paris, Lyon, Marseille, Lille and across France.",
  },
  {
    countryKey: "netherlands",
    name: "Netherlands",
    href: "/online-quran-classes-netherlands",
    desc: "Classes on Dutch time (CET/CEST) for families in Amsterdam, Rotterdam, Utrecht, The Hague and across the Netherlands.",
  },
  {
    countryKey: "ireland",
    name: "Ireland",
    href: "/online-quran-classes-ireland",
    desc: "Classes on Irish time (GMT/IST) for families in Dublin, Cork, Galway, Limerick and across Ireland.",
  },
  {
    countryKey: "spain",
    name: "Spain",
    href: "/online-quran-classes-spain",
    desc: "Classes on Spanish time (CET/CEST) for families in Madrid, Barcelona, Valencia, Seville and across Spain.",
  },
  {
    countryKey: "italy",
    name: "Italy",
    href: "/online-quran-classes-italy",
    desc: "Classes on Italian time (CET/CEST) for families in Rome, Milan, Naples, Turin and across Italy.",
  },
];

export default async function OnlineQuranClassesEuropePage() {
  const dict = await getDictionary();
  const euCourses = EU_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="europe"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Europe"
      path="/online-quran-classes-europe"
      jsonLd={{
        name: "Online Quran Classes Europe",
        description:
          "Live 1-on-1 online Quran classes for families across Europe, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST.",
        price: "25",
      }}
      hero={{
        title: "Online Quran Classes in Europe",
        description:
          "Live 1-on-1 Quran lessons for Muslim families across Europe, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit European life.",
        badgeText: "For Families Across Europe",
        imageSrc: "/images/mosques/europe.webp",
        imageAlt: "Grand Mosque of Strasbourg — Online Quran Classes Europe, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On European Time",
        title: "One Academy for Families Across Europe",
        paragraphs: [
          "Al Kahaf Academy teaches students across Europe (from Germany and France to the Netherlands, Spain, Italy, Sweden, Norway, Denmark, Belgium, Switzerland and Austria) in live 1-on-1 classes that fit around the European school day. Your child learns with one dedicated teacher, at the same local time every week, with lessons in clear English (and Urdu or Arabic where the family prefers).",
          "Most of continental Europe shares one time zone (CET in winter, CEST in summer) so families moving between European countries keep the same class rhythm. Parents receive monthly progress updates, and every class is open for a parent to observe, so you always know exactly how your child is progressing.",
        ],
        benefitsHeading: "What European Families Get",
        benefits: [
          "After-school and weekend slots in your local European time (CET/CEST, or GMT/BST in the UK & Ireland), 7 days a week",
          "Certified male & female teachers, female Qariahs and Hafizas for girls and sisters",
          "A free 30-minute trial class before you enrol, with no payment taken",
          "Monthly progress reports on Tajweed, fluency and memorisation",
          "Pay in euros (€ EUR) by bank transfer or card, as well as in USD",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, European Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: EU_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      countryPagesSection={{
        eyebrow: "Classes in Your Country",
        title: "Find Quran Classes in Your Country",
        description:
          "Dedicated pages with local timings, school-holiday guidance and payment options for the countries where most of our European families live.",
        items: EU_COUNTRY_PAGES,
      }}
      programsSection={{
        eyebrow: "Programmes for European Learners",
        title: "The Right Programme for Every European Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager working towards Hifz, or an adult returning to the Quran. There is a structured path, all taught live 1-on-1.",
        courses: euCourses,
      }}
      faqsSection={{
        badgeText: "European Families Ask",
        title: "Frequently Asked Questions, Europe Classes",
        faqs: EU_FAQS,
      }}
    />
  );
}
