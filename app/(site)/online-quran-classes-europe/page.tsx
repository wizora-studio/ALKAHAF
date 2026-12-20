import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";
import type { CountryKey } from "@/components/ui/country-visuals";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-europe", {
    title: "Online Quran Classes in Europe",
    description:
      "Live 1-on-1 online Quran classes across Europe for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and GMT.",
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
    question: "Which European countries do you teach in?",
    answer:
      "Right across the continent. We have dedicated pages for the UK, Ireland, Germany, France, the Netherlands, Italy and Spain, because those are where most of our European families live, and students also join us from Belgium, Austria, Switzerland, Sweden, Norway and Denmark. If your country is not listed, nothing changes: your class is still booked in your local time with the same dedicated teacher. Tell us your city when you book the free trial and we will set the slot around your school day.",
  },
  {
    question: "How do class times work across European time zones?",
    answer:
      "Europe mostly runs on three clocks. Ireland and the UK keep GMT in winter and move an hour ahead in summer. Most of the mainland, from Paris and Berlin to Rome and Madrid, keeps CET and CEST. Further east, countries like Greece, Romania and Finland are an hour ahead again. Your lesson is booked in your own local time, so a 4:30pm class is 4:30pm at your house in January and in July, and we confirm the slot with you before the clocks change in March and October.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Europe?",
    answer:
      "Yes. Girls and sisters anywhere in Europe can have a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, so your daughter reads to one teacher and nobody else hears her mistakes. Parents are welcome to sit nearby and listen. In smaller towns, where finding a female teacher locally can take months or prove impossible, this is often the reason families come to us.",
  },
  {
    question: "How much do online Quran classes cost in Europe?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session with the same teacher. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no long-term contract, and every new student starts with a free 3-day trial before paying anything.",
  },
  {
    question: "My child speaks the local language at school. Will they follow lessons?",
    answer:
      "We will say this plainly: our lessons are explained in clear English, with Urdu or Arabic where the family prefers. We do not teach in German, French, Dutch, Italian or Spanish. In practice this suits most families here, because children across Europe learn English at school, and the Quran itself is read and corrected in Arabic either way. Your country page explains this in more detail, and the free 3-day trial lets you hear exactly how a class sounds before you decide.",
  },
  {
    question: "Do classes run during school holidays and Ramadan?",
    answer:
      "Yes, lessons run all year. Holiday dates differ from country to country, and sometimes from region to region, so we plan around your local calendar rather than a European average. Families keep the routine, pause while they visit relatives, or add revision in the long summer break. In Ramadan we move slots around iftar and Taraweeh, which matters a great deal in northern Europe, where a summer iftar can fall very late.",
  },
  {
    question: "My child already goes to weekend classes at the mosque. Is online still worth it?",
    answer:
      "For many families, yes, because the two do different jobs. Weekend classes give your child friends, discipline and a link to the local community. What a class of fifteen or twenty cannot give is a teacher listening to your child alone. In our lessons the teacher hears every letter and corrects Makharij on the spot. Parents often keep the weekend classes for the community and use two or three online lessons a week for the actual reading progress.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new student in Europe gets a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school. No payment is taken and no card details are needed to book it.",
  },
];

