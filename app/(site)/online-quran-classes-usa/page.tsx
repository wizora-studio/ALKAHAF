import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import CountryLandingPage from "@/components/sections/country-landing-page";
import { getDictionary } from "@/lib/dictionary";
import { getCourseBySlug } from "@/lib/courses-data";
import { buildCmsMergedMetadata } from "@/lib/cms-public";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("online-quran-classes-usa", {
    title: "Online Quran Classes in the USA",
    description:
      "Live 1-on-1 online Quran classes in the USA for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida, EST to PST.",
    path: "/online-quran-classes-usa",
    keywords: [
      "online Quran classes USA",
      "Quran teacher USA",
      "online Quran classes for kids USA",
      "female Quran teacher USA",
      "online Hifz classes USA",
      "Quran classes New York",
      "Quran classes Houston",
      "Quran classes Chicago",
      "Quran classes Dearborn",
      "Al Kahaf Academy",
    ],
  });
}

const USA_FAQS = [
  {
    question: "How do online Quran classes work across US time zones?",
    answer:
      "Your class is booked in your own local time. A 4:30pm lesson in New York is 4:30pm Eastern, while a family in Los Angeles books 4:30pm Pacific, even though those are three hours apart. We teach across Eastern, Central, Mountain and Pacific time, 7 days a week. When daylight saving begins on the second Sunday of March and ends on the first Sunday of November, your slot stays at the same local time and we confirm it with you before the change. Arizona does not change its clocks, so Phoenix families simply keep the same time all year.",
  },
  {
    question: "Can my daughter learn with a female Quran teacher in the USA?",
    answer:
      "Yes. Girls and sisters anywhere in the USA can ask for a female teacher, a Qariah or Hafiza, for every lesson. Classes are live and 1-on-1, never in a group with strangers, and a parent can sit beside the screen and listen in whenever they wish. Many American families request a female teacher for their daughters from the first trial class onward.",
  },
  {
    question: "How much do online Quran classes cost in the USA?",
    answer:
      "Plans are $30 a month for 2 days a week, $40 a month for 3 days, and $55 a month for 5 days. Every class is a 30-minute live 1-on-1 session with the same teacher. You pay in US dollars by card or bank transfer, with no currency conversion and no long-term contract. Every new student begins with a free 3-day trial before paying anything.",
  },
  {
    question: "Do classes run during summer break and school holidays?",
    answer:
      "Yes, we teach all year. The American school year generally runs from August or September to May or June, with breaks at Thanksgiving, over the winter holidays, and again in spring. Some families keep the same days through every break, some pause while they visit relatives, and many use the long summer break to add extra classes while school is out. Tell your coordinator what your family needs and the schedule bends around it.",
  },
  {
    question: "My child attends weekend Islamic school. Can we do both?",
    answer:
      "Plenty of our US families do exactly that, and the two fit together well. Weekend Islamic school gives your child Muslim friends, a connection to the masjid, and lessons in Seerah and manners. What a busy weekend class cannot always give is individual listening time, because one teacher is hearing a whole room of children read. Our weekday 1-on-1 lessons cover that gap: your child reads to one teacher who catches every Makharij mistake as it happens. We can also follow the same Surahs your child is working on at Islamic school.",
  },
  {
    question: "What if soccer practice or tutoring clashes with our class time?",
    answer:
      "That is normal American family life, and the schedule is built for it. If a season of after-school sport, a tutoring block, or a school event lands on your class time, message your coordinator and we will move the lesson to another slot that week. Because classes run 7 days a week from after school into the evening, there is almost always a time that works without dropping the lesson.",
  },
  {
    question: "Do you teach adults and college students in the USA?",
    answer:
      "Yes. Alongside children, we teach working adults, college students, and parents who decided to fix their own reading while their children learn. Evening slots between 7:00pm and 9:30pm local time suit most adults, and weekend slots help anyone working shifts. Adults who are starting again begin with Noorani Qaida, and those who already read go straight into Tajweed correction.",
  },
  {
    question: "Is there a free trial class before we enrol?",
    answer:
      "Yes. Every new student in the USA starts with a free 3-day trial of live 1-on-1 classes. The first session checks the student's current level, introduces the teacher, and settles the days and times that suit your family. No payment is taken and no card is needed to book the trial.",
  },
];

const USA_PROGRAM_SLUGS = ["noorani-qaida", "tajweed", "hifz", "arabic"];

