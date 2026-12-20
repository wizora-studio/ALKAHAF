import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import PricingPlans from "@/components/sections/PricingPlans";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-saudi-arabia", {
    title: "Online Quran Classes in Saudi Arabia",
    description:
      "Live 1-on-1 online Quran classes in Saudi Arabia for kids and adults, from SAR 100/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in AST.",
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
      "Plans are SAR 100 a month for 2 days a week, SAR 130 a month for 3 days, and SAR 150 a month for 5 days. Each class is a 30-minute live 1-on-1 session, and every new student starts with a free 3-day trial before paying anything. You pay in Saudi Riyals, and there is no lock-in contract. Al Kahaf Academy is fully online, so there is no branch to visit in the Kingdom.",
  },
  {
    question: "What class times are available in Saudi time?",
    answer:
      "All classes are booked in Arabia Standard Time (AST, UTC+3), which stays the same all year because Saudi Arabia does not change its clocks. On school days, Sunday to Thursday, most families choose after-school slots between 3:30 PM and 6:30 PM, or evening slots after Maghrib and Isha between 7:00 PM and 10:00 PM. Friday and Saturday are the Saudi weekend, and we teach on both days with flexible timings.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Saudi Arabia?",
    answer:
      "Yes. Girls and sisters anywhere in the Kingdom can ask for a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, never in a group with strangers, and parents are welcome to sit in and listen. Many families in Riyadh and Jeddah choose a female teacher for daughters from the first trial class.",
  },
  {
    question: "We are an expat family. Will the teacher understand our child?",
    answer:
      "Yes. A large share of our Saudi students are expat children in international schools, including British, American, Pakistani and Indian curricula. Teachers explain in clear English or Urdu, whichever your child is stronger in, while the Quran itself is read and corrected in Arabic. Your child does not need fluent Arabic to start, and the teacher builds it up lesson by lesson.",
  },
  {
    question: "My child hears Arabic all day. Why does he still need Tajweed classes?",
    answer:
      "Hearing Arabic around you helps with understanding, but reading the Quran correctly is a separate skill. Many children in Saudi Arabia speak some Arabic yet still mix up letters like Seen and Saad, or rush through Madd rules, because nobody has listened to them closely and corrected them. In a 1-on-1 lesson the teacher hears every letter and fixes Makharij mistakes on the spot, which is hard to get in a busy classroom.",
  },
  {
    question: "Do classes continue in Ramadan and during school holidays?",
    answer:
      "Yes, classes run all year. In Ramadan, schools in Saudi Arabia run shorter hours and family evenings revolve around iftar and Taraweeh, so we move lesson times to suit your household, often earlier in the afternoon or after Taraweeh. During Eid breaks and the long summer holiday you can pause, keep the same routine, or add extra revision. Just tell your coordinator before the break.",
  },
  {
    question: "My child already attends a local tahfeez circle. Can we do both?",
    answer:
      "Many families do. A local tahfeez circle at the masjid gives children community, friends and the habit of sitting with the Quran. What it cannot always give is individual correction, because one teacher is listening to many students. Our weekday 1-on-1 lessons fill that gap, and we can plan them around the portion your child is memorising at the circle so the two support each other.",
  },
  {
    question: "Is there a free trial before we pay in Saudi Riyals?",
    answer:
      "Yes. Every new student in Saudi Arabia starts with a free 3-day trial of live 1-on-1 classes. The first lesson checks the student's current level, lets your child meet the teacher, and agrees days and times in Saudi time. No payment and no card details are needed to book the trial.",
  },
];

const SAUDI_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const SAUDI_TIMINGS = [
  {
    title: "After School (AST)",
    timing: "3:30 PM – 6:30 PM (Saudi time)",
    desc: "Sunday to Thursday slots after Saudi and international schools finish, timed around Asr so children can rest, pray and then read.",
  },
  {
    title: "Evenings After Maghrib / Isha",
    timing: "7:00 PM – 10:00 PM (Saudi time)",
    desc: "Quieter evening lessons for older children, university students and working parents across the Kingdom.",
  },
  {
    title: "Saudi Weekend (Fri & Sat)",
    timing: "Friday & Saturday, flexible slots",
    desc: "Weekend classes on the Saudi Friday and Saturday weekend, often used for Hifz revision and catching up the week's portion.",
  },
  {
    title: "Morning & Fajr Slots",
    timing: "Flexible early morning slots (AST)",
    desc: "Early lessons for adult Hifz students, homeschooling families and sisters who prefer to learn before the house wakes up.",
  },
];

