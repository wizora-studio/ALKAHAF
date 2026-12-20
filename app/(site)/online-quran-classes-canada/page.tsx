import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-canada", {
    title: "Online Quran Classes in Canada",
    description:
      "Live 1-on-1 online Quran classes in Canada for kids and adults, from CAD 35/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in every time zone.",
    path: "/online-quran-classes-canada",
    keywords: [
      "online Quran classes Canada",
      "Quran teacher Canada",
      "online Quran classes for kids Canada",
      "female Quran teacher Canada",
      "online Hifz classes Canada",
      "Quran classes Toronto",
      "Quran classes Calgary",
      "Quran classes Vancouver",
      "Al Kahaf Academy",
    ],
  });
}

const CANADA_FAQS = [
  {
    question: "How do online Quran classes work across Canadian time zones?",
    answer:
      "Your class is booked in your own local time. A 4:30pm lesson in Mississauga is 4:30pm Eastern every week, and a 4:30pm lesson in Surrey is 4:30pm Pacific. We teach families on Eastern time in Toronto, Ottawa and Montreal, Central time in Winnipeg, Mountain time in Calgary and Edmonton, Pacific time in Vancouver and Surrey, and Atlantic time further east. When the clocks change in March and November, your local slot stays where it is. We confirm the arrangement with you before the change so nobody has to guess.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Canada?",
    answer:
      "Yes. Girls and sisters anywhere in Canada can ask for a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, never a group with strangers, and parents are welcome to sit beside their child and listen. Many families in the GTA and Calgary choose a female teacher for their daughters from the first trial class onward.",
  },
  {
    question: "How much do online Quran classes cost in Canada?",
    answer:
      "Plans are CAD 35 a month for 2 days a week, CAD 45 a month for 3 days, and CAD 60 a month for 5 days. Every class is a 30-minute live 1-on-1 session with the same teacher. You pay in Canadian dollars by card or bank transfer, and there is no long-term contract. Every new student starts with a free 3-day trial before paying anything.",
  },
  {
    question: "Do classes run during March break, winter break and summer?",
    answer:
      "Yes, lessons run all year. The Canadian school year runs from September to June, with a winter break around the end of December, a March break in most provinces, and the long summer break in July and August. Some families keep the same routine through the breaks, some pause while they visit family, and some use the quiet summer weeks for extra Hifz revision. Message your coordinator before the break and we will arrange it.",
  },
  {
    question: "What happens in winter when Maghrib is so early?",
    answer:
      "In December and January the sun sets in the late afternoon across most of Canada, so Maghrib can fall right in the after-school window. We plan around it. Families often take a class just before Maghrib, or move it to after Isha in the early evening, and in Ramadan we shift slots around iftar and Taraweeh. Tell us your city's prayer times and we will fit the lesson to your evening, not the other way around.",
  },
  {
    question: "My child attends weekend Islamic school. Can we add weekday classes?",
    answer:
      "Many Canadian families do both. Weekend Islamic school gives children friends, stories, duas and a sense of belonging in their local community. What a busy weekend class cannot always give is individual correction, because one teacher is hearing a whole room read. Our weekday 1-on-1 lessons fill that gap. Your child reads to one teacher who catches every Makharij mistake as it happens, and we can follow the same Surah or Qaida pages your child is covering on the weekend.",
  },
  {
    question: "We live in Montreal. Are lessons available in French?",
    answer:
      "Our lessons are explained in clear English, with Urdu or Arabic where the family prefers. We do not offer French-medium teaching, so we would rather say that plainly before you enrol. Many Montreal families are comfortable with English lessons for their children, and the free 3-day trial lets you hear exactly how a class sounds before you decide.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new Canadian student begins with a free 3-day trial of live 1-on-1 classes. The first lesson checks the student's current level, introduces the teacher, and settles the days and times that suit your family. No payment is taken and no card is needed to book it.",
  },
];

const CANADA_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const CANADA_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local Canadian time)",
    desc: "The window most school families choose. There is time to get home, warm up, have a snack, and finish the lesson before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local Canadian time)",
    desc: "For working adults, high-school students with after-school jobs or sports, and parents learning once the house is quiet.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons for families whose weekdays are full, arranged around weekend Islamic school rather than against it.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local Canadian time)",
    desc: "For homeschooling families, younger children, and adults whose work starts later in the day.",
  },
];

