import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-australia", {
    title: "Online Quran Classes in Australia",
    description:
      "Live 1-on-1 online Quran classes in Australia for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida, AEST to AWST.",
    path: "/online-quran-classes-australia",
    keywords: [
      "online Quran classes Australia",
      "Quran teacher Australia",
      "online Quran classes for kids Australia",
      "female Quran teacher Australia",
      "online Hifz classes Australia",
      "Quran classes Sydney",
      "Quran classes Melbourne",
      "Quran classes Brisbane",
      "Quran classes Perth",
      "Al Kahaf Academy",
    ],
  });
}

const AU_FAQS = [
  {
    question: "How do online Quran classes work across Australian time zones?",
    answer:
      "Your class is booked in your own local time, so a 4:30pm slot in Sydney is 4:30pm Sydney time every week, and a 4:30pm slot in Perth is 4:30pm Perth time. We teach across AEST and AEDT in Sydney, Melbourne and Canberra, AEST all year in Brisbane, ACST and ACDT in Adelaide, and AWST in Perth. When the clocks change in October and April, we confirm your local time with you so your slot does not move. Queensland and Western Australia do not change their clocks, which is why Brisbane sits an hour behind Sydney in summer and Perth sits two to three hours behind.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in Australia?",
    answer:
      "Yes. Girls and sisters in Australia can ask for a female teacher, a Qariah or Hafiza, for every class. Lessons are live and 1-on-1, never in a group with strangers, and parents are welcome to sit in and listen whenever they like. Many of our Australian families choose a female teacher for daughters from the very first trial class.",
  },
  {
    question: "How much do online Quran classes cost in Australia?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Each class is a 30-minute live 1-on-1 session. You can pay in Australian dollars by bank transfer or card, or in USD if you prefer. There is no lock-in contract, and every new student starts with a free 3-day trial before paying anything.",
  },
  {
    question: "Do classes run during Australian school holidays and term breaks?",
    answer:
      "Yes, classes run all year, including through the term breaks and the long summer holidays in December and January. The Australian school year has four terms, starting in late January and finishing in mid December, and exact dates differ a little by state. Some families keep the same routine through the holidays, some pause while they travel, and some add extra revision classes while school is out. Just message your coordinator before the break and we will set it up.",
  },
  {
    question: "My child already goes to a weekend madrasa. Can we do both?",
    answer:
      "Many Australian families do exactly that. Weekend madrasa gives children friends, community and a place in the local masjid. What it cannot always give is individual correction, because one teacher is listening to a whole class. Our 1-on-1 lessons fill that gap during the week: your child reads to one teacher who hears every letter and fixes Makharij mistakes on the spot. The two work well together, and we can plan lessons around what your child is covering at madrasa.",
  },
  {
    question: "What happens when daylight saving starts or we travel interstate?",
    answer:
      "Your slot stays at the same local time. When New South Wales, Victoria, South Australia, Tasmania and the ACT move their clocks in October and April, we message you to confirm the new arrangement so there is no confusion. If your family travels interstate for a few weeks, for example from Sydney to Perth, tell us before you go and we will shift the class to suit the time zone you are in, or pause it until you are home.",
  },
  {
    question: "Do you teach adults in Australia who work full time?",
    answer:
      "Yes. A good number of our Australian students are adults learning after work, including parents who want to read the Quran properly alongside their children. Evening slots between 7:00pm and 9:30pm local time suit most working adults, and weekend slots are there for anyone on shifts. Adults can start from Noorani Qaida if they are beginning again, or go straight into Tajweed correction if they already read.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new Australian student starts with a free 3-day trial of live 1-on-1 classes. The first class checks the student's current level, lets your child meet the teacher, and agrees the days and times that fit your family. No payment is taken and no card is needed to book the trial.",
  },
];

const AU_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const AU_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local Australian time)",
    desc: "The slots most school families pick. School finishes around 3pm in most states, so there is time for a snack and a rest before class, and the lesson is done before dinner and homework.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local Australian time)",
    desc: "For working adults, high-school students with afternoon sport or tutoring, and parents learning after the children are in bed.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend classes for families whose weekdays are full, and for students who want extra Hifz revision alongside weekend madrasa.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local Australian time)",
    desc: "For homeschooling families, younger children who learn best early, and adults who are free during the day.",
  },
];