const SAUDI_WEEK_ROWS = [
  {
    days: "Sunday to Thursday",
    slot: "3:30 PM – 6:30 PM AST",
    goodFor: "After school, around Asr prayer",
  },
  {
    days: "Sunday to Thursday",
    slot: "7:00 PM – 10:00 PM AST",
    goodFor: "Evening after Maghrib and Isha",
  },
  {
    days: "Friday and Saturday",
    slot: "Flexible slots all day",
    goodFor: "Saudi weekend, Hifz and Tajweed revision",
  },
  {
    days: "Mornings",
    slot: "Flexible early slots AST",
    goodFor: "Fajr revision, adults and homeschoolers",
  },
];

function SaudiExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Saudi Time, All Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Your Week in Arabia Standard Time
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Saudi Arabia keeps one time all year, Arabia Standard Time (AST, UTC+3), with no
              daylight saving to shuffle your schedule. The school and working week runs Sunday to
              Thursday, and Friday and Saturday are the weekend. Every Al Kahaf class is booked in
              AST, so the slot you choose is the slot you keep, in January and in July.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Days</th>
                  <th className="px-5 py-4 font-bold">Popular Slots (AST)</th>
                  <th className="px-5 py-4 font-bold">Good For</th>
                </tr>
              </thead>
              <tbody>
                {SAUDI_WEEK_ROWS.map((row) => (
                  <tr key={row.days + row.slot} className="border-t border-[#EAE3D6] text-[#5C4A3A]">
                    <td className="px-5 py-4 font-semibold text-[#2D1C13]">{row.days}</td>
                    <td className="px-5 py-4">{row.slot}</td>
                    <td className="px-5 py-4">{row.goodFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Prayer times move through the year even though the clock does not. If Maghrib starts
            landing in the middle of your child's lesson, tell us and we will shift the slot so
            class and prayer never fight each other.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              The Saudi School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              School Terms, Ramadan and the Summer Heat
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              The school year in Saudi Arabia runs roughly from August or September to June, with
              breaks for Ramadan and both Eids, and a long summer holiday when the heat makes
              driving children to afternoon classes genuinely hard. Our lessons bend around all of
              it, because they happen at home.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">During Term</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Children come home from Saudi or international school, rest, pray Asr, and read
                with their teacher for 30 minutes. No second trip out into the heat, and homework
                still gets its time.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Ramadan</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                School hours shorten in Ramadan and evenings belong to iftar and Taraweeh. We move
                lessons to the early afternoon or after Taraweeh, and many Hifz students use the
                month to strengthen revision rather than rush new memorisation.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Eid and Summer Breaks</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Pause while the family travels for Eid or flies home for the summer, or keep
                classes going from wherever you are. Expat families often continue lessons through
                the summer so September does not start from zero.
              </p>
            </div>
          </div>
          <p className="mt-8 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            We wrote a full daily routine for families here:{" "}
            <Link
              href="/blog/quran-routine-for-kids-in-saudi-arabia"
              className="font-semibold text-[#9F7A38] underline underline-offset-4"
            >
              Quran routine for kids in Saudi Arabia
            </Link>
            . It shows how a school day, prayer times and a 30-minute class fit together without
            stress.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              An Honest Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Online 1-on-1 or a Local Tahfeez Circle?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Saudi Arabia is full of masjid tahfeez circles, and they do real good. Here is the
              honest difference between a circle and a private online lesson, so you can judge
              what your child needs.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Local Tahfeez Circle</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Correction</td>
                  <td className="px-5 py-4">One teacher hears your child read for the full 30 minutes and corrects every letter.</td>
                  <td className="px-5 py-4">The teacher listens to many students in turn, so each child gets a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Language of explanation</td>
                  <td className="px-5 py-4">English or Urdu explanation for expat children, Arabic reading and correction.</td>
                  <td className="px-5 py-4">Almost always Arabic only, which can leave expat children guessing.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Travel</td>
                  <td className="px-5 py-4">No travel. Class at home, on time, even in peak summer heat.</td>
                  <td className="px-5 py-4">A drive to the masjid and back, several evenings a week.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Private lessons with no classmates. Parents can sit in on any class.</td>
                  <td className="px-5 py-4">Children memorise alongside friends and feel part of the masjid.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace and reporting</td>
                  <td className="px-5 py-4">Your child's own pace, with a monthly progress update sent to parents.</td>
                  <td className="px-5 py-4">The circle moves together, and parents often hear little about progress.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            If your child loves the circle but their Tajweed is not improving, private weekday
            lessons are usually the missing piece. Hear it for yourself in the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Where Our Students Are
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Families We Teach Across the Kingdom
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Our Saudi students are a mix of local families and expats who may live in the Kingdom
              for a few years or a few decades. The academy is online, so the same teacher and the
              same standard reach every city.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Riyadh</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Capital families often book after-school slots before the evening traffic builds.
                Girls can learn with a female teacher through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Jeddah</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Jeddah parents with children in international schools like English explanation with
                proper Arabic correction. See how our{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                is built.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Dammam and Al Khobar</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Eastern Province families, many working in energy and industry, use evening slots
                after Isha and Friday morning revision to keep Hifz steady through busy weeks.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Makkah and Madinah</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Living near the Haramain is a blessing, and parents here still want structured
                reading with correction for their children. Lessons fit around prayer at the
                mosque, not against it.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Cities</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In Tabuk, Abha, Jubail or Yanbu, a good private teacher can be hard to find.
                Children start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and move into Hifz when they are ready.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Hifz Students</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Serious memorisation needs daily listening and revision, Sabaq, Sabaqi and Manzil.
                Our{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                give Saudi students that structure at home.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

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
          "Live 1-on-1 online Quran classes for families in Saudi Arabia, Noorani Qaida, Tajweed and Hifz with certified male and female teachers. Monthly plans: SAR 100 (2 days), SAR 130 (3 days), SAR 150 (5 days).",
        price: "100",
        priceCurrency: "SAR",
      }}
      hero={{
        title: "Online Quran Classes in Saudi Arabia",
        description:
          "Live 1-on-1 Quran lessons for families in Riyadh, Jeddah, Dammam, Al Khobar, Makkah and Madinah. Noorani Qaida, Tajweed and Hifz with certified male and female teachers, in Saudi time, from SAR 100 a month.",
        badgeText: "For Families Across Saudi Arabia (KSA)",
        imageSrc: "/images/mosques/saudi-arabia.png",
        imageAlt: "Grand Mosque courtyard in Saudi Arabia, Online Quran Classes Saudi Arabia, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Saudi SAR Plans", href: "#saudi-pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Saudi Time (AST)",
        title: "Built Around Family Life in Saudi Arabia",
        paragraphs: [
          "Life in Saudi Arabia runs on a rhythm of its own. School and work go from Sunday to Thursday, Friday and Saturday are the weekend, and the day bends around the five prayers. Al Kahaf Academy teaches students across the Kingdom live and 1-on-1 from home, in Arabia Standard Time, so Quran class fits that rhythm instead of fighting it. There is no drive across Riyadh in the afternoon heat and no waiting outside a classroom in Jeddah traffic.",
          "Many of our Saudi students are expat children in international schools, British, American, Pakistani and Indian curricula, whose parents want proper Tajweed and Hifz but cannot find a teacher who explains in English or Urdu. Others are local families whose children hear Arabic all day yet still need someone to listen closely and correct their reading letter by letter. Both get the same thing here: one dedicated teacher who knows the child's level and pace.",
          "Prices are in Saudi Riyals and they are simple. SAR 100 a month for 2 days a week, SAR 130 for 3 days, and SAR 150 for 5 days, each class a 30-minute live session. Every new student starts with a free 3-day trial, and parents receive a monthly progress update so they can see exactly how reading, Tajweed or memorisation is moving.",
          "The year here has its own seasons. Ramadan shortens school hours and fills evenings with iftar and Taraweeh, Eid breaks scatter families to relatives, and the long summer sends many expats home for weeks. Lessons move with you through all of it: earlier in Ramadan, paused over Eid if you travel, or continued from your home country in summer so September does not start again from zero.",
        ],
        benefitsHeading: "What Families in Saudi Arabia Get",
        benefits: [
          "Saudi Riyal pricing with no surprises: SAR 100 (2 days), SAR 130 (3 days) or SAR 150 (5 days) a month",
          "Slots in Arabia Standard Time all year, Sunday to Thursday after school, evenings after Isha, and Friday to Saturday weekends",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "Explanation in English or Urdu for expat children, with reading corrected in Arabic",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates, and flexible pauses around Ramadan, Eid and summer travel",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Saudi Time (AST)",
        priceText: "From SAR 100/month",
        priceNote: "2 Days: SAR 100 • 3 Days: SAR 130 • 5 Days: SAR 150 • 3-Day Free Trial",
        slots: SAUDI_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      pricingSection={
        <div id="saudi-pricing">
          <PricingPlans dict={dict.pricing} forcedCurrency="SAR" />
        </div>
      }
      extraSections={<SaudiExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Saudi Arabia Learners",
        title: "The Right Programme for Every Student in KSA",
        description:
          "From a child in Riyadh taking first steps in Noorani Qaida, to a teenager in Jeddah working through Hifz, to an adult in Dammam fixing Tajweed after years of reading alone, every student gets a structured 1-on-1 path.",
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