const CANADA_TIMEZONE_ROWS = [
  {
    city: "Toronto, Ottawa, Montreal",
    zone: "EST / EDT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Clocks move forward in March and back in November. Your slot stays at the same local time.",
  },
  {
    city: "Winnipeg",
    zone: "CST / CDT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "An hour behind Toronto. Winter evenings come early, so many families book before Maghrib.",
  },
  {
    city: "Calgary, Edmonton",
    zone: "MST / MDT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Two hours behind Toronto. Booked in Alberta time, never converted from Eastern.",
  },
  {
    city: "Vancouver, Surrey",
    zone: "PST / PDT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Three hours behind Toronto. An after-school class in Surrey is an evening class in Ontario, and both children learn at a sensible hour.",
  },
  {
    city: "Halifax and Atlantic Canada",
    zone: "AST / ADT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "An hour ahead of Toronto. Smaller communities get the same teachers and the same standard.",
  },
];

function CanadaExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Canadian Time Zones
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Class Times From Coast to Coast
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Canada stretches across six time zones, so a lesson time has to be set where your
              family actually lives. A child in Brampton and a child in Surrey can both sit down
              at 4:30pm, each in their own local time, each with a teacher who is expecting them.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">City</th>
                  <th className="px-5 py-4 font-bold">Time Zone</th>
                  <th className="px-5 py-4 font-bold">Popular After-School Slot</th>
                  <th className="px-5 py-4 font-bold">Good to Know</th>
                </tr>
              </thead>
              <tbody>
                {CANADA_TIMEZONE_ROWS.map((row) => (
                  <tr key={row.city} className="border-t border-[#EAE3D6] text-[#5C4A3A]">
                    <td className="px-5 py-4 font-semibold text-[#2D1C13]">{row.city}</td>
                    <td className="px-5 py-4">{row.zone}</td>
                    <td className="px-5 py-4">{row.slot}</td>
                    <td className="px-5 py-4">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            When daylight saving starts or ends, we message you ahead of the change and confirm
            your class in plain local time. No parent has to convert time zones at the kitchen
            table.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              The School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted to the Canadian School Year
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              School in Canada runs from September to June. There is a winter break at the end of
              December, a March break in most provinces, and the long summer holiday through July
              and August. Our lessons follow that rhythm instead of fighting it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">September to June</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Short 30-minute lessons after school keep reading steady through the school year.
                Children still have their evenings for homework, hockey practice, and family
                dinner.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">March and Winter Breaks</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Keep the routine, pause while you travel, or use a quiet week at home for extra
                revision. Hifz students often strengthen their Manzil during these breaks.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Long Summer Days</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                July and August are when many Canadian children make their biggest jump, with
                morning classes before the day fills up. In Ramadan we move evening lessons around
                iftar and Taraweeh, which matters in summer when Maghrib comes late.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Winter Evenings
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Learning Through a Canadian Winter
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Any parent in Toronto, Winnipeg or Edmonton knows the winter routine. It is dark by
              the time children get home, the roads are slow with snow, and Maghrib falls in the
              middle of the afternoon. Driving across the city to an evening class in January is
              nobody&apos;s idea of a good time, and it is often the first thing families drop when
              the weather turns.
            </p>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Online lessons remove that problem. Your child comes in from the cold, has a snack,
              and sits down with their teacher at home. We set the slot around your city&apos;s
              prayer times, before Maghrib or after Isha, so worship and learning are never
              competing for the same half hour. Consistency is what builds reading, and winter is
              exactly when consistency is hardest to keep any other way.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              An Honest Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Online 1-on-1 or Weekend Islamic School?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Both do different jobs, and plenty of our Canadian families use both. Here is the
              honest difference so you can judge what your child needs most.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-white text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Weekend Islamic School</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Teacher attention</td>
                  <td className="px-5 py-4">One teacher hearing your child read for the full 30 minutes, fixing each letter as it is read.</td>
                  <td className="px-5 py-4">One teacher shared across a class, so each child reads aloud for a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter travel</td>
                  <td className="px-5 py-4">No driving in snow or dark. Class starts at home, on time, whatever the weather.</td>
                  <td className="px-5 py-4">A drive each way, which across the GTA or Calgary in January can take longer than the lesson.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Your child moves at their own speed, ahead when ready, slower where a rule needs work.</td>
                  <td className="px-5 py-4">The class moves together, so quick readers wait and slower readers can slip behind.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Lessons are private, with no classmates. Parents can sit in on any class.</td>
                  <td className="px-5 py-4">Children learn duas, stories and manners with friends from their own community.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Schedule</td>
                  <td className="px-5 py-4">Weekday after-school, evening or weekend slots in your local time, 7 days a week.</td>
                  <td className="px-5 py-4">Fixed weekend hours, usually Saturday or Sunday.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            If weekend school is going well but your child&apos;s reading is standing still,
            weekday 1-on-1 lessons are usually the missing piece. Book the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>{" "}
            and listen to how much correction your child gets in half an hour.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Where Our Students Are
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Families We Teach Across Canada
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most of our Canadian students are in the big metro areas, in neighbourhoods where
              Muslim families have settled over the past few decades. Wherever you live, the class
              comes to your home.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Toronto and the GTA</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Mississauga, Brampton and Scarborough families book after-school slots that avoid
                the drive across the city in rush hour. Daughters can learn with a female teacher
                through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Calgary and Edmonton</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Alberta winters are long and dark, which is exactly when home lessons earn their
                keep. See how our{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds correct recitation step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Vancouver and Surrey</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Pacific time families book in their own time, three hours behind Toronto. Your
                child learns after school in Surrey, not late in the evening to suit Ontario.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Montreal and Ottawa</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Lessons are explained in English, with Urdu or Arabic where the family prefers.
                Children usually start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and move on as their reading grows.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Winnipeg and the Prairies</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Smaller communities, same standard. Students who are ready for memorisation join
                our{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                with a teacher who tracks their Sabaq, Sabaqi and Manzil every week.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Towns</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Many smaller Canadian towns have no weekend school at all. Online lessons give a
                child there the same teacher and the same correction as a child in Toronto.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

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
          "Live 1-on-1 online Quran classes for families in Canada, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings across Pacific, Mountain, Central, Eastern and Atlantic time.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Canada",
        description:
          "Live 1-on-1 Quran lessons for Canadian Muslim families, from Mississauga and Calgary to Surrey and Montreal. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in your own time zone.",
        badgeText: "For Families Across Canada",
        imageSrc: "/images/mosques/canada.png",
        imageAlt: "Baitun Nur Mosque Calgary, Online Quran Classes Canada, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Canadian Time",
        title: "Built Around Canadian Family Life",
        paragraphs: [
          "If you live in Mississauga, Brampton, Calgary or Surrey, you know how full a school evening gets. Children come home tired, homework is waiting, and in winter it is already dark. Al Kahaf Academy teaches Canadian students live and 1-on-1 from home, so the lesson starts on time and the half hour goes into reading, not into driving across the city.",
          "Canada runs across six time zones, and your class is set in yours. Eastern families in Toronto, Ottawa and Montreal, Central families in Winnipeg, Mountain families in Calgary and Edmonton, Pacific families in Vancouver and Surrey, and Atlantic families further east all book in local time. When the clocks change in March and November, your slot stays put, and we confirm it with you before the change.",
          "Each student keeps one dedicated teacher who knows their reading, their weak letters and their pace. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in on any class. A monthly progress update shows you exactly how Tajweed, fluency or memorisation is moving, from the first Noorani Qaida pages through to Hifz.",
          "The school year here runs from September to June, with a winter break, a March break in most provinces, and long summer holidays. Our schedule bends around that rhythm and around Canadian winter evenings, when Maghrib falls in the late afternoon. Keep lessons steady in term time, pause while you travel, or add revision in the summer. In Ramadan, evening slots move around iftar and Taraweeh.",
        ],
        benefitsHeading: "What Canadian Families Get",
        benefits: [
          "After-school, evening and weekend slots in your own time zone, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in Canadian dollars, CAD 35, CAD 45 or CAD 60 a month, with no long-term contract",
          "Pause or move classes around March break, summer holidays, family travel and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Canadian Time",
        priceText: "From CAD 35/month",
        priceNote: "Payable in CAD • Includes 3-Day Free Trial • No long-term contract",
        slots: CANADA_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<CanadaExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Canadian Learners",
        title: "The Right Programme for Every Canadian Student",
        description:
          "Whether your child is learning the Arabic alphabet after school, a teenager is memorising alongside high school, or you are an adult coming back to the Quran after years away, there is a clear path, taught live and 1-on-1.",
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
