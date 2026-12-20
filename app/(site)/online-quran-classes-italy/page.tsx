import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-italy", {
    title: "Online Quran Classes in Italy",
    description:
      "Live 1-on-1 online Quran classes in Italy for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    path: "/online-quran-classes-italy",
    keywords: [
      "online Quran classes Italy",
      "Quran teacher Italy",
      "online Quran classes for kids Italy",
      "female Quran teacher Italy",
      "online Hifz classes Italy",
      "Quran classes Milan",
      "Quran classes Rome",
      "Quran classes Turin",
      "Quran classes Bologna",
      "Al Kahaf Academy",
    ],
  });
}

const IT_FAQS = [
  {
    question: "What time are online Quran classes in Italy?",
    answer:
      "Every lesson is booked in Italian local time, CET in winter and CEST in summer. The clocks go forward on the last Sunday of March and back on the last Sunday of October, and your slot stays at the same time on your kitchen clock either way. Most school families pick a slot between 3:30pm and 7:00pm, once children are home and have eaten. Evening slots up to 9:30pm suit older students and working parents, and we teach 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Italy?",
    answer:
      "Yes. Girls and sisters anywhere in Italy can ask for a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, never in a group with strangers, and parents are welcome to sit nearby and listen. In many Italian towns there is simply no female teacher to find locally, and that is often the reason families come to us.",
  },
  {
    question: "How much do online Quran classes cost in Italy?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session with the same teacher. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no long-term contract, and every new student starts with a free 3-day trial before paying anything.",
  },
  {
    question: "Do classes run during the long Italian summer break?",
    answer:
      "Yes, lessons run all year. Italian schools close from early June to mid September, one of the longest summer breaks in Europe, with shorter breaks at Christmas and Easter. Some families keep the same routine so reading does not slip. Others pause while they visit family in Morocco, Pakistan or Bangladesh, or use the quiet summer mornings for extra revision. Tell your coordinator before the break and we will arrange whichever suits you.",
  },
  {
    question: "My child already goes to weekend classes at the cultural centre. Can we do both?",
    answer:
      "Many families in Italy do exactly that. Weekend classes give your child friends, stories and a link to the local community. What a class of fifteen or twenty cannot always give is a teacher listening to your child alone. Our weekday 1-on-1 lessons cover that gap: your child reads to one teacher who hears every letter and corrects Makharij on the spot. The two work well together.",
  },
  {
    question: "My child speaks Italian at school. Will they follow lessons in English?",
    answer:
      "We will say this plainly before you enrol: our lessons are explained in clear English, with Urdu or Arabic where the family prefers. We do not teach in Italian. Second generation children here usually pick up English quickly at school, and the Quran itself is read and corrected in Arabic either way. The free 3-day trial lets you hear exactly how a class sounds before you decide.",
  },
  {
    question: "There is no mosque in our town. Can you still teach us?",
    answer:
      "Yes, and this is more common in Italy than many parents expect. Outside the big cities, communities often pray in rented rooms and cultural centres, and regular classes for children can be hard to find or stop and start. Online lessons do not depend on any of that. Your child gets the same dedicated teacher and the same correction as a child in Milan, wherever in Italy you live.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new student in Italy starts with a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school and family life. No payment is taken and no card is needed to book the trial.",
  },
];

const IT_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const IT_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (Italian time)",
    desc: "Scuola primaria and secondaria finish in the early afternoon for many children, with homework after. A lesson at home once they have eaten fits before dinner.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (Italian time)",
    desc: "For older students with long school days and homework, university students, and parents learning once the house is quiet.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons that sit around cultural centre classes rather than against them, including extra Hifz revision.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (Italian time)",
    desc: "For younger children who learn best early, summer holiday mornings, and adults free during the day.",
  },
];

function ItalyExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              CET, CEST and Prayer Times
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Clocks Change, Your Class Time Stays Put
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Italy keeps one time from Turin to Palermo: CET in winter, CEST in summer, with the
              clocks moving on the last Sunday of March and the last Sunday of October. Your
              lesson is booked in Italian local time, so a 4:30pm class in Milan and a 4:30pm
              class in Rome start at exactly the same moment, all year.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">Italian Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">CET</td>
                  <td className="px-5 py-4">In December it is dark by half past four in Milan and Maghrib falls in the late afternoon. A lesson at home means no trip out in the cold and dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">CEST</td>
                  <td className="px-5 py-4">Long light evenings and school closed for summer. Morning lessons work well before the heat builds, and children still have the evening free.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">CET or CEST</td>
                  <td className="px-5 py-4">When Ramadan falls in summer, iftar and Taraweeh run late. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Prayer times move through the year even though the class slot does not. If Maghrib
            starts landing in the middle of your child&apos;s lesson, tell us and we will shift
            the time so class and prayer never fight each other. Families elsewhere on the
            continent can see our{" "}
            <Link href="/online-quran-classes-europe" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              online Quran classes in Europe
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              The Italian School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted Around Scuola Primaria, Secondaria and the Long Summer
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              School here starts in mid September and ends in early June, then comes one of the
              longest summer breaks in Europe, over three months. Children move from scuola
              primaria to scuola secondaria di primo grado, then to scuola superiore, where the
              maturita exam waits at the end. Our timetable bends around that rhythm instead of
              fighting it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Primary Years</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Short 30-minute lessons in the afternoon, after school and a snack. Young children
                learn their letters and first Surahs steadily, while reading habits are still
                forming.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Secondaria and Maturita</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Older students carry heavy homework and long days. Lessons shrink to revision,
                move to the weekend, or pause in exam weeks, so Quran learning survives the
                maturita years instead of being dropped.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">The Long Summer</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Three months off school is a gift if it is used well. Many children make their
                biggest jump in summer, with morning lessons before the heat. Or pause while you
                visit family abroad, and restart in September.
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
              Online 1-on-1 or Weekend Classes at the Centre?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              In much of Italy the pattern is familiar: school during the week, then Quran classes
              at the mosque or cultural centre on Saturday or Sunday. Both options do different
              jobs, and it is worth being honest about what each one gives your child.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Weekend Centre Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Reading time</td>
                  <td className="px-5 py-4">Your child reads for most of the 30 minutes, with the teacher correcting as they go.</td>
                  <td className="px-5 py-4">In a class of fifteen or twenty, each child may read aloud for only a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Finding classes at all</td>
                  <td className="px-5 py-4">Available in every town in Italy, with male and female teachers, all year round.</td>
                  <td className="px-5 py-4">Depends on your town. Many communities meet in rented rooms, and classes can be patchy or stop when a volunteer teacher moves away.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Moves at your child&apos;s speed. Quick learners are not held back, slower ones are not left behind.</td>
                  <td className="px-5 py-4">The whole class moves through the Qaida or Juz together, ready or not.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Private lessons, so no classmates. Parents can listen in whenever they wish.</td>
                  <td className="px-5 py-4">Friends, stories and a real connection to the local community.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">The journey</td>
                  <td className="px-5 py-4">None. Class starts at home, on time, in winter rain or summer heat.</td>
                  <td className="px-5 py-4">A drive or bus ride each way, which eats into the one free morning of the week.</td>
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
              Families We Teach Across Italy
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Muslim families in Italy come from Morocco, Pakistan, Bangladesh, Egypt and many
              other places, and a second generation is now growing up Italian at school and Muslim
              at home. The class reaches any home with an internet connection.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Milan</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Milan has one of the largest Muslim communities in Italy, spread across the city
                and its suburbs. Daughters can learn through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher, without crossing the city after school.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Rome</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Centocelle and Tor Pignattara to the neighbourhoods around the Grand Mosque,
                Rome families often keep weekend classes and add weekday 1-on-1 lessons for
                correction. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Turin</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Long winter evenings in Piedmont make home lessons an easy choice. Children start
                with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and stay with the same teacher as they grow.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Bologna and Reggio Emilia</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Emilia-Romagna families use afternoon slots between school and dinner, and summer
                mornings during the long break. Students ready to memorise move into{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                with a Sabaq, Sabaqi and Manzil routine.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Brescia</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Brescia has a large and settled Muslim community, and busy family schedules to
                match. A 30-minute lesson at home fits between school, homework and football
                without another journey.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Towns</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Plenty of towns have a prayer room but no regular classes for children, and no
                female teacher at all. Online lessons mean a child there gets the same teaching
                as a child in Milan.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesItalyPage() {
  const dict = await getDictionary();
  const itCourses = IT_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="italy"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Italy"
      path="/online-quran-classes-italy"
      jsonLd={{
        name: "Online Quran Classes Italy",
        description:
          "Live 1-on-1 online Quran classes for families in Italy, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in CET and CEST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Italy",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in Italy, from Milan and Rome to Turin, Bologna and Brescia. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in Italian time.",
        badgeText: "For Families Across Italy",
        imageSrc: "/images/mosques/italy.png",
        imageAlt: "Grand Mosque of Rome, Online Quran Classes Italy, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Italian Time",
        title: "Built Around Italian Family Life",
        paragraphs: [
          "Ask any parent in Milan, Tor Pignattara or Brescia how the weekday goes. School finishes in the early afternoon, then comes homework, football or dance lessons, dinner, and bed. Quran learning has to fit into what is left. Al Kahaf Academy teaches students in Italy live and 1-on-1 from home, so a 30-minute lesson in the afternoon replaces another journey across town, and the evening stays with the family.",
          "Italy's Muslim families come from many places. Moroccan, Pakistani, Bangladeshi and Egyptian parents have built lives here over the past few decades, and their children are growing up Italian at school. What parents tell us again and again is how hard it is to find a qualified teacher locally. Islam has no official recognition in Italy, purpose-built mosques are few, and many communities meet in cultural centres and rented rooms where weekend classes depend on volunteers. Online, that search ends: the same dedicated teacher every week, wherever you live.",
          "Each child keeps one teacher who knows their reading, their weak letters and how fast they learn. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in whenever they like. A monthly progress update shows you exactly where Tajweed, fluency or memorisation stands, instead of leaving you to guess between weekend classes.",
          "The year here has its own rhythm: school from mid September to early June, then a summer break of over three months, and dark winter afternoons when Maghrib comes early. Classes are booked in Italian time, CET and CEST, and bend around all of it. Keep lessons steady in term time, step up revision in the long summer, or pause while you travel. In Ramadan, evening slots move around iftar and Taraweeh.",
        ],
        benefitsHeading: "What Families in Italy Get",
        benefits: [
          "After-school, evening and weekend slots in Italian time, CET and CEST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no long-term contract",
          "Pause or move lessons around school holidays, family travel, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Italian Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: IT_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<ItalyExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Learners in Italy",
        title: "The Right Programme for Every Student in Italy",
        description:
          "Whether your child is sounding out their first Arabic letters after scuola primaria, a teenager balancing Hifz with maturita study, or an adult who wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: itCourses,
      }}
      faqsSection={{
        badgeText: "Families in Italy Ask",
        title: "Frequently Asked Questions, Italy Classes",
        faqs: IT_FAQS,
      }}
    />
  );
}
