import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-spain", {
    title: "Online Quran Classes in Spain",
    description:
      "Live 1-on-1 online Quran classes in Spain for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    path: "/online-quran-classes-spain",
    keywords: [
      "online Quran classes Spain",
      "Quran teacher Spain",
      "online Quran classes for kids Spain",
      "female Quran teacher Spain",
      "online Hifz classes Spain",
      "Quran classes Madrid",
      "Quran classes Barcelona",
      "Quran classes Valencia",
      "Al Kahaf Academy",
    ],
  });
}

const ES_FAQS = [
  {
    question: "What time are online Quran classes in Spain?",
    answer:
      "Every lesson is booked in Spanish local time, CET in winter and CEST in summer. When the clocks go forward on the last Sunday of March and back on the last Sunday of October, your slot stays at the same time on your kitchen clock and we confirm it with you first. School-age children usually take a slot between 4:30pm and 7:30pm, after school and the merienda, and evenings run to 10:00pm for teenagers and working parents, because Spanish evenings start late.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Spain?",
    answer:
      "Yes. Girls and sisters anywhere in Spain can have a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, so your daughter reads to one teacher and nobody else hears her mistakes. Parents are welcome to sit nearby and listen, which many mothers tell us matters most in the first few weeks.",
  },
  {
    question: "How much do online Quran classes cost in Spain?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no contract tying you in, and every new student begins with a free 3-day trial before any payment.",
  },
  {
    question: "My child speaks Spanish at school and Darija at home. Is that enough?",
    answer:
      "It helps, but it is not the same thing. Many children in Spain grow up hearing Moroccan Darija at home and speak Spanish all day at school, yet still cannot read the Quran with correct Tajweed. Darija is spoken language. Reading the mushaf is a skill of its own, with letters like Seen and Saad, Madd rules and Makharij that nobody corrects unless a teacher is listening closely. That listening is exactly what a 1-on-1 lesson gives.",
  },
  {
    question: "Are lessons taught in Spanish?",
    answer:
      "We would rather say this plainly before you enrol: our lessons are explained in clear English, with Urdu or Arabic where the family prefers. We do not offer Spanish-medium teaching. Many families in Spain are comfortable with English explanations for their children, and the free 3-day trial lets you hear exactly how a class sounds before you decide.",
  },
  {
    question: "Do classes run during the school holidays?",
    answer:
      "Yes, lessons run all year. Spanish schools break for about two weeks at Christmas, a week or so at Semana Santa, and a long summer from late June to mid September. Some families keep the same days through the break, some pause while they visit family in Morocco or elsewhere, and some use the quiet summer weeks for extra revision. Tell your coordinator before the break and we will arrange it.",
  },
  {
    question: "My child already goes to weekend classes at the mosque. Can we do both?",
    answer:
      "Many families in Spain do both, and the two do different jobs. Weekend classes at the mosque give your child friends, Arabic songs and stories, and a link to the local community. What a class of twenty cannot give is a teacher hearing your child read alone. In our weekday lessons the teacher corrects every letter as it is read. Parents often keep the weekend classes for community and use two or three online lessons a week for the reading progress itself.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new student in Spain gets a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school. No payment is taken and no card details are needed to book it.",
  },
];

const ES_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const ES_TIMINGS = [
  {
    title: "After School",
    timing: "4:30 PM – 7:30 PM (Spanish time)",
    desc: "After the school day, extraescolares and the merienda. A lesson at home beats another trip across town, and homework still gets done before dinner.",
  },
  {
    title: "Evenings",
    timing: "7:30 PM – 10:00 PM (Spanish time)",
    desc: "Spanish evenings run late, and so do we. For Bachillerato students, parents home from work, and adults learning after the house quiets down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons that sit around mosque classes and family visits, including extra Hifz revision for steady memorisers.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (Spanish time)",
    desc: "For younger children who learn best early, and adults free during the day. Popular in the long summer holiday.",
  },
];

function SpainExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              CET, CEST and Late Evenings
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Spain Runs Late, and So Do Our Classes
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Spain keeps Central European Time, the same clock as Berlin and Paris, even though
              the sun here runs later than almost anywhere else in Europe. Dinner at nine is
              normal, children are still out in the plaza at ten in summer, and Maghrib in June
              falls after half past nine. Our timetable is built for that rhythm, not against it.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">Spanish Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">CET</td>
                  <td className="px-5 py-4">Maghrib falls around six in the evening, right in the after-school window. Families take a class before Maghrib or after Isha, with no trip out in the dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">CEST</td>
                  <td className="px-5 py-4">Maghrib is after half past nine and the evenings stretch on. After-school lessons finish long before iftar, and children still have light hours outside.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">CET or CEST</td>
                  <td className="px-5 py-4">A summer Ramadan in Spain means very late iftar and Taraweeh. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Mainland Spain, the Balearics, Ceuta and Melilla all keep the same clock, so a family
            in Barcelona and a family in Seville can hold the same slot with no conversion sums.
            Families elsewhere in Europe can start from our{" "}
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
              The Spanish School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted Around School, Merienda and the Long Summer
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              School in Spain starts in mid September and runs to late June, with breaks at
              Christmas and Semana Santa and a summer holiday of nearly three months. Primary
              children often finish at two and fill the afternoon with extraescolares, football,
              music, English academies. Quran learning has to find its place in that afternoon,
              and a 30-minute lesson at home fits where another journey across town does not.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Weekday Afternoons</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Two or three short lessons a week, after school and the merienda. Steady small
                classes move reading forward faster than one long weekend session that keeps
                getting cancelled.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">ESO and Bachillerato</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Older students carry heavy homework, and the Selectividad at the end of
                Bachillerato decides university places. Lessons shrink to revision, move to the
                weekend, or pause in exam weeks, so the Quran survives the pressure years.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">The Long Summer</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Late June to mid September is when many children in Spain make their biggest jump,
                with morning lessons before the heat and the beach take over the day. Or pause
                while the family travels, and pick up again in September.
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
              Online 1-on-1 or Weekend Mosque Classes?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              For many families in Spain, Saturday morning at the mosque is part of childhood. It
              does real good. But it is worth being honest about what each option actually gives
              your child.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Weekend Mosque Classes</th>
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
                  <td className="px-5 py-4">No metro, bus or drive across the city. Class starts at home, on time.</td>
                  <td className="px-5 py-4">A journey each way, which in Madrid or Barcelona can swallow the whole morning.</td>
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
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Language</td>
                  <td className="px-5 py-4">Explained in clear English, with Urdu or Arabic where the family prefers. We do not teach in Spanish, and we say so upfront.</td>
                  <td className="px-5 py-4">Often taught in Darija, Arabic or Spanish, depending on the mosque.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Plenty of families keep both: mosque classes for community, online lessons for
            progress. If your child has been on the same page of the Qaida for months, try the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>{" "}
            and listen to how much of the lesson is your child actually reading.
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
              Families We Teach Across Spain
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most of our students in Spain are in the cities where Muslim families have settled
              over the past few decades, but the class reaches any home with an internet
              connection.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Madrid</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Lavapies and Usera to the towns around the capital, parents use afternoon
                lessons to skip the evening journey across the city. Daughters can learn through
                our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Barcelona</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In El Raval, Badalona and Santa Coloma, children grow up between Catalan, Spanish
                and the language of home. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Valencia and Murcia</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Long summer evenings on the Mediterranean coast make morning lessons in the
                holidays an easy choice. Children start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and stay with the same teacher as they grow.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Seville and Malaga</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Andalusia has deep Muslim roots and busy family schedules. A 30-minute lesson at
                home fits between school, football training and the late Spanish dinner without
                another journey.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Ceuta and Melilla</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                The same Spanish clock, the same teacher, the same monthly progress update.
                Students ready to memorise move into{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                with a Sabaq, Sabaqi and Manzil routine.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Towns</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Plenty of towns have a small mosque but no regular weekend classes, and finding a
                female teacher locally can be harder still. Online lessons mean a child there gets
                the same teaching as a child in Madrid.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesSpainPage() {
  const dict = await getDictionary();
  const esCourses = ES_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="spain"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Spain"
      path="/online-quran-classes-spain"
      jsonLd={{
        name: "Online Quran Classes Spain",
        description:
          "Live 1-on-1 online Quran classes for families in Spain, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in CET and CEST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Spain",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in Spain, from Madrid and Barcelona to Valencia, Seville and Malaga. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at times that fit Spanish family life.",
        badgeText: "For Families Across Spain",
        imageSrc: "/images/mosques/spain.png",
        imageAlt: "Mezquita Mayor de Granada, Online Quran Classes Spain, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Spanish Time",
        title: "Built Around Spanish Family Life",
        paragraphs: [
          "Ask any parent in Lavapies, El Raval or Murcia how the weekday goes. School, then extraescolares, football or music or an English academy, the merienda somewhere in between, homework, and dinner at nine if the family is early. Quran learning has to fit into what is left of the afternoon. Al Kahaf Academy teaches students in Spain live and 1-on-1 from home, so a 30-minute lesson replaces another journey across town, and the evening stays with the family.",
          "Many of our students here grow up between two languages: Spanish at school all day, and Moroccan Darija at the kitchen table. That is a real gift, but it does not teach a child to read the mushaf. Letters get mixed up, Madd gets rushed, and nobody notices until the mistakes are habits. Each child here keeps one dedicated teacher who hears every letter, knows the weak points, and corrects them on the spot, lesson after lesson.",
          "Some autonomous communities offer Islamic religion classes in public schools where enough parents ask for them, but provision is patchy, and many children get none at all, or a teacher shared across several schools. Even where the class exists, it is not a substitute for a teacher listening to your child read alone. That is the gap our lessons fill, in Madrid and Barcelona and just as much in the smaller towns where no qualified teacher can be found locally, especially a female teacher for a daughter.",
          "Classes are booked in Spanish local time, CET in winter and CEST in summer, so when the clocks change in March and October your slot stays put. Spain runs late: Maghrib after half past nine in June, Taraweeh finishing close to midnight when Ramadan falls in summer. We plan lesson times around all of it, and around the school year too, from the September start to the long summer break. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in whenever they like.",
        ],
        benefitsHeading: "What Families in Spain Get",
        benefits: [
          "After-school, evening and weekend slots in Spanish time, CET and CEST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no lock-in contract",
          "Pause or move lessons around Christmas, Semana Santa, the long summer, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Spanish Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: ES_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<SpainExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Learners in Spain",
        title: "The Right Programme for Every Student in Spain",
        description:
          "Whether your child is sounding out their first Arabic letters, a teenager is balancing Hifz with Bachillerato, or an adult wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: esCourses,
      }}
      faqsSection={{
        badgeText: "Families in Spain Ask",
        title: "Frequently Asked Questions, Spain Classes",
        faqs: ES_FAQS,
      }}
    />
  );
}
