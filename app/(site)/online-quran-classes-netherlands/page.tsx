import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-netherlands", {
    title: "Online Quran Classes in the Netherlands",
    description:
      "Live 1-on-1 Quran classes in the Netherlands for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    path: "/online-quran-classes-netherlands",
    keywords: [
      "online Quran classes Netherlands",
      "Quran teacher Netherlands",
      "online Quran classes for kids Netherlands",
      "female Quran teacher Netherlands",
      "online Hifz classes Netherlands",
      "Quran classes Amsterdam",
      "Quran classes Rotterdam",
      "Quran classes The Hague",
      "Quran classes Utrecht",
      "Al Kahaf Academy",
    ],
  });
}

const NL_FAQS = [
  {
    question: "What time are online Quran classes in the Netherlands?",
    answer:
      "Every class is booked in Dutch local time, CET in winter and CEST in summer. A 4:30pm lesson in Amsterdam is 4:30pm at your house all year, because when the clocks go forward on the last Sunday of March and back on the last Sunday of October, your slot stays where it is and we confirm it with you before the change. Most families with school-age children choose a slot between 3:30pm and 7:00pm. Evening slots up to 9:30pm suit teenagers and working adults, and weekend mornings are there for families who want weekdays kept free.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in the Netherlands?",
    answer:
      "Yes. Girls and sisters can have a female teacher, a Qariah or Hafiza, for every single lesson. Classes are private and 1-on-1, so your daughter reads to one teacher and nobody else hears her mistakes. Parents are welcome to sit nearby and listen, which many mothers in Amsterdam and Rotterdam tell us they value in the first few weeks.",
  },
  {
    question: "How much do online Quran classes cost in the Netherlands?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no contract tying you in, and every new student begins with a free 3-day trial before any payment.",
  },
  {
    question: "Do classes run during Dutch school holidays?",
    answer:
      "Yes, lessons carry on through the holidays. School holidays in the Netherlands are staggered by region, north, central and south, so the summer break falls in different weeks depending on where you live, and the autumn and spring breaks differ too. Some families keep the same days so the routine does not slip. Others pause while they visit family in Turkey or Morocco, or add an extra lesson a week in the summer. Tell your coordinator before the break and we will arrange whichever suits you.",
  },
  {
    question: "My child already goes to weekend classes at the mosque. Is online still worth it?",
    answer:
      "For many Dutch families, yes, because the two do different jobs. Weekend classes at the mosque give your child friends, discipline and a link to the local community. What a class of twenty cannot give is a teacher listening to your child alone. In our lessons the teacher hears every letter your child reads and corrects Makharij on the spot. Parents often keep the weekend classes for the community and use two or three online lessons a week for the actual reading progress.",
  },
  {
    question: "My child speaks Dutch at school. Will they follow lessons in English?",
    answer:
      "We will say this plainly: our lessons are explained in clear English, with Urdu or Arabic where the family prefers. We do not teach in Dutch. In practice this works well for most families here, because Dutch children usually learn strong English at school, and the Quran itself is read and corrected in Arabic either way. The free 3-day trial lets you hear exactly how a class sounds before you decide anything.",
  },
  {
    question: "What happens in winter and summer when Maghrib moves so much?",
    answer:
      "This is a real Dutch problem and we plan around it. In December, Maghrib falls before half past four, right in the after-school window, so families often take a class just before Maghrib or move it to after Isha in the early evening. In June, Maghrib is after half past nine and Taraweeh in a summer Ramadan runs very late, so we move lessons earlier in the day or to weekends. Tell us your city's prayer times and we will fit the lesson to your evening.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new student in the Netherlands gets a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school and weekend classes. No payment is taken and no card details are needed to book it.",
  },
];

const NL_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const NL_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (Dutch time)",
    desc: "Basisschool finishes in the middle of the afternoon. A lesson at home after a snack beats cycling through the rain to an evening class, and homework still gets done.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (Dutch time)",
    desc: "For middelbare school students with homework and sport, parents home from work, and anyone who learns better once the house has quietened down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend mornings suit families whose weekdays are packed with school, clubs and mosque classes. Good for extra Hifz revision too.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (Dutch time)",
    desc: "For younger children who are freshest early, and adults on shifts who are free in the day.",
  },
];

function NetherlandsExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              CET, CEST & Prayer Times
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Clocks Change, Your Class Time Does Not
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Dutch clocks go forward on the last Sunday of March and back on the last Sunday of
              October. Your lesson stays at the same time on your kitchen clock either way,
              because we schedule in Dutch local time and confirm the change with you before it
              happens. The bigger puzzle here is the prayer times, which swing further in the
              Netherlands than in most places our students live.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">Dutch Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">CET</td>
                  <td className="px-5 py-4">Maghrib falls before half past four in December. Families take a class just before Maghrib, or after Isha once dinner is done, with no cycling home in the dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">CEST</td>
                  <td className="px-5 py-4">Maghrib is after half past nine in June. After-school and evening lessons finish long before iftar, and children still have light evenings to play outside.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">CET or CEST</td>
                  <td className="px-5 py-4">A summer Ramadan means very late iftar and Taraweeh. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            The whole country keeps the same clock, so a family in Groningen and a family in
            Maastricht can hold the same slot with no conversion sums at all. Families elsewhere
            in Europe can see how we teach across the continent on our{" "}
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
              The School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted Around Dutch School Life
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Dutch children start at basisschool around the age of four and move to middelbare
              school at about twelve. School holidays are staggered across the north, central and
              south regions, so your summer break may start weeks before your cousin&apos;s in
              another province. Our timetable bends around that rhythm instead of fighting it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Basisschool Years</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Two or three short lessons a week after school, while reading habits are forming.
                This is when Noorani Qaida and the first Surahs go in easily, before homework
                takes over the evening.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Holidays by Region</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Keep the routine, pause for a trip to see family, or use the quiet weeks for extra
                revision. The long summer break is when many children finish a Juz they have been
                working on all year.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Middelbare School & December</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Older students keep short lessons going around homework and exams. And when the
                Sinterklaas season fills December with school celebrations and late evenings,
                lessons move to calmer slots rather than stopping.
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
              In much of the Netherlands the pattern is set: school in the week, then Quran
              classes at the mosque on Saturday or Sunday morning. It has served generations well.
              But it is worth being honest about what each option actually gives your child.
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
                  <td className="px-5 py-4">No journey at all. Class starts at home, on time, whatever the weather.</td>
                  <td className="px-5 py-4">Cycling there and back in the rain and winter dark, or a parent driving across the city twice.</td>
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
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Language</td>
                  <td className="px-5 py-4">Explained in clear English, with Urdu or Arabic where the family prefers. We do not teach in Dutch, and we say so upfront.</td>
                  <td className="px-5 py-4">Often taught in Turkish, Moroccan Arabic or Dutch, depending on the mosque.</td>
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
              Families We Teach Across the Netherlands
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most of our Dutch students are in the Randstad cities where Muslim communities have
              been rooted for decades, but the class reaches any home with an internet connection.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Amsterdam</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Nieuw-West to Zuidoost, Amsterdam parents use online lessons to skip the
                evening cycle ride across the city. Daughters can learn through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Rotterdam</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Rotterdam families often keep weekend mosque classes and add weekday 1-on-1
                lessons for correction. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">The Hague</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In the Schilderswijk and Transvaal, children grow up with Dutch at school and
                another language at home. Lessons in clear English bridge the two, and children
                start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Utrecht</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Kanaleneiland and Overvecht have strong mosque traditions. Families here use
                online lessons for the one thing a busy class struggles to give: a teacher hearing
                their child alone, every lesson.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Eindhoven & Beyond</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                The same Dutch time, the same teacher, the same monthly progress update. Students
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
                Plenty of towns have a small mosque but no regular Quran teacher, and finding a
                female teacher locally can be harder still. Online lessons mean a child there gets
                the same teaching as a child in Amsterdam.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesNetherlandsPage() {
  const dict = await getDictionary();
  const nlCourses = NL_PROGRAM_SLUGS.map((slug) => getCourseBySlug(slug)).filter(
    Boolean,
  );

  return (
    <CountryLandingPage
      countryKey="netherlands"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Netherlands"
      path="/online-quran-classes-netherlands"
      jsonLd={{
        name: "Online Quran Classes Netherlands",
        description:
          "Live 1-on-1 online Quran classes for families in the Netherlands, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in CET/CEST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in the Netherlands",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in the Netherlands, from Amsterdam and Rotterdam to The Hague, Utrecht and Eindhoven. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in Dutch time.",
        badgeText: "For Families Across the Netherlands",
        imageSrc: "/images/mosques/netherlands.png",
        imageAlt: "Essalam Mosque Rotterdam, Online Quran Classes Netherlands, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Dutch Time",
        title: "Built Around Dutch Family Life",
        paragraphs: [
          "Ask any parent in Nieuw-West, the Schilderswijk or Kanaleneiland how the week goes and you will hear the same story. Basisschool or middelbare school all day, homework, sport or music lessons, and then Quran classes at the mosque on the weekend, reached by bike in whatever weather the Netherlands has decided on. Al Kahaf Academy teaches Dutch students live and 1-on-1 from home, so a 30-minute lesson after a snack replaces that ride, and the evening belongs to the family again.",
          "Many of our students here come from Turkish and Moroccan families, with Dutch at school and another language at the kitchen table. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and we say upfront that we do not teach in Dutch. For most children that is no barrier, since English comes early in Dutch schools, and the Quran itself is read and corrected in Arabic either way. Parents can sit in on any class.",
          "Each child keeps one dedicated teacher who knows their reading, their weak letters and how fast they learn. A monthly progress update shows you exactly where Tajweed, fluency or memorisation stands, instead of a vague report twice a year. And because the whole country keeps one clock, CET in winter and CEST in summer, your slot stays at the same Dutch time when the clocks change in March and October.",
          "The school year here has its own rhythm: holidays staggered across the north, central and south regions, a busy Sinterklaas season in December, and prayer times that swing from Maghrib before half past four in winter to after half past nine in summer. Lessons bend around all of it. Keep them steady in term time, pause while you visit family, or step up in the summer break. In Ramadan, slots move around iftar and Taraweeh.",
        ],
        benefitsHeading: "What Dutch Families Get",
        benefits: [
          "After-school, evening and weekend slots in Dutch time, CET and CEST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no lock-in contract",
          "Pause or move lessons around regional school holidays, December celebrations, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Dutch Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: NL_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<NetherlandsExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Dutch Learners",
        title: "The Right Programme for Every Dutch Student",
        description:
          "Whether your child is sounding out their first Arabic letters, a teenager balancing Hifz with middelbare school, or an adult who wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: nlCourses,
      }}
      faqsSection={{
        badgeText: "Dutch Families Ask",
        title: "Frequently Asked Questions, Dutch Classes",
        faqs: NL_FAQS,
      }}
    />
  );
}
