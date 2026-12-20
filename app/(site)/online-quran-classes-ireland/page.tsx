import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-ireland", {
    title: "Online Quran Classes in Ireland",
    description:
      "Live 1-on-1 online Quran classes in Ireland for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida on Irish time.",
    path: "/online-quran-classes-ireland",
    keywords: [
      "online Quran classes Ireland",
      "Quran teacher Ireland",
      "online Quran classes for kids Ireland",
      "female Quran teacher Ireland",
      "online Hifz classes Ireland",
      "Quran classes Dublin",
      "Quran classes Cork",
      "Quran classes Galway",
      "Al Kahaf Academy",
    ],
  });
}

const IE_FAQS = [
  {
    question: "What time are online Quran classes in Ireland?",
    answer:
      "Every lesson is booked in Irish local time, so a 4:30pm class is 4:30pm at your house in January and in July. Ireland keeps the same clock as the UK: GMT in winter and Irish Standard Time, an hour ahead, in summer. The clocks go forward on the last Sunday of March and back on the last Sunday of October, and we confirm your slot with you before each change. Most families with school-age children pick a time between 3:30pm and 7:00pm, and evening slots run to 9:30pm for teenagers and working adults.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Ireland?",
    answer:
      "Yes. Girls and sisters anywhere in Ireland can have a female teacher, a Qariah or Hafiza, for every lesson. Classes are private and 1-on-1, so your daughter reads to one teacher and nobody else hears her mistakes. Parents are welcome to sit nearby and listen, which many mothers do for the first few weeks until their child settles.",
  },
  {
    question: "How much do online Quran classes cost in Ireland?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session with the same teacher. You can pay in euros by bank transfer or card, or in USD if you prefer. There is no long-term contract, and every new student begins with a free 3-day trial before any payment.",
  },
  {
    question: "Do classes run during mid-term breaks and the summer holidays?",
    answer:
      "Yes, lessons run all year. Irish primary schools are off for roughly two months in the summer, from late June to late August, with mid-term breaks in October and February and a fortnight at Christmas and Easter. Some families keep the same days through the breaks so the routine holds. Others pause while they visit family abroad, or add an extra lesson a week in the summer when the days are long. Tell your coordinator before the break and we will arrange whichever suits you.",
  },
  {
    question: "My child already goes to weekend school at the mosque. Is online still worth it?",
    answer:
      "For many families, yes, because the two do different jobs. Weekend school gives your child friends, confidence and a link to the local community. What a class of fifteen or twenty cannot give is a teacher listening to your child alone. In our lessons the teacher hears every letter your child reads and corrects Makharij on the spot. Plenty of parents keep the weekend school and use two or three online lessons a week for the reading progress itself.",
  },
  {
    question: "My teenager is facing the Leaving Certificate. Can they keep up Quran classes?",
    answer:
      "Yes, and the short lesson helps. Thirty minutes two or three times a week keeps Tajweed and memorisation moving without eating into study time. In the run-up to the exams in June we can switch to revision only, move the slot to the weekend, or pause for a few weeks and pick up again after the last paper. The teacher plans around the school calendar, not against it.",
  },
  {
    question: "We live in a small town with no local Quran teacher. Can you still teach us?",
    answer:
      "That is exactly who online classes suit best. Ireland's Muslim community is smaller and more spread out than in the UK, and outside Dublin, Cork and Galway many towns have a prayer room but no regular children's classes, and finding a female teacher locally can be near impossible. Your child gets the same dedicated teacher and the same correction as a child in Dublin, without the family having to drive to another county.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new student in Ireland gets a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school. No payment is taken and no card details are needed to book it.",
  },
];

const IE_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const IE_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (Irish time)",
    desc: "Primary school finishes in the mid afternoon and secondary not long after. A lesson at home after a snack leaves the evening free for homework and family time.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (Irish time)",
    desc: "For Leaving Certificate students, parents home from work, and anyone who learns better once the house has quietened down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend mornings suit families whose weekdays are packed, and sit comfortably around Saturday mosque school rather than clashing with it.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (Irish time)",
    desc: "For home-educating families, little ones who are freshest early, and adults on shifts who are free in the day.",
  },
];

function IrelandExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Irish Time, All Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Clocks Change, Your Class Time Does Not
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Ireland keeps the same time as the UK, GMT in winter and Irish Standard Time in
              summer. The clocks go forward on the last Sunday of March and back on the last
              Sunday of October. Your lesson stays at the same time on your kitchen clock either
              way, because we schedule in Irish local time and confirm the change with you before
              it happens.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">Irish Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">GMT</td>
                  <td className="px-5 py-4">It is dark by half past four in December and Maghrib falls in the late afternoon, so after-school slots sit neatly between school and dinner, with no trip out in the rain and dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">Irish Standard Time</td>
                  <td className="px-5 py-4">Long light evenings, with daylight past ten o&apos;clock in June. Children still have time to be outside after class, and evening lessons finish well before Maghrib.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">GMT or IST</td>
                  <td className="px-5 py-4">When Ramadan falls in summer, iftar and Taraweeh run very late this far north. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Because the clock matches London, families who move between Ireland and Britain keep
            the same slot with no conversion sums. If that is you, our{" "}
            <Link href="/online-quran-classes-uk" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              UK classes page
            </Link>{" "}
            explains how the same timetable works across the Irish Sea.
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
              Fitted Around the Irish School Year
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              School starts in late August or early September and runs to late May or June, with
              mid-term breaks in October and February and about two weeks off at Christmas and
              Easter. Primary children get the long summer, roughly two months. Our timetable
              bends around that rhythm instead of fighting it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Term Time</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Two or three short lessons a week after school. Enough to keep reading and
                memorisation moving, short enough that homework, training and family time survive.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Mid-Terms and Summer</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Keep the routine, pause for a trip to see family, or use the quiet weeks for extra
                revision. The long summer break is when many children finish a Juz they have been
                working on all year.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Junior and Leaving Cert Years</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Exam years do not have to mean dropping the Quran. Lessons shrink to revision,
                move to weekends, or pause for the exam weeks in June, then restart once the
                pressure lifts.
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
              In Dublin, Cork and Galway there are good weekend schools attached to the bigger
              mosques. In most other towns there is nothing of the kind. Here is the honest
              difference between the two, so you can judge what your child needs.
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
                  <td className="px-5 py-4">Any home in Ireland with an internet connection, town or countryside.</td>
                  <td className="px-5 py-4">Only where a mosque runs one, mostly the bigger cities. Many towns have none.</td>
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
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter evenings</td>
                  <td className="px-5 py-4">No driving in the dark and rain. Class starts on time whatever the weather.</td>
                  <td className="px-5 py-4">Dark by half past four in December, with a wet drive both ways.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Plenty of families keep both where both exist: weekend school for community, online
            lessons for progress. If your child has been on the same page of the Qaida for months,
            try the{" "}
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
              Families We Teach Across Ireland
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Ireland&apos;s Muslim community is younger and more spread out than Britain&apos;s.
              Most families are in the cities, but plenty are in towns where the nearest mosque
              school is an hour away. The class reaches all of them the same way.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Dublin</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Clonskeagh and Tallaght to Blanchardstown and Lucan, Dublin parents use online
                lessons to skip the evening drive across the city. Daughters can learn through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Cork</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Cork families often keep weekend school and add weekday 1-on-1 lessons for
                correction. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Galway</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Long winter evenings on the west coast make home lessons an easy choice. Children
                start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and stay with the same teacher as they grow.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Limerick and Waterford</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Smaller communities, same standard. The same Irish time, the same teacher, the
                same monthly progress update as a family in Dublin.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Smaller Towns</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In towns like Athlone, Drogheda, Tralee or Letterkenny there may be a prayer room
                but no regular classes for children. Online lessons mean a child there is not left
                waiting for a teacher who may never come.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Hifz Students</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Students ready to memorise move into{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>{" "}
                with a Sabaq, Sabaqi and Manzil routine. Families elsewhere in Europe can start
                from our{" "}
                <Link href="/online-quran-classes-europe" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Europe classes page
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesIrelandPage() {
  const dict = await getDictionary();
  const ieCourses = IE_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="ireland"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Ireland"
      path="/online-quran-classes-ireland"
      jsonLd={{
        name: "Online Quran Classes Ireland",
        description:
          "Live 1-on-1 online Quran classes for families in Ireland, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings on Irish time (GMT/IST).",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Ireland",
        description:
          "Live 1-on-1 Quran lessons for Muslim families in Ireland, from Dublin and Cork to Galway, Limerick and the smaller towns. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in Irish time.",
        badgeText: "For Families Across Ireland",
        imageSrc: "/images/mosques/ireland.png",
        imageAlt: "Islamic Cultural Centre of Ireland in Dublin, Online Quran Classes Ireland, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Irish Time",
        title: "Built Around Irish Family Life",
        paragraphs: [
          "Ask a parent in Tallaght, Blanchardstown or Cork city how the weekday evening goes and the answer is familiar. School finishes in the mid afternoon, there is homework, training, dinner, and in winter it has been dark since before the children got home. Al Kahaf Academy teaches Irish students live and 1-on-1 from home, so a 30-minute lesson after a snack fits into that evening without another drive across town in the rain.",
          "Ireland's Muslim community is smaller and younger than Britain's, and that shapes the problem parents face. Dublin, Cork and Galway have mosques with weekend schools. Outside them, many towns have a prayer room and nothing regular for children, and finding a qualified teacher locally, especially a female teacher for a daughter, can be near impossible. Online lessons close that gap: one dedicated teacher who knows your child's reading, their weak letters and how fast they learn, week after week.",
          "Classes are booked in Irish local time, the same clock as London, so when the clocks go forward in late March and back in late October your slot stays put. Winter brings early Maghrib and dark afternoons, summer brings daylight past ten o'clock and a very late iftar when Ramadan falls in June. We plan lesson times around all of it rather than expecting your family to bend around a fixed timetable.",
          "The school year here runs from late August or early September to late May or June, with mid-term breaks in October and February, a fortnight at Christmas and Easter, and the long summer off for primary children. Lessons can hold steady through term, pause while you travel to family, or step up in the summer when there is no school run. Teenagers facing the Junior and Leaving Certificate keep short lessons going, or pause for the exam weeks and restart after.",
        ],
        benefitsHeading: "What Irish Families Get",
        benefits: [
          "After-school, evening and weekend slots in Irish time, GMT and IST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in euros by bank transfer or card, or in USD, $30, $40 or $55 a month, no long-term contract",
          "Pause or move lessons around mid-term breaks, school holidays, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Irish Time",
        priceText: "From $30/month",
        priceNote: "Payable in EUR or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: IE_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<IrelandExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Irish Learners",
        title: "The Right Programme for Every Irish Student",
        description:
          "Whether your child is sounding out their first Arabic letters, a teenager balancing Hifz with Leaving Certificate study, or an adult who wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: ieCourses,
      }}
      faqsSection={{
        badgeText: "Irish Families Ask",
        title: "Frequently Asked Questions, Ireland Classes",
        faqs: IE_FAQS,
      }}
    />
  );
}
