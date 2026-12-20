import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-uk", {
    title: "Online Quran Classes in the UK",
    description:
      "Live 1-on-1 online Quran classes in the UK for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in GMT and BST.",
    path: "/online-quran-classes-uk",
    keywords: [
      "online Quran classes UK",
      "Quran teacher UK",
      "online Quran classes for kids UK",
      "female Quran teacher UK",
      "online Hifz classes UK",
      "Quran classes London",
      "Quran classes Birmingham",
      "Quran classes Manchester",
      "Quran classes Bradford",
      "Al Kahaf Academy",
    ],
  });
}

const UK_FAQS = [
  {
    question: "What time are online Quran classes in the UK?",
    answer:
      "Every class is booked in UK local time. A 4:30pm class is 4:30pm at your house in winter and summer, because we follow the clocks when they change between GMT and BST. Most families with school-age children pick a slot between 3:30pm and 7:00pm, straight after school. Evening slots up to 9:30pm suit teenagers and working adults, and weekend mornings are popular with families who want the weekdays kept free.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in the UK?",
    answer:
      "Yes. Girls and sisters can have a female teacher, a Qariah or Hafiza, for every single lesson. Classes are private and 1-on-1, so your daughter reads to one teacher and nobody else hears her mistakes. Parents are welcome to sit nearby and listen, which many mothers in London and Birmingham tell us they value in the first few weeks.",
  },
  {
    question: "How much do online Quran classes cost in the UK?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each lesson is a 30-minute live 1-on-1 session. You can pay in pounds sterling by bank transfer or card, or in USD if you prefer. There is no contract tying you in, and every new student begins with a free 3-day trial before any payment.",
  },
  {
    question: "Do classes run during half term and the school holidays?",
    answer:
      "Yes, lessons carry on through half terms and the long summer holiday. Some families keep the same days so the routine does not slip. Others pause while they visit family abroad, or add an extra lesson a week in the summer when there is no school run. Tell your coordinator before the break and we will arrange whichever suits you.",
  },
  {
    question: "My child already attends evening madrasa. Is online class still worth it?",
    answer:
      "For many UK families, yes, because the two do different jobs. Evening madrasa gives your child friends, discipline and a link to the local masjid. What a class of twenty cannot give is a teacher listening to your child alone. In our lessons the teacher hears every letter your child reads and corrects Makharij on the spot. Parents often keep madrasa for the community and use two or three online lessons a week for the actual reading progress.",
  },
  {
    question: "My teenager is doing GCSEs. Can they still keep up Quran classes?",
    answer:
      "Yes, and the short lesson length helps. A 30-minute class two or three times a week keeps Tajweed and memorisation moving without eating into revision time. In the run-up to exams we can drop to revision-only lessons, move the slot to the weekend, or pause for a few weeks and pick up again after the last paper. The teacher plans around the school calendar, not against it.",
  },
  {
    question: "My child is shy and barely reads aloud at madrasa. Will online help?",
    answer:
      "This is one of the most common reasons UK parents come to us. In a room full of children, a shy child reads quietly, gets passed over, and falls behind without anyone noticing. At home, with one patient teacher and a parent in the next room, the same child usually starts reading out loud within a few lessons. Because the teacher hears everything, small mistakes get fixed early instead of becoming habits.",
  },
  {
    question: "Is there a free trial before we enrol?",
    answer:
      "Yes. Every new UK student gets a free 3-day trial of live 1-on-1 classes. The first lesson checks your child's current level, lets them meet the teacher, and settles the days and times around school and madrasa. No payment is taken and no card details are needed to book it.",
  },
];

const UK_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const UK_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (UK time)",
    desc: "School ends around half past three in most of the UK. A lesson at home after a snack beats a tired child sitting in madrasa until seven, and homework still gets done.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (UK time)",
    desc: "For GCSE and A-level students, parents home from work, and anyone who learns better once the house has quietened down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend mornings suit families whose weekdays are packed with school, clubs and madrasa. Good for extra Hifz revision too.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (UK time)",
    desc: "For home-educating families, little ones who are freshest early, and adults on shifts who are free in the day.",
  },
];

function UkExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              An Honest Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Online 1-on-1 or Evening Madrasa?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              In much of the UK the pattern is set: school until half past three, then madrasa from
              five until seven. It has served generations well. But it is worth being honest about
              what each option actually gives your child.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Evening Madrasa</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Reading time</td>
                  <td className="px-5 py-4">Your child reads for most of the 30 minutes, with the teacher correcting as they go.</td>
                  <td className="px-5 py-4">In a class of fifteen or twenty, each child may read aloud for only a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Tiredness</td>
                  <td className="px-5 py-4">Lesson at home after a rest and a snack, finished before dinner.</td>
                  <td className="px-5 py-4">Two more hours in a classroom after a full school day, then homework after seven.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Moves at your child&apos;s speed. Quick learners are not held back, slower ones are not left behind.</td>
                  <td className="px-5 py-4">The whole class moves through the Qaida or Juz together, ready or not.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Private lessons, so no classmates. Parents can listen in whenever they wish.</td>
                  <td className="px-5 py-4">Friends, routine and a real connection to the local masjid and its teachers.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter evenings</td>
                  <td className="px-5 py-4">No walking home in the dark and rain. Class starts on time whatever the weather.</td>
                  <td className="px-5 py-4">Dark by half past four in December, with a cold walk or drive both ways.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Plenty of families keep both: madrasa for community, online lessons for progress. If
            your child has been on the same page of the Qaida for months, try the{" "}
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
              The School Year
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted Around British School Terms
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              The UK school year runs in three terms: autumn from September to December, spring
              from January to Easter, and summer from Easter to late July, with a half-term break
              in the middle of each. Our timetable bends around that rhythm instead of fighting it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Term Time</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Two or three short lessons a week after school. Enough to keep reading and
                memorisation moving, short enough that homework, clubs and family time survive.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Half Terms & Holidays</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Keep the routine, pause for a trip to see family, or use the quiet weeks for extra
                revision. The long summer break is when many children finish a Juz they have been
                working on all year.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">GCSE & A-Level Years</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Exam years do not have to mean dropping the Quran. Lessons shrink to revision,
                move to weekends, or pause for the exam weeks themselves, then restart once the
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
              GMT, BST & Ramadan
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Clocks Change, Your Class Time Does Not
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              British clocks go forward in late March and back in late October. Your lesson stays
              at the same time on your kitchen clock either way, because we schedule in UK local
              time and confirm the change with you before it happens.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Season</th>
                  <th className="px-5 py-4 font-bold">UK Clock</th>
                  <th className="px-5 py-4 font-bold">What It Means for Classes</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Winter</td>
                  <td className="px-5 py-4">GMT</td>
                  <td className="px-5 py-4">Maghrib falls in the late afternoon, so after-school slots sit neatly between school and dinner, with no trip out in the dark.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Summer</td>
                  <td className="px-5 py-4">BST</td>
                  <td className="px-5 py-4">Long light evenings. Children still have time to play out after class, and evening lessons finish well before Maghrib.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Ramadan</td>
                  <td className="px-5 py-4">GMT or BST</td>
                  <td className="px-5 py-4">When Ramadan falls in summer, iftar and Taraweeh run late. We move lessons earlier in the day or to weekends so children are not learning half asleep.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            Scotland and Northern Ireland keep the same clock as England and Wales, so a family in
            Glasgow and a family in London can hold the same slot with no conversion sums at all.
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
              Families We Teach Across the UK
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most of our UK students are in the cities where Muslim communities have been rooted
              for decades, but the class reaches any home with an internet connection.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">London</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Whitechapel and Tower Hamlets to Walthamstow and Ilford, London parents use
                online lessons to skip the evening journey across the borough. Daughters can learn
                through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>{" "}
                with a female teacher.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Birmingham</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Small Heath, Alum Rock and Sparkhill families often keep weekend madrasa and add
                weekday 1-on-1 lessons for correction. See how the{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                builds accurate reading step by step.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Manchester & Leeds</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Long winter evenings in the north make home lessons an easy choice. Children start
                with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and stay with the same teacher as they grow.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Bradford</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Manningham and Great Horton have strong madrasa traditions. Families here use
                online lessons for the one thing a busy class struggles to give: a teacher hearing
                their child alone, every lesson.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Leicester & Glasgow</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                The same UK time, the same teacher, the same monthly progress update. Students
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
                Plenty of towns have a small masjid but no regular madrasa. Online lessons mean a
                child there gets the same teaching as a child in London, without the family having
                to travel to the next city.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesUkPage() {
  const dict = await getDictionary();
  const ukCourses = UK_PROGRAM_SLUGS.map((slug) => getCourseBySlug(slug)).filter(
    Boolean,
  );

  return (
    <CountryLandingPage
      countryKey="uk"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes UK"
      path="/online-quran-classes-uk"
      jsonLd={{
        name: "Online Quran Classes UK",
        description:
          "Live 1-on-1 online Quran classes for families in the UK, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings in GMT/BST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in the UK",
        description:
          "Live 1-on-1 Quran lessons for British Muslim families, from London and Birmingham to Manchester, Bradford and Glasgow. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in UK time.",
        badgeText: "For Families Across the UK",
        imageSrc: "/images/mosques/uk.png",
        imageAlt: "London Central Mosque — Online Quran Classes UK, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On UK Time",
        title: "Built Around British Family Life",
        paragraphs: [
          "Ask any parent in Whitechapel, Small Heath or Manningham how the weekday evening goes and you will hear the same story. School finishes around half past three, there is a rush for food and a change of clothes, then madrasa from five until seven, then homework with a tired child. Al Kahaf Academy teaches UK students live and 1-on-1 from home, so a 30-minute lesson after a snack replaces that second shift, and the evening belongs to the family again.",
          "Each child keeps one dedicated teacher who knows their reading, their weak letters and how fast they learn. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in whenever they like. A monthly progress update shows you exactly where Tajweed, fluency or memorisation stands, instead of a vague report at the end of term.",
          "Classes are booked in UK local time, so when the clocks go forward in late March and back in late October, your slot stays put. Winter brings early Maghrib and dark afternoons, summer brings long light evenings, and Ramadan sometimes means Taraweeh finishing close to midnight. We plan lesson times around all of it, rather than expecting your family to bend around a fixed timetable.",
          "The school year here has its own rhythm: autumn, spring and summer terms, half-term breaks, and the long holiday from late July to early September. Lessons can hold steady through term, pause while you travel, or step up in the summer when there is no school run. Teenagers facing GCSEs and A-levels keep short lessons going, or pause for exam weeks and restart after.",
        ],
        benefitsHeading: "What UK Families Get",
        benefits: [
          "After-school, evening and weekend slots in UK time, GMT and BST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in pounds sterling by bank transfer or card, $30, $40 or $55 a month, no lock-in contract",
          "Pause or move lessons around half term, school holidays, exams and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, UK Time",
        priceText: "From $30/month",
        priceNote: "Payable in GBP or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: UK_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<UkExtraSections />}
      programsSection={{
        eyebrow: "Programmes for UK Learners",
        title: "The Right Programme for Every UK Student",
        description:
          "Whether your child is sounding out their first Arabic letters, a teenager balancing Hifz with GCSE revision, or an adult who wants to read the Quran properly at last, there is a clear path, taught live and 1-on-1.",
        courses: ukCourses,
      }}
      faqsSection={{
        badgeText: "UK Families Ask",
        title: "Frequently Asked Questions, UK Classes",
        faqs: UK_FAQS,
      }}
    />
  );
}