const EU_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const EU_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local time)",
    desc: "Where most school families land, from Dublin to Berlin. There is time to get home and eat something first, and the lesson ends before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local time)",
    desc: "For older students with long school days, university students, and parents learning once the house has quietened down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons that sit around mosque classes rather than against them, including extra Hifz revision.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local time)",
    desc: "For younger children who learn best early, home-educating families, and adults free during the day.",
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
    desc: "Evening madrasa runs five till seven in much of Britain. Our page shows how short after-school lessons fit around it, on GMT and BST.",
  },
  {
    countryKey: "ireland",
    name: "Ireland",
    href: "/online-quran-classes-ireland",
    desc: "Outside Dublin, Cork and Galway, many Irish towns have no regular classes at all. Lessons on Irish time, the same clock as London.",
  },
  {
    countryKey: "germany",
    name: "Germany",
    href: "/online-quran-classes-germany",
    desc: "Grundschule, Gymnasium and holidays that change by Bundesland. Classes on German time for Berlin, Hamburg, Munich and the Ruhr.",
  },
  {
    countryKey: "france",
    name: "France",
    href: "/online-quran-classes-france",
    desc: "A long school day, free Wednesday afternoons and holidays staggered by zone. Built for families from Paris to Marseille.",
  },
  {
    countryKey: "netherlands",
    name: "Netherlands",
    href: "/online-quran-classes-netherlands",
    desc: "Basisschool, cycling in the rain and a Maghrib that swings from before half past four to after half past nine. Dutch time, CET and CEST.",
  },
  {
    countryKey: "italy",
    name: "Italy",
    href: "/online-quran-classes-italy",
    desc: "A long summer break and late family evenings. Classes on Italian time for Milan, Rome, Turin and beyond.",
  },
  {
    countryKey: "spain",
    name: "Spain",
    href: "/online-quran-classes-spain",
    desc: "School, merienda, then the evening. Lessons on Spanish time for Madrid, Barcelona, Valencia and Andalusia.",
  },
];

function EuropeExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Three Clocks, One Continent
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Class Times Across Europe
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              A child in Dublin, a child in Berlin and a child in Athens can all sit down for a
              4:30pm lesson, each in their own local time, even though those moments are an hour
              apart. We never book European families on one continental clock.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Clock</th>
                  <th className="px-5 py-4 font-bold">Where</th>
                  <th className="px-5 py-4 font-bold">Popular After-School Slot</th>
                  <th className="px-5 py-4 font-bold">Good to Know</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">GMT / IST and BST</td>
                  <td className="px-5 py-4">Ireland and the United Kingdom</td>
                  <td className="px-5 py-4">3:30 PM – 7:00 PM local time</td>
                  <td className="px-5 py-4">Dark by half past four in December. Clocks move on the last Sundays of March and October.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">CET / CEST</td>
                  <td className="px-5 py-4">Germany, France, Netherlands, Belgium, Italy, Spain, Austria, Switzerland, Scandinavia</td>
                  <td className="px-5 py-4">3:30 PM – 7:00 PM local time</td>
                  <td className="px-5 py-4">One clock from Amsterdam to Rome, so families who move within the mainland keep the same slot.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">EET / EEST</td>
                  <td className="px-5 py-4">Greece, Romania, Bulgaria, Finland, the Baltic states</td>
                  <td className="px-5 py-4">3:30 PM – 7:00 PM local time</td>
                  <td className="px-5 py-4">An hour ahead of Berlin and Paris. Booked in your local time, never converted from CET.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Twice a year the clocks move, and twice a year we message you first. Your class time
            is always confirmed in plain local time, so nobody has to convert anything or guess.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              North and South
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Ramadan and Prayer Times, North vs South
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Europe stretches a long way from north to south, and prayer times stretch with it.
              A timetable that works in Seville in June would be useless in Stockholm, so we plan
              lesson times around your city's sky, not a continental average.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Northern Europe in Summer</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In the Netherlands, Germany, Britain and Scandinavia, a summer Maghrib can fall
                after half past nine, and Taraweeh in a summer Ramadan runs very late. We move
                lessons earlier in the day or to weekends so children are not learning half
                asleep.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Northern Europe in Winter</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                December flips the problem. Maghrib lands in the middle of the after-school
                window and it is dark before children get home. Families take a class just before
                Maghrib or after Isha, with no trip out in the cold and rain.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Southern Europe</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In Spain and Italy the swing is gentler and evenings run later all year. After
                school, merienda or a snack, then a lesson before the family evening begins. In
                Ramadan, slots move around iftar as they do everywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              An Honest Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Online 1-on-1 or Weekend Mosque School?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Across Europe the pattern is familiar: school in the week, then Quran classes at the
              mosque on Saturday or Sunday. Both options do different jobs, and it is worth being
              honest about what each one gives your child.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Weekend Mosque School</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Reading time</td>
                  <td className="px-5 py-4">Your child reads for most of the 30 minutes, with the teacher correcting as they go.</td>
                  <td className="px-5 py-4">In a class of fifteen or twenty, each child may read aloud for only a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Availability</td>
                  <td className="px-5 py-4">Any home in Europe with an internet connection, capital city or small town.</td>
                  <td className="px-5 py-4">Only where a mosque runs classes. Outside the big cities, there may be none at all.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Moves at your child's speed. Quick learners are not held back, slower ones are not left behind.</td>
                  <td className="px-5 py-4">The whole class moves through the Qaida or Juz together, ready or not.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Private lessons, so no classmates. Parents can listen in whenever they wish.</td>
                  <td className="px-5 py-4">Friends, routine and a real connection to the local mosque and its teachers.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Language</td>
                  <td className="px-5 py-4">Explained in clear English, with Urdu or Arabic where the family prefers. We say so upfront.</td>
                  <td className="px-5 py-4">Often in the community language or the local language, depending on the mosque.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Plenty of families keep both: weekend classes for community, online lessons for
            progress. If your child has been on the same page of the Qaida for months, try the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>{" "}
            and listen to how much of the lesson is your child actually reading. Most children
            begin with our{" "}
            <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              Quran classes for kids
            </Link>
            , daughters can learn with a female teacher through{" "}
            <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              classes for sisters
            </Link>
            , and older students move into the{" "}
            <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              Tajweed course
            </Link>{" "}
            or{" "}
            <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              online Hifz classes
            </Link>{" "}
            when they are ready.
          </p>
        </div>
      </section>
    </>
  );
}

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
          "Live 1-on-1 online Quran classes for families across Europe, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in GMT, CET and EET.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Europe",
        description:
          "Live 1-on-1 Quran lessons for Muslim families across Europe, from London and Berlin to Paris, Amsterdam, Rome and Madrid. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in your own time zone.",
        badgeText: "For Families Across Europe",
        imageSrc: "/images/mosques/europe.png",
        imageAlt: "Grand Mosque of Strasbourg, Online Quran Classes Europe, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On European Time",
        title: "One Academy for Families Across Europe",
        paragraphs: [
          "Muslim family life in Europe has its own shape now. Many of our students are second or third generation children: German, French, Dutch or English at school all day, another language at the kitchen table, and Quran learning squeezed into evenings and weekends. Al Kahaf Academy teaches them live and 1-on-1 from home, so a 30-minute lesson after school replaces another journey across town, and the evening stays with the family.",
          "The hard part for most parents here is not motivation. It is finding a qualified teacher at all. In London, Berlin or Paris there are weekend classes, though each child may read aloud for only a few minutes. In a smaller town in Ireland, Germany or Italy there may be a prayer room and nothing regular for children, and a female teacher for a daughter can be near impossible to find locally. Online, that search ends: the same dedicated teacher every week, wherever you live.",
          "Each child keeps one teacher who knows their reading, their weak letters and how fast they learn. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in whenever they like. A monthly progress update shows you exactly where Tajweed, fluency or memorisation stands, instead of leaving you to guess between weekend classes.",
          "Europe also asks more of a timetable than most places. Three time zones, clocks that change in March and October, school holidays that differ by country and sometimes by region, and prayer times that swing from a December Maghrib before half past four in the north to a summer iftar after half past nine. Classes are booked in your local time and bend around all of it. Start with your country page below, or book the free trial and tell us your city.",
        ],
        benefitsHeading: "What European Families Get",
        benefits: [
          "After-school, evening and weekend slots in your local time, GMT, CET or EET, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no long-term contract",
          "Pause or move lessons around school holidays, family travel, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, European Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: EU_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      countryPagesSection={{
        eyebrow: "Classes in Your Country",
        title: "Choose Your Country",
        description:
          "Each country page is written for life there: the school week, the holidays, the prayer times and the questions parents actually ask. Pick yours, or book the trial and tell us your city.",
        items: EU_COUNTRY_PAGES,
      }}
      extraSections={<EuropeExtraSections />}
      programsSection={{
        eyebrow: "Programmes for European Learners",
        title: "The Right Programme for Every European Student",
        description:
          "Whether your child is sounding out their first Arabic letters after school, a teenager balancing Hifz with exam years, or an adult who wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1. Children usually begin with our Quran classes for kids, and daughters can learn with a female teacher through classes for sisters.",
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