const USA_TIMINGS = [
  {
    title: "After School",
    timing: "3:30 PM – 7:00 PM (your local US time)",
    desc: "Where most school families land. There is time to get home, eat something, and settle before class, and the lesson ends before dinner and homework take over the evening.",
  },
  {
    title: "Evenings",
    timing: "7:00 PM – 9:30 PM (your local US time)",
    desc: "For high-school students with afternoon sports or tutoring, college students, and parents learning once the house quiets down.",
  },
  {
    title: "Weekends",
    timing: "Saturday & Sunday, flexible slots",
    desc: "Weekend lessons that sit comfortably around Saturday or Sunday Islamic school, including extra Hifz revision for students memorising steadily.",
  },
  {
    title: "Mornings",
    timing: "Flexible morning slots (your local US time)",
    desc: "For homeschooling families, younger children who focus best early, and adults whose workdays start late.",
  },
];

const USA_TIMEZONE_ROWS = [
  {
    zone: "Eastern (EST / EDT)",
    cities: "New York, Atlanta, Dearborn and Detroit",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Clocks spring forward in March and fall back in November. Your slot stays at the same local time.",
  },
  {
    zone: "Central (CST / CDT)",
    cities: "Chicago, Houston, Dallas",
    slot: "3:30 PM – 7:00 PM local time",
    note: "An hour behind the East Coast. A Chicago family and a New York family can both book 4:30pm, each in their own time.",
  },
  {
    zone: "Mountain (MST / MDT)",
    cities: "Denver, Salt Lake City, Phoenix",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Arizona does not observe daylight saving, so Phoenix keeps the same offset all year while Denver shifts.",
  },
  {
    zone: "Pacific (PST / PDT)",
    cities: "Los Angeles, Seattle, the Bay Area",
    slot: "3:30 PM – 7:00 PM local time",
    note: "Three hours behind New York. West Coast children learn after their school day, not in the middle of it.",
  },
];

