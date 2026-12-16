import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import PricingPlans from "@/components/sections/PricingPlans";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-saudi-arabia", {
    title: "Online Quran Classes in Saudi Arabia",
    description:
      "Online Quran classes in Saudi Arabia for kids and adults. Live 1-on-1 Tajweed and Hifz with certified teachers, from 100 SAR/month. Free 3-day trial today.",
    path: "/online-quran-classes-saudi-arabia",
    languages: {
      "en-SA": "https://www.alkahafacademy.com/online-quran-classes-saudi-arabia",
    },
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
}

const SAUDI_FAQS = [
  {
    question: "How much do online Quran classes cost in Saudi Arabia?",
    answer:
      "Monthly 1-on-1 Quran plans in Saudi Arabia are 100 SAR/month for 2 days a week, 130 SAR/month for 3 days a week, and 150 SAR/month for 5 days a week, starting with a completely free 3-day trial. You can pay in Saudi Riyals (SAR) by Visa or Mastercard, international bank transfer, or Remitly, with no hidden fees. Al Kahaf Academy is 100% online, so there is no physical branch to visit.",
  },
  {
    question: "What timings are available for families in Saudi Arabia?",
    answer:
      "All classes follow Arabia Standard Time (AST, UTC+3) year-round. Families across Riyadh, Jeddah, Makkah, Madinah, Dammam, Khobar, Dhahran, Jubail and Tabuk commonly book after-school slots between 3:30 PM and 6:30 PM AST, or evening classes after Maghrib and Isha between 7:00 PM and 10:00 PM AST, 7 days a week, including Friday and Saturday weekends.",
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
    timing: "3:30 PM – 6:30 PM (Saudi time)",
    desc: "Ideal slots right after Saudi & international school finishes, scheduled around Asr prayer time.",
  },
  {
    title: "Evenings After Maghrib / Isha",
    timing: "7:00 PM – 10:00 PM (Saudi time)",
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

const SAUDI_EXTRA_SECTIONS = (
  <>
    {/* Key Takeaways */}
    <section className="py-14 bg-white border-b border-[#EAE3D6]">
      <div className="max-w-4xl mx-auto px-5 sm:px-10">
        <div className="bg-[#FAF7F2] rounded-3xl p-7 sm:p-8 border border-[#C5A059]/40 space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
            Key Takeaways
          </div>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 text-sm sm:text-base text-[#2D1C13] font-medium">
              <span className="text-[#C5A059] font-bold">✓</span>
              <span>
                Classes run on Saudi time (AST, UTC+3), including Friday and
                Saturday weekends, so school and prayer times never clash with
                Quran class.
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm sm:text-base text-[#2D1C13] font-medium">
              <span className="text-[#C5A059] font-bold">✓</span>
              <span>
                Every lesson is live and 1-on-1 with a certified teacher, and
                sisters and young girls can learn with a certified female
                teacher.
              </span>
            </li>
            <li className="flex items-start gap-3 text-sm sm:text-base text-[#2D1C13] font-medium">
              <span className="text-[#C5A059] font-bold">✓</span>
              <span>
                Plans are 100, 130 or 150 SAR a month, and every new student
                starts with a free 3-day trial before paying anything.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    {/* Weekly Schedule in Saudi Time (AST) */}
    <section className="py-14 bg-[#FAF7F2] border-b border-[#EAE3D6]">
      <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-6">
        <div className="space-y-3">
          <h2 className="text-3xl font-serif font-bold text-[#2D1C13]">
            Your Week in Saudi Time (AST)
          </h2>
          <p className="text-[#5C4A3E] text-base leading-relaxed">
            Saudi Arabia follows a Sunday to Thursday workweek, and Arabia
            Standard Time (AST, UTC+3) all year. There is no daylight saving,
            so your class time never shifts.
          </p>
        </div>
        <div className="overflow-x-auto rounded-3xl border border-[#E8DFCF] bg-white">
          <table className="w-full text-left text-sm sm:text-base">
            <thead>
              <tr className="bg-[#FAF5EC] text-[#2D1C13]">
                <th className="px-5 py-3.5 font-bold">Days</th>
                <th className="px-5 py-3.5 font-bold">Best Slots (AST)</th>
                <th className="px-5 py-3.5 font-bold">Good For</th>
              </tr>
            </thead>
            <tbody className="text-[#5C4A3E]">
              <tr className="border-t border-[#EFE8DA]">
                <td className="px-5 py-3.5 font-bold text-[#2D1C13]">
                  Sunday to Thursday
                </td>
                <td className="px-5 py-3.5">3:30 PM - 6:30 PM</td>
                <td className="px-5 py-3.5">After-school slots, around Asr</td>
              </tr>
              <tr className="border-t border-[#EFE8DA]">
                <td className="px-5 py-3.5 font-bold text-[#2D1C13]">
                  Sunday to Thursday
                </td>
                <td className="px-5 py-3.5">7:00 PM - 10:00 PM</td>
                <td className="px-5 py-3.5">
                  Evening after Maghrib and Isha
                </td>
              </tr>
              <tr className="border-t border-[#EFE8DA]">
                <td className="px-5 py-3.5 font-bold text-[#2D1C13]">
                  Friday and Saturday
                </td>
                <td className="px-5 py-3.5">Flexible slots all day</td>
                <td className="px-5 py-3.5">
                  Saudi weekend, Hifz and Tajweed revision
                </td>
              </tr>
              <tr className="border-t border-[#EFE8DA]">
                <td className="px-5 py-3.5 font-bold text-[#2D1C13]">
                  Morning
                </td>
                <td className="px-5 py-3.5">Flexible early slots</td>
                <td className="px-5 py-3.5">
                  Fajr and morning revision for adults and homeschoolers
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    {/* Common Mistakes and Fixes */}
    <section className="py-14 bg-white border-b border-[#EAE3D6]">
      <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-6">
        <h2 className="text-3xl font-serif font-bold text-[#2D1C13]">
          4 Common Mistakes Saudi Families Make (and How to Fix Them)
        </h2>
        <div className="space-y-4">
          <div className="bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] space-y-1.5">
            <p className="font-bold text-[#2D1C13]">
              Mistake: Booking class times that follow Pakistan or UK time
              instead of Saudi time.
            </p>
            <p className="text-[#5C4A3E] leading-relaxed">
              Fix: Book every slot in AST, so school, prayer and family time
              never clash.
            </p>
          </div>
          <div className="bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] space-y-1.5">
            <p className="font-bold text-[#2D1C13]">
              Mistake: Putting a child in a group class where the teacher
              cannot hear every mistake.
            </p>
            <p className="text-[#5C4A3E] leading-relaxed">
              Fix: Choose live 1-on-1 lessons, so the teacher corrects every
              letter in every lesson.
            </p>
          </div>
          <div className="bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] space-y-1.5">
            <p className="font-bold text-[#2D1C13]">
              Mistake: Starting Hifz before the child can read with Tajweed.
            </p>
            <p className="text-[#5C4A3E] leading-relaxed">
              Fix: Build reading first with Noorani Qaida and Tajweed, then
              start memorization with a teacher.
            </p>
          </div>
          <div className="bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] space-y-1.5">
            <p className="font-bold text-[#2D1C13]">
              Mistake: Practising only in class and never revising at home.
            </p>
            <p className="text-[#5C4A3E] leading-relaxed">
              Fix: Keep 10 to 15 minutes of daily revision at home: new
              lesson, recent revision, old revision.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* Helpful Guides */}
    <section className="py-14 bg-[#FAF7F2] border-b border-[#EAE3D6]">
      <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-6">
        <h2 className="text-3xl font-serif font-bold text-[#2D1C13]">
          Helpful Guides for Saudi Families
        </h2>
        <div className="grid sm:grid-cols-3 gap-5">
          <Link
            href="/blog/how-to-teach-quran-to-kids-at-home"
            className="bg-white rounded-2xl p-6 border border-[#EAE3D6] hover:border-[#C5A059] transition-colors space-y-2"
          >
            <h3 className="text-lg font-serif font-bold text-[#2D1C13]">
              How to Teach Quran to Kids at Home
            </h3>
            <p className="text-sm text-[#5C4A3E] leading-relaxed">
              A practical daily routine for parents, with 15 focused minutes
              a day.
            </p>
          </Link>
          <Link
            href="/blog/tajweed-rules-for-beginners"
            className="bg-white rounded-2xl p-6 border border-[#EAE3D6] hover:border-[#C5A059] transition-colors space-y-2"
          >
            <h3 className="text-lg font-serif font-bold text-[#2D1C13]">
              Tajweed Rules for Beginners
            </h3>
            <p className="text-sm text-[#5C4A3E] leading-relaxed">
              A simple list to start reading correctly, one rule at a time.
            </p>
          </Link>
          <Link
            href="/blog/how-long-to-memorize-quran"
            className="bg-white rounded-2xl p-6 border border-[#EAE3D6] hover:border-[#C5A059] transition-colors space-y-2"
          >
            <h3 className="text-lg font-serif font-bold text-[#2D1C13]">
              How Long Does It Take to Memorize the Quran?
            </h3>
            <p className="text-sm text-[#5C4A3E] leading-relaxed">
              Realistic Hifz timelines for school-going children and busy
              adults.
            </p>
          </Link>
        </div>
        <p className="text-center text-[#5C4A3E] leading-relaxed">
          Try a free 3-day trial first and meet your teacher before you pay
          anything. Pick a Saudi time slot that suits your family and start
          this week.
        </p>
        <div className="text-center">
          <Link
            href="/free-trial"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-[#9F7A38] hover:bg-[#2D1C13] transition-colors"
          >
            Book 3-Day Free Trial
          </Link>
        </div>
      </div>
    </section>
  </>
);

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
          "Live 1-on-1 online Quran classes for families in Saudi Arabia, Noorani Qaida, Tajweed & Hifz with certified male & female teachers. Monthly plans: 100 SAR (2 days), 130 SAR (3 days), 150 SAR (5 days).",
        price: "100",
        priceCurrency: "SAR",
      }}
      hero={{
        title: "Online Quran Classes in Saudi Arabia",
        description:
          "Live 1-on-1 Quran lessons for families across Riyadh, Jeddah, Makkah, Madinah, Dammam & Khobar, Noorani Qaida, Tajweed and Hifz with certified male & female teachers in local Saudi time (AST), starting from 100 SAR/month.",
        badgeText: "For Families Across Saudi Arabia (KSA)",
        imageSrc: "/images/mosques/saudi-arabia.webp",
        imageAlt: "Grand Mosque courtyard in Saudi Arabia, Online Quran Classes Saudi Arabia, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Saudi SAR Plans", href: "#saudi-pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Saudi Time (AST)",
        title: "Built Around Family Life in Saudi Arabia",
        paragraphs: [
          "Online Quran classes in Saudi Arabia from Al Kahaf Academy serve Muslim families across the Kingdom, including Riyadh, Jeddah, Makkah, Madinah, Dammam, Al Khobar, Dhahran, Jubail, Yanbu, Taif, Tabuk and Abha, with structured 1-on-1 live Quran classes from the comfort of home. Whether your children attend an international school (British, American, Pakistani, or Indian) or a local Saudi school, your dedicated teacher follows a consistent schedule in Arabia Standard Time (AST) with respectful timing around daily Salah.",
          "Our Saudi Arabia monthly tuition is simple, affordable, and transparent in Saudi Riyals: 100 SAR/month for 2 days per week, 130 SAR/month for 3 days per week, and 150 SAR/month for 5 days per week. Classes are taught live in English, Urdu, or Arabic by vetted male Qaris and female Qariahs/Hafizas, with regular monthly progress reports for parents.",
        ],
        benefitsHeading: "What Families in Saudi Arabia Get",
        benefits: [
          "Transparent Saudi Riyal (SAR) monthly tuition: 100 SAR (2 days), 130 SAR (3 days), or 150 SAR (5 days)",
          "Flexible slots in Saudi Arabia Time (AST, UTC+3), including Friday–Saturday weekends and post-Maghrib/Isha hours",
          "Certified male & female teachers (Qariahs & Hafizas available for sisters and young girls)",
          "Fluent instruction in English, Urdu, and Arabic for both expat and local families across KSA",
          "Free 3-day live 1-on-1 trial before enrolling, with easy SAR payment and sibling discounts",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Saudi Time (AST)",
        priceText: "From SAR 100/month",
        priceNote: "2 Days: 100 SAR • 3 Days: 130 SAR • 5 Days: 150 SAR • 3-Day Free Trial",
        slots: SAUDI_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      pricingSection={
        <div id="saudi-pricing">
          <PricingPlans dict={dict.pricing} forcedCurrency="SAR" />
        </div>
      }
      extraSections={SAUDI_EXTRA_SECTIONS}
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
