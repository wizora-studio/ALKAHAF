import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-germany", {
    title: "Online Quran Classes in Germany",
    description:
      "Live 1-on-1 online Quran classes in Germany for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    path: "/online-quran-classes-germany",
    keywords: [
      "online Quran classes Germany",
      "Quran teacher Germany",
      "online Quran classes for kids Germany",
      "female Quran teacher Germany",
      "online Hifz classes Germany",
      "Quran classes Berlin",
      "Quran classes Hamburg",
      "Quran classes Munich",
      "Quran classes Cologne",
      "Al Kahaf Academy",
    ],
  });
}

const DE_FAQS = [
  {
    question: "What time are online Quran classes in Germany?",
    answer:
      "Every class is booked in German local time, CET in winter and CEST in summer. The clocks go forward on the last Sunday of March and back on the last Sunday of October, and your slot stays at the same time on your kitchen clock either way. Most school families pick an afternoon slot between 3:30pm and 7:00pm. Evening slots up to 9:30pm suit older students and working parents, and we teach 7 days a week.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Germany?",
    answer:
      "Yes. Girls and sisters anywhere in Germany can ask for a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, never in a group with strangers, and parents are welcome to sit nearby and listen. In smaller towns, where finding a female teacher locally can take months, this is often the reason families come to us.",
  },
  {
    question: "How much do online Quran classes cost in Germany?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session with the same teacher. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no long-term contract, and every new student starts with a free 3-day trial before paying anything.",
  },
  {
    question: "Do classes run during German school holidays?",
    answer:
      "Yes, lessons run all year. Holiday dates are set by each Bundesland, so the six weeks of Sommerferien fall in different weeks in Bavaria, North Rhine-Westphalia and Berlin. Some families keep the same routine through the holidays, some pause while they visit family in Turkey or elsewhere, and some use the quiet weeks for extra revision. Tell your coordinator before the break and we will arrange it.",
  },
  {
    question: "My child already attends weekend classes at the mosque. Can we do both?",
    answer:
      "Many families in Germany do exactly that. Weekend classes at the mosque give your child friends, discipline and a connection to the local community. What a class of fifteen or twenty cannot always give is a teacher listening to your child alone. Our weekday 1-on-1 lessons cover that gap: your child reads to one teacher who hears every letter and corrects Makharij on the spot. The two work well together.",
  },
  {
    question: "Are lessons taught in German?",
    answer:
      "No, and we would rather say that plainly before you enrol. Our teachers explain in clear English, with Urdu or Arabic where the family prefers, while the Quran itself is read and corrected in Arabic. Many children in Germany speak good English from school, and the free 3-day trial lets you hear exactly how a lesson sounds before you decide.",
  },
  {
    question: "Do you teach adults and older students in Germany?",
    answer:
      "Yes. Alongside children, we teach university students, trainees and working parents who want to fix their own reading or start Hifz. Evening slots between 7:00pm and 9:30pm German time suit most adults, and weekend slots help anyone on shifts. Adults who are beginning again start with Noorani Qaida, and those who already read go straight into Tajweed correction.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new student in Germany starts with a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school and family life. No payment is taken and no card is needed to book the trial.",
  },
];

const DE_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const DE_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (German time)",
    desc: "School often ends in the early afternoon in Germany, and many children are in Hort or Ganztag until later. An afternoon lesson at home fits before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (German time)",
    desc: "For Gymnasium students with long school days, university students, and parents learning once the house is quiet.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons that sit around mosque classes rather than against them, including extra Hifz revision.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (German time)",
    desc: "For younger children who learn best early, parents at home with little ones, and adults free during the day.",
  },
];

function GermanyExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              CET, CEST & Winter Evenings
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Clocks Change, Your Class Time Stays Put
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Germany keeps one time from Flensburg to Munich: CET in winter, CEST in summer, with
              the clocks moving on the last Sunday of March and the last Sunday of October. Your
              lesson is booked in German local time, so a 4:30pm class in Berlin and a 4:30pm
              class in Cologne start at exactly the same moment, all year.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">German Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">CET</td>
                  <td className="px-5 py-4">In December it is dark by half past four in Berlin and Maghrib falls in the late afternoon. A lesson at home means no trip out in the cold and dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">CEST</td>
                  <td className="px-5 py-4">Long light evenings, with Maghrib late. Children can finish class, eat, and still have time outside before sunset.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">CET or CEST</td>
                  <td className="px-5 py-4">When Ramadan falls in summer, iftar and Taraweeh run very late in Germany. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Prayer times move through the year even though the class slot does not. If Maghrib
            starts landing in the middle of your child&apos;s lesson, tell us and we will shift
            the time so class and prayer never fight each other.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              The German School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted Around Grundschule, Gymnasium and the Ferien
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Children here start in Grundschule, then move on to Gymnasium, Realschule or another
              secondary school, and the pressure changes at each step. Holidays are set by each
              Bundesland: the six weeks of Sommerferien are staggered across the states, with
              Herbstferien, Weihnachtsferien and Osterferien in between. Our timetable bends
              around that rhythm instead of fighting it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Grundschule Years</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Short 30-minute lessons in the afternoon, after Hort and a snack. Young children
                learn their letters and first Surahs steadily, without the evening turning into a
                second school day.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Gymnasium & Abitur</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Older students carry heavy homework and long days. Lessons shrink to revision,
                move to the weekend, or pause in exam weeks, so Quran learning survives the
                Abitur years instead of being dropped.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Ferien & Family Travel</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Pause while you visit family abroad, keep the routine at home, or use the quiet
                Sommerferien weeks for extra revision. Because holiday dates differ by state, we
                plan around your Bundesland, not a national calendar.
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
              In many German cities the pattern is familiar: school during the week, then Quran
              classes at the mosque on Saturday or Sunday morning. Both options do different
              jobs, and it is worth being honest about what each one gives your child.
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
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">The journey</td>
                  <td className="px-5 py-4">None. Class starts at home, on time, in rain, snow or summer heat.</td>
                  <td className="px-5 py-4">A bus or car trip each way, which eats into the one free morning of the week.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Moves at your child&apos;s speed. Quick learners are not held back, slower ones are not left behind.</td>
                  <td className="px-5 py-4">The whole class moves through the Qaida or Juz together, ready or not.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Private lessons, so no classmates. Parents can listen in whenever they wish.</td>
                  <td className="px-5 py-4">Friends, routine and a real connection to the local mosque and its teachers.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Finding a teacher</td>
                  <td className="px-5 py-4">Male and female teachers available across Germany, including in towns with no mosque classes at all.</td>
                  <td className="px-5 py-4">Depends entirely on your city. Outside the big cities, classes can be hard to find, especially for daughters.</td>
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
              Families We Teach Across Germany
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Muslim families have been part of German cities for three generations now, from
              Turkish families who arrived decades ago to Arab and Pakistani families who came
              more recently. The class reaches any home with an internet connection. Families
              elsewhere on the continent can see our{" "}
              <Link href="/online-quran-classes-europe" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                online Quran classes in Europe
              </Link>
              .
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Berlin</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Neukölln and Wedding to Kreuzberg, Berlin parents use afternoon lessons to
                skip the cross-city trip after school. Daughters can learn through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Hamburg</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Long winter evenings in the north make home lessons an easy choice. Students ready
                to memorise move into{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                with a Sabaq, Sabaqi and Manzil routine.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Munich & Bavaria</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Bavarian Sommerferien start later than in most states, so Munich families plan
                revision around their own calendar. Children start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and stay with the same teacher as they grow.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Cologne & Frankfurt</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Families here often keep weekend mosque classes and add weekday 1-on-1 lessons for
                correction. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">The Ruhr</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Dortmund, Essen and Duisburg have deep Muslim communities and busy family
                schedules. A 30-minute lesson at home fits between school, football training and
                homework without another journey.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Towns</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Plenty of towns have a small mosque but no regular Quran classes, and no female
                teacher at all. Online lessons mean a child there gets the same teaching as a
                child in Berlin.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesGermanyPage() {
  const dict = await getDictionary();
  const deCourses = DE_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="germany"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Germany"
      path="/online-quran-classes-germany"
      jsonLd={{
        name: "Online Quran Classes Germany",
        description:
          "Live 1-on-1 online Quran classes for families in Germany, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in CET/CEST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Germany",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in Germany, from Berlin and Hamburg to Munich, Cologne and the Ruhr. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in German time.",
        badgeText: "For Families Across Germany",
        imageSrc: "/images/mosques/germany.png",
        imageAlt: "Cologne Central Mosque, Online Quran Classes Germany, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On German Time",
        title: "Built Around German Family Life",
        paragraphs: [
          "Ask any parent in Neukölln, Wedding or Duisburg how the weekday goes. School often ends in the early afternoon, then comes Hort or Ganztag for many children, homework, football training, and dinner. Quran learning has to fit into what is left. Al Kahaf Academy teaches students in Germany live and 1-on-1 from home, so a 30-minute lesson in the afternoon replaces another journey across the city, and the evening stays with the family.",
          "Germany's Muslim families come from many places. Turkish families have been here for three generations, and Arab and Pakistani families have joined them in cities like Berlin, Hamburg, Cologne and Frankfurt. What parents tell us again and again is how hard it is to find a qualified teacher locally, especially outside the big cities, and especially a female teacher for daughters. Online, that search ends: the same dedicated teacher every week, wherever you live.",
          "Each child keeps one teacher who knows their reading, their weak letters and how fast they learn. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in whenever they like. A monthly progress update shows you exactly where Tajweed, fluency or memorisation stands, instead of leaving you to guess between weekend classes.",
          "The year here has its own rhythm: Grundschule, then Gymnasium or Realschule, holidays that differ by Bundesland, and dark winter afternoons when Maghrib comes early. Classes are booked in German time, CET and CEST, and bend around all of it. Keep lessons steady in term time, pause while you travel in the Ferien, or step up revision in the Sommerferien. In Ramadan, evening slots move around iftar and Taraweeh.",
        ],
        benefitsHeading: "What Families in Germany Get",
        benefits: [
          "After-school, evening and weekend slots in German time, CET and CEST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no long-term contract",
          "Pause or move lessons around school holidays, family travel, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, German Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: DE_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<GermanyExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Learners in Germany",
        title: "The Right Programme for Every Student in Germany",
        description:
          "Whether your child is sounding out their first Arabic letters after Grundschule, a teenager balancing Hifz with Gymnasium homework, or an adult who wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: deCourses,
      }}
      faqsSection={{
        badgeText: "Families in Germany Ask",
        title: "Frequently Asked Questions, Germany Classes",
        faqs: DE_FAQS,
      }}
    />
  );
}