function UsaExtraSections() {
  return (
    <>
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="max-w-3xl mb-10 space-y-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#C5A059]/30 text-xs font-bold uppercase tracking-wider text-[#9F7A38]">
              Four Time Zones, One Schedule
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Class Times From Coast to Coast
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              When it is 4:30pm in Jackson Heights, it is 1:30pm in Los Angeles and children there
              are still in class. That is why we never book American families on one national
              clock. Every lesson is set in the time zone your family actually lives in.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold">Time Zone</th>
                  <th className="px-5 py-4 font-bold">Cities</th>
                  <th className="px-5 py-4 font-bold">Popular After-School Slot</th>
                  <th className="px-5 py-4 font-bold">Good to Know</th>
                </tr>
              </thead>
              <tbody>
                {USA_TIMEZONE_ROWS.map((row) => (
                  <tr key={row.zone} className="border-t border-[#EAE3D6] text-[#5C4A3A]">
                    <td className="px-5 py-4 font-semibold text-[#2D1C13]">{row.zone}</td>
                    <td className="px-5 py-4">{row.cities}</td>
                    <td className="px-5 py-4">{row.slot}</td>
                    <td className="px-5 py-4">{row.note}</td>
                  </tr>
                ))}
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
              The School Calendar
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]">
              Fitted Around the American School Year
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              School starts in August or September depending on your state, breaks for Thanksgiving
              and the winter holidays, pauses again in spring, and lets out in May or June for a
              long summer. Quran learning does not have to stop and start with that calendar, but
              it should respect it.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">During the School Year</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                A 30-minute lesson after school is short enough to survive homework, soccer
                practice and tutoring. Steady small classes beat one long weekend session that
                keeps getting cancelled.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Thanksgiving, Winter & Spring Breaks</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Visiting family in another state? Pause the lessons or shift them to the time zone
                you are in. Staying home? Keep the routine, or use quiet mornings for extra
                revision.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Summer Break & Ramadan</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Summer is when many of our US students jump a level, with morning classes before
                the day fills up. In Ramadan, evening lessons move around iftar and Taraweeh,
                which matters in northern states where Maghrib falls late in summer.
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
              Online 1-on-1 or Weekend Islamic School?
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Most American Muslim families know weekend Islamic school well, and many of our
              students attend one. Here is how the two differ, so you can judge what your child
              needs on top of it, or instead of it.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-[#EAE3D6]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="bg-[#FAF7F2] text-[#2D1C13]">
                  <th className="px-5 py-4 font-bold"></th>
                  <th className="px-5 py-4 font-bold">Al Kahaf Online 1-on-1</th>
                  <th className="px-5 py-4 font-bold">Weekend Islamic School</th>
                </tr>
              </thead>
              <tbody className="text-[#5C4A3A]">
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Reading time</td>
                  <td className="px-5 py-4">Your child reads for most of the 30 minutes, with correction on every letter.</td>
                  <td className="px-5 py-4">Reading is shared across the class, so each child may read for only a few minutes.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">The drive</td>
                  <td className="px-5 py-4">None. Class begins at home, on time, in any weather.</td>
                  <td className="px-5 py-4">A drive each way, which in Houston or Los Angeles traffic can swallow the morning.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Pace</td>
                  <td className="px-5 py-4">Lessons move at your child&apos;s speed, ahead when ready, slower where a rule needs work.</td>
                  <td className="px-5 py-4">The class moves as one, so fast readers wait and struggling readers can quietly fall behind.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">Friends & community</td>
                  <td className="px-5 py-4">Private lessons, so no classmates. A parent can sit in on any session.</td>
                  <td className="px-5 py-4">Muslim friends, Seerah and manners lessons, and a real bond with the local masjid.</td>
                </tr>
                <tr className="border-t border-[#EAE3D6]">
                  <td className="px-5 py-4 font-semibold text-[#2D1C13]">When it happens</td>
                  <td className="px-5 py-4">Weekday after-school, evening or weekend slots in your time zone, 7 days a week.</td>
                  <td className="px-5 py-4">Fixed Saturday or Sunday hours set by the masjid.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-base text-[#5C4A3A] leading-relaxed max-w-3xl">
            If weekend school gives your child community but their reading is standing still,
            weekday 1-on-1 lessons are usually the piece that is missing. Try the{" "}
            <Link href="/free-trial" className="font-semibold text-[#9F7A38] underline underline-offset-4">
              free 3-day trial
            </Link>{" "}
            and listen to how much correction your child receives in half an hour.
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
              Families We Teach Across the USA
            </h2>
            <p className="text-base sm:text-lg text-[#5C4A3A] leading-relaxed">
              Our American students are spread from Queens to California, in the neighbourhoods
              where Muslim families have built their lives over decades. The teacher comes to your
              home, wherever that is.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">New York & New Jersey</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                From Jackson Heights in Queens to Brooklyn and across into New Jersey, families
                book Eastern-time slots that spare them the cross-town trip after school. Daughters
                can learn with a female teacher through our{" "}
                <Link href="/quran-classes-for-sisters" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  classes for sisters
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Chicago</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Around Devon Avenue and the suburbs beyond it, parents use weekday lessons to keep
                Tajweed correction going between weekend classes. See how our{" "}
                <Link href="/courses/tajweed" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Tajweed course
                </Link>{" "}
                is built.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Dearborn & Detroit</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                In one of the oldest Muslim communities in America, families still choose 1-on-1
                lessons for the one thing a full classroom cannot offer: a teacher listening to
                their child alone, every class.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Houston & Dallas</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Texas distances are real, and so is Texas traffic. Central-time lessons at home
                mean the half hour goes to reading, not to the freeway. Children begin with{" "}
                <Link href="/quran-classes-for-kids" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  Quran classes for kids
                </Link>{" "}
                and grow from there.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Atlanta</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Atlanta families fit Eastern-time lessons around school, sport and the drive home,
                then use the summer break to push memorisation forward with our{" "}
                <Link href="/online-hifz-classes" className="font-semibold text-[#9F7A38] underline underline-offset-4">
                  online Hifz classes
                </Link>
                .
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#EAE3D6] p-6 space-y-2">
              <h3 className="text-lg font-bold text-[#2D1C13]">Los Angeles & Everywhere Else</h3>
              <p className="text-[#5C4A3A] leading-relaxed">
                Pacific-time families book after their own school day ends, and smaller towns with
                no Islamic school nearby get the same teacher and the same correction as a family
                in New York.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function OnlineQuranClassesUsaPage() {
  const dict = await getDictionary();
  const usaCourses = USA_PROGRAM_SLUGS.map((slug) =>
    getCourseBySlug(slug),
  ).filter(Boolean);

  return (
    <CountryLandingPage
      countryKey="usa"
      dict={{ navigation: dict.navigation, footer: dict.footer, contact: dict.contact }}
      breadcrumbName="Online Quran Classes USA"
      path="/online-quran-classes-usa"
      jsonLd={{
        name: "Online Quran Classes USA",
        description:
          "Live 1-on-1 online Quran classes for families in the USA, Tajweed, Hifz and Noorani Qaida with certified male and female teachers, after-school timings across EST, CST, MST and PST.",
        price: "30",
      }}
      hero={{
        title: "Online Quran Classes in the USA",
        description:
          "Live 1-on-1 Quran lessons for American Muslim families, from New York and Chicago to Houston, Dearborn and Los Angeles. Tajweed, Hifz and Noorani Qaida with certified male and female teachers, timed to your own time zone.",
        badgeText: "For Families Across the USA",
        imageSrc: "/images/mosques/usa.png",
        imageAlt: "Islamic Center of America — Online Quran Classes USA, Al Kahaf Academy",
        primaryAction: { text: "Book 3-Day Free Trial", href: "/free-trial" },
        secondaryAction: { text: "View Monthly Fee Plans", href: "/pricing" },
      }}
      overview={{
        eyebrow: "Quran Learning, On US Time",
        title: "Built Around American Family Life",
        paragraphs: [
          "Ask any parent in Jackson Heights, on Devon Avenue in Chicago, or in Dearborn how the weekday afternoon goes. School lets out mid-afternoon, then come soccer practice, tutoring, the drive home through traffic, dinner and homework. Somewhere in that rush, Quran learning has to fit. Al Kahaf Academy teaches American students live and 1-on-1 from home, so the lesson starts when it should and your child spends the half hour reading instead of sitting in a car.",
          "The United States runs on four main time zones, and that shapes everything about scheduling. When a child in New York sits down for a 4:30pm class, it is 3:30pm in Chicago, 2:30pm in Denver and 1:30pm in Los Angeles, where school is still in session. We book every family in their own local time, Eastern, Central, Mountain or Pacific, and when daylight saving shifts the clocks in March and November, your slot stays exactly where it was.",
          "Your child keeps one dedicated teacher who knows their reading, their stubborn letters and the speed they learn at. Lessons are explained in clear English, with Urdu or Arabic when a family prefers it, and a parent is welcome to sit in on any class. Each month you receive a progress update, so Tajweed, fluency and memorisation are things you can watch improving rather than hope about, from the first Noorani Qaida lesson to full Hifz.",
          "The school year here begins in August or September and ends in May or June, with Thanksgiving, winter and spring breaks along the way and a long summer at the end. Our schedule follows that rhythm. Lessons stay steady during term, pause or shift when you travel to family, and often increase over the summer when children finally have quiet mornings. In Ramadan, evening classes move around iftar and Taraweeh.",
        ],
        benefitsHeading: "What US Families Get",
        benefits: [
          "After-school, evening and weekend slots in your own time zone, EST, CST, MST or PST, 7 days a week",
          "Female Qariahs and Hafizas for girls and sisters, male teachers for boys and men",
          "A free 3-day trial of live classes before you pay anything, no card needed",
          "Monthly progress updates on Tajweed, fluency and memorisation",
          "Simple USD pricing, $30, $40 or $55 a month, with no long-term contract",
          "Reschedule around sports seasons, school events, family travel and Ramadan",
        ],
      }}
      timingsCard={{
        eyebrow: "Class Timings, US Time",
        priceText: "From $30/month",
        priceNote: "Payable in USD • Includes 3-Day Free Trial • No long-term contract",
        slots: USA_TIMINGS,
        ctaText: "Book 3-Day Free Trial",
        ctaHref: "/free-trial",
      }}
      extraSections={<UsaExtraSections />}
      programsSection={{
        eyebrow: "Programmes for US Learners",
        title: "The Right Programme for Every US Student",
        description:
          "A young child sounding out the Arabic alphabet after school, a teenager carrying Hifz alongside high school, a parent returning to the Quran after twenty years. Each of them follows a clear path, taught live and 1-on-1.",
        courses: usaCourses,
      }}
      faqsSection={{
        badgeText: "US Families Ask",
        title: "Frequently Asked Questions, US Classes",
        faqs: USA_FAQS,
      }}
    />
  );
}
