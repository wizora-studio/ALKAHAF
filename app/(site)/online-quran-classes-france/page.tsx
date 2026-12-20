import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-france", {
    title: "Online Quran Classes in France",
    description:
      "Live 1-on-1 online Quran classes in France for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    path: "/online-quran-classes-france",
    keywords: [
      "online Quran classes France",
      "Quran teacher France",
      "online Quran classes for kids France",
      "female Quran teacher France",
      "online Hifz classes France",
      "Quran classes Paris",
      "Quran classes Marseille",
      "Quran classes Lyon",
      "Al Kahaf Academy",
    ],
  });
}

const FR_FAQS = [
  {
    question: "What time are online Quran classes in France?",
    answer:
      "Every lesson is booked in French local time, CET in winter and CEST in summer. When the clocks go forward in late March and back in late October, your slot stays at the same time on your kitchen clock and we confirm it with you first. School-age children usually take a slot between 4:30pm and 7:00pm after school, Wednesday afternoons are popular for younger children, and evenings up to 9:30pm suit teenagers and working parents.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in France?",
    answer:
      "Yes. Girls and sisters anywhere in France can have a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, so your daughter reads to one teacher and nobody else hears her mistakes. Parents are welcome to sit nearby and listen, which many mothers tell us matters most in the first few weeks.",
  },
  {
    question: "How much do online Quran classes cost in France?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no contract tying you in, and every new student begins with a free 3-day trial before any payment.",
  },
  {
    question: "My child speaks French at school and some Arabic at home. Is that enough?",
    answer:
      "It helps, but it is not the same thing. Many children in France grow up hearing a Moroccan, Algerian or Tunisian dialect at home and speak French all day at school, yet still cannot read the Quran with correct Tajweed. Dialect is spoken language. Reading the mushaf is a skill of its own, with letters like Seen and Saad, Madd rules and Makharij that nobody corrects unless a teacher is listening closely. That listening is exactly what a 1-on-1 lesson gives.",
  },
  {
    question: "Are lessons taught in French?",
    answer:
      "We would rather say this plainly before you enrol: our lessons are explained in clear English, with Urdu or Arabic where the family prefers. We do not offer French-medium teaching. Many families in France are comfortable with English explanations for their children, and the free 3-day trial lets you hear exactly how a class sounds before you decide.",
  },
  {
    question: "Do classes run during the school holidays?",
    answer:
      "Yes, lessons run all year. French holidays are staggered by zone, so the winter and spring breaks fall in different weeks depending on whether you are in Paris, Lyon or Marseille. Some families keep the same days through the break, some pause while they visit family in the bled or elsewhere, and some add extra revision in the long summer holiday. Tell your coordinator before the break and we will arrange it around your zone.",
  },
  {
    question: "My child already goes to weekend mosque school. Can we do both?",
    answer:
      "Many families in France do both, and the two do different jobs. Weekend school at the mosque gives your child friends, Arabic songs and stories, and a link to the local community. What a class of twenty cannot give is a teacher hearing your child read alone. In our weekday lessons the teacher corrects every letter as it is read. Parents often keep the weekend school for community and use two or three online lessons a week for the reading progress itself.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new student in France gets a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school. No payment is taken and no card details are needed to book it.",
  },
];

const FR_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const FR_TIMINGS = [
  {
    title: "After School",
    timing: "4:30 PM – 7:00 PM (French time)",
    desc: "French school days run long, often until half past four. A lesson at home after a snack beats another trip across town, and homework still gets done.",
  },
  {
    title: "Wednesday Afternoons",
    timing: "Flexible Wednesday afternoon slots (French time)",
    desc: "Many primary schools finish early or close on Wednesdays. It is the calmest slot of the week for younger children who are tired by Friday.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (French time)",
    desc: "For college and lycee students with heavy homework, parents home from work, and adults learning after the house quiets down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons that sit around mosque school and family visits, including extra Hifz revision for steady memorisers.",
  },
];

function FranceExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              The French School Week
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Built Around a Long School Day
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              School in France starts early and finishes late. Many children are in class from
              half past eight until half past four, with a long lunch break in the middle, and
              Wednesday afternoons are often free in primary school. Under laicite, religion is
              not taught in public school at all, so Quran learning has to happen outside school
              hours, in the gaps of an already full week.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Weekday Evenings</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                A 30-minute lesson after school is short enough to survive homework and dinner.
                Two or three steady classes a week move reading forward faster than one long
                session that keeps getting cancelled.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Wednesday Afternoons</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                The free Wednesday afternoon is gold for younger children. They learn while they
                are still fresh, not at the end of a long day, and the rest of the afternoon
                stays free for play.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Zones A, B and C</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Winter and spring holidays are staggered across three zones, so Paris, Lyon and
                Marseille break up in different weeks. We plan pauses and extra revision around
                your zone, not a national average.
              </p>
            </div>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            The long summer break from early July to early September is when many children in
            France make their biggest jump, with morning lessons before the day fills up. In
            Ramadan, evening classes move around iftar and Taraweeh, which matters in summer
            when Maghrib in Paris falls late.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              An Honest Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Online 1-on-1 or Weekend Mosque School?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              For many families in France, Saturday or Sunday morning at the mosque is part of
              childhood. It does real good. But it is worth being honest about what each option
              actually gives your child.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-white text-[#2D1C13]">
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
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">The trip</td>
                  <td className="px-5 py-4">No metro, bus or drive across the banlieue. Class starts at home, on time.</td>
                  <td className="px-5 py-4">A journey each way, which in the Paris region can swallow the whole morning.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Moves at your child&apos;s speed. Quick learners are not held back, slower ones are not left behind.</td>
                  <td className="px-5 py-4">The whole class moves through the Qaida or Juz together, ready or not.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Private lessons, so no classmates. Parents can listen in whenever they wish.</td>
                  <td className="px-5 py-4">Friends, Arabic songs and stories, and a real connection to the local mosque.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">When it happens</td>
                  <td className="px-5 py-4">Weekday after-school, Wednesday afternoon or weekend slots in French time.</td>
                  <td className="px-5 py-4">Fixed Saturday or Sunday hours set by the mosque.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Plenty of families keep both: mosque school for community, online lessons for
            progress. If your child has been on the same page of the Qaida for months, try the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>{" "}
            and listen to how much of the lesson is your child actually reading.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              CET, CEST and Ramadan
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Clocks Change, Your Class Time Does Not
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              France keeps Central European Time, moving to CEST in late March and back to CET in
              late October. Your lesson stays at the same time on your clock either way, because
              we schedule in French local time and confirm the change with you before it happens.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">French Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">CET</td>
                  <td className="px-5 py-4">Maghrib falls in the late afternoon, so after-school slots sit between school and dinner, with no trip out in the dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">CEST</td>
                  <td className="px-5 py-4">Long light evenings, especially in the north. Children still have time outside after class, and lessons finish well before Maghrib.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">CET or CEST</td>
                  <td className="px-5 py-4">When Ramadan falls in summer, iftar and Taraweeh run very late in France. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            The whole of mainland France keeps the same clock, so a family in Lille and a family
            in Marseille can hold the same slot with no conversion sums at all. Families elsewhere
            in Europe can start from our{" "}
            <Link href="/online-quran-classes-europe" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              online Quran classes in Europe
            </Link>{" "}
            page.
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
              Families We Teach Across France
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most of our students in France are in the cities and suburbs where Muslim families
              have lived for generations, but the class reaches any home with an internet
              connection.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Paris and Seine-Saint-Denis</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Saint-Denis and Aubervilliers to the southern suburbs, parents use online
                lessons to skip the evening journey across the region. Daughters can learn through
                our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Marseille</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In the northern districts and beyond, families often keep weekend mosque school
                and add weekday 1-on-1 lessons for correction. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Lyon</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Children in Venissieux, Vaulx-en-Velin and across the city start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and stay with the same teacher as they grow into college.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Lille and the North</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Long winter evenings in the north make home lessons an easy choice. No drive in
                the dark and rain, and the class starts on time whatever the weather is doing.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Toulouse and Strasbourg</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                The same French time, the same teacher, the same monthly progress update. Students
                ready to memorise move into{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                with a Sabaq, Sabaqi and Manzil routine.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Towns</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Plenty of towns have a prayer room but no regular weekend school. Online lessons
                mean a child there gets the same teaching as a child in Paris, without the family
                travelling to the next city.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesFrancePage() {
  const dict = await getDictionary();
  const frCourses = FR_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="france"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes France"
      path="/online-quran-classes-france"
      jsonLd={{
        name: "Online Quran Classes France",
        description:
          "Live 1-on-1 online Quran classes for families in France, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in CET and CEST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in France",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in France, from Paris and Marseille to Lyon, Lille and Strasbourg. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at times that fit the French school week.",
        badgeText: "For Families Across France",
        imageSrc: "/images/mosques/france.png",
        imageAlt: "Grand Mosque of Paris, Online Quran Classes France, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On French Time",
        title: "Built Around French Family Life",
        paragraphs: [
          "Ask any parent in Saint-Denis, Marseille or Lyon how the weekday goes. School runs from half past eight to half past four, then comes the trip home, homework, dinner, and bed. Religion is not taught in public school here, so Quran learning has to fit into what is left of the day. Al Kahaf Academy teaches students in France live and 1-on-1 from home, so a 30-minute lesson after a snack replaces another journey across town, and the evening stays with the family.",
          "Many of our students in France grow up between two languages: French at school all day, and a Moroccan, Algerian or Tunisian dialect at home. That is a real gift, but it does not teach a child to read the mushaf. Letters get mixed up, Madd gets rushed, and nobody notices until the mistakes are habits. Each child here keeps one dedicated teacher who hears every letter, knows the weak points, and corrects them on the spot, lesson after lesson.",
          "Classes are booked in French local time, CET in winter and CEST in summer, so when the clocks change in March and October your slot stays put. Winter brings early Maghrib and dark afternoons. Summer brings long light evenings, and Ramadan sometimes means Taraweeh finishing very late. We plan lesson times around all of it rather than expecting your family to bend around a fixed timetable.",
          "The school year has its own rhythm: a September start, holidays staggered across zones A, B and C, and the long summer break from early July. Lessons can hold steady through term, pause while you visit family, or step up in the summer when there is no school run. Teenagers in college and lycee keep short lessons going through exam years, or pause for the brevet and bac weeks and restart after.",
        ],
        benefitsHeading: "What Families in France Get",
        benefits: [
          "After-school, Wednesday-afternoon, evening and weekend slots in French time, CET and CEST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no lock-in contract",
          "Pause or move lessons around zone holidays, exams, family travel and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, French Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: FR_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<FranceExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Learners in France",
        title: "The Right Programme for Every Student in France",
        description:
          "Whether your child is sounding out their first Arabic letters, a teenager is balancing Hifz with lycee, or an adult wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: frCourses,
      }}
      faqsSection={{
        badgeText: "Families in France Ask",
        title: "Frequently Asked Questions, France Classes",
        faqs: FR_FAQS,
      }}
    />
  );
}