const AU_TIMEZONE_ROWS = [
  {
    city: "Sydney, Melbourne, Canberra",
    zone: "AEST / AEDT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Clocks move forward in October and back in April. Your slot stays at the same local time.",
  },
  {
    city: "Brisbane and the Gold Coast",
    zone: "AEST all year",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Queensland does not use daylight saving, so Brisbane is an hour behind Sydney in summer.",
  },
  {
    city: "Adelaide",
    zone: "ACST / ACDT",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Half an hour behind Sydney. Clocks change with the other southern states.",
  },
  {
    city: "Perth",
    zone: "AWST all year",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Two hours behind Sydney in winter and three in summer. Perth families book in Perth time, not Sydney time.",
  },
];

function AustraliaExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Australian Time Zones
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Class Times in Your City
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Australia is a big country, and a class time that suits Sydney does not suit Perth.
              That is why every lesson is booked in your family&apos;s local time. A child in
              Lakemba and a child in Mirrabooka can both have a 4:30pm class, each at 4:30pm where
              they live.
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
                {AU_TIMEZONE_ROWS.map((row) => (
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
            When daylight saving starts or ends, we message you before the change so your class
            time is confirmed in plain local time. No family has to work out conversions on their
            own.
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
              Built Around the Australian School Year
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Australian children learn in four terms. Term 1 runs from late January to early
              April, Term 2 from late April to late June, Term 3 from mid July to mid September,
              and Term 4 from early October to mid December, followed by the long summer holidays.
              Exact dates shift a little from state to state, but the rhythm is the same
              everywhere, and our classes follow it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">During Term</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Short 30-minute lessons after school keep Quran learning steady without taking over
                the evening. Children still have time for homework, sport and family dinner.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Term Breaks</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Keep the routine going, pause while you travel, or add extra revision while school
                is out. Hifz students often use the two-week breaks to strengthen their Manzil
                revision.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Summer Holidays & Ramadan</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                The long December and January break is when many children make their biggest jump,
                with morning classes while the house is quiet. In Ramadan we move evening slots
                around iftar and Taraweeh so lessons never clash with worship.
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
              Online 1-on-1 or Weekend Madrasa?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Both have a place, and many of our Australian families use both. Here is the honest
              difference, so you can decide what your child needs most right now.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Weekend Madrasa</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Teacher attention</td>
                  <td className="px-5 py-4">One teacher listening to your child for the full 30 minutes, correcting every letter.</td>
                  <td className="px-5 py-4">One teacher shared across a class, so each child reads for a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Travel</td>
                  <td className="px-5 py-4">No travel. Class starts at home, on time, whatever the weather or traffic.</td>
                  <td className="px-5 py-4">A drive each way, which in Sydney or Melbourne traffic can take longer than the lesson.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Your child moves at their own pace, faster when ready, slower when a rule needs work.</td>
                  <td className="px-5 py-4">The class moves together, so quick learners wait and slower learners can fall behind.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Community</td>
                  <td className="px-5 py-4">Lessons are private, so there are no classmates. Parents can sit in on any class.</td>
                  <td className="px-5 py-4">Children learn with friends and feel part of the local masjid community.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Schedule</td>
                  <td className="px-5 py-4">Weekday after-school, evening or weekend slots in your local time, 7 days a week.</td>
                  <td className="px-5 py-4">Fixed weekend hours, usually Saturday or Sunday morning.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            If your child is happy at madrasa but their reading is not moving, weekday 1-on-1
            lessons are usually the missing piece. Start with the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>{" "}
            and hear the difference in how much correction your child gets.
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
              Families We Teach Across Australia
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most of our Australian students live in the big cities, in the suburbs where Muslim
              families have put down roots over two or three generations. Wherever you are, the
              class comes to your home.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Sydney</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Auburn and Lakemba to Bankstown and Liverpool, Sydney families book
                after-school slots that avoid the afternoon drive across the city. Girls can learn
                with a female teacher through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Melbourne</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Broadmeadows, Coburg, Sunshine and Dandenong families use weekday lessons to keep
                Tajweed correction going between weekend madrasa classes. See how our{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                is structured.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Brisbane</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Families in Kuraby, Underwood and Sunnybank Hills like that Brisbane time never
                changes. Your slot is the same in January and July, with no daylight saving
                shuffle.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Perth</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Mirrabooka, Thornlie and Cannington families book in Perth time. An after-school
                class in Perth is evening in Sydney, so your children learn at a sensible hour
                where they live.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Adelaide & Canberra</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Smaller communities, same standard. Children start with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and move into Hifz when they are ready, with a teacher who knows their reading
                well.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Everywhere Else</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Regional towns often have no madrasa at all. Online lessons mean a child in a
                country town gets the same teacher and the same correction as a child in Sydney,
                including our{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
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

export default async function OnlineQuranClassesAustraliaPage() {
  const dict = await getDictionary();
  const auCourses = AU_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="australia"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes Australia"
      path="/online-quran-classes-australia"
      jsonLd={{
        name: "Online Quran Classes Australia",
        description:
          "Live 1-on-1 online Quran classes for families in Australia, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings across AEST, ACST and AWST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in Australia",
        description:
          "Live 1-on-1 Quran lessons for Australian Muslim families, from Sydney and Melbourne to Brisbane, Perth and Adelaide. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, at after-school times in your own time zone.",
        badgeText: "For Families Across Australia",
        imageSrc: "/images/mosques/australia.png",
        imageAlt: "Auburn Gallipoli Mosque Sydney — Online Quran Classes Australia, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On Australian Time",
        title: "Built Around Australian Family Life",
        paragraphs: [
          "If you live in Auburn, Lakemba, Broadmeadows or Mirrabooka, you already know the afternoon routine. School finishes around 3pm, the roads fill up, and getting a child to a madrasa across the suburb can take longer than the lesson itself. Al Kahaf Academy teaches Australian students live and 1-on-1 from home instead, so the class starts on time and your child spends the half hour reading, not travelling.",
          "Australia runs on three main time zones, and only some states change their clocks. Sydney and Melbourne move to daylight saving in October, Brisbane does not, Adelaide sits half an hour behind Sydney, and Perth is two to three hours behind depending on the season. We book every class in your local time and confirm it with you whenever the clocks change, so a Tuesday 4:30pm class is always Tuesday 4:30pm at your house.",
          "Each student keeps one dedicated teacher who knows their reading, their weak letters and their pace. Lessons are explained in clear English, with Urdu or Arabic where the family prefers, and parents can sit in on any class. You also receive a monthly progress update, so you can see exactly how Tajweed, fluency or memorisation is moving, from the first Noorani Qaida lesson through to Hifz.",
          "The school year here runs from late January to mid December in four terms, with the long summer holidays over December and January. Our schedule bends around that rhythm. Keep lessons steady during term, pause while you travel in the holidays, or add extra revision when school is out. In Ramadan, evening slots move around iftar and Taraweeh.",
        ],
        benefitsHeading: "What Australian Families Get",
        benefits: [
          "After-school, evening and weekend slots in your own time zone, AEST, ACST or AWST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Pay in Australian dollars or USD, $30, $40 or $55 a month, with no lock-in contract",
          "Pause or move classes around school holidays, family travel and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, Australian Time",
        priceText: "From $30/month",
        priceNote: "Payable in AUD or USD • Includes 3-Day Free Trial • No long-term contract",
        slots: AU_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<AustraliaExtraSections />}
      programsSection={{
        eyebrow: "Programmes for Australian Learners",
        title: "The Right Programme for Every Australian Student",
        description:
          "Whether your child is starting with the Arabic alphabet after school, a teenager working towards Hifz alongside high school, or an adult returning to the Quran after years away, there is a structured path, all taught live and 1-on-1.",
        courses: auCourses,
      }}
      faqsSection={{
        badgeText: "Australian Families Ask",
        title: "Frequently Asked Questions, Australia Classes",
        faqs: AU_FAQS,
      }}
    />
  );
}
