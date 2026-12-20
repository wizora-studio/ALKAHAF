import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PagesHero from "@/components/sections/pageshero";
import ContactForm from "@/components/sections/contact-form";
import Newsletter from "@/components/sections/newsletter";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs, ENTITY_STATEMENT, FAQPageJsonLd } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsText } from "@/lib/cms-sections";
import { HelpCircle, ArrowRight, BookOpen, Clock, CreditCard, Users } from "lucide-react";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("faq", {
    title: "Online Quran Classes FAQs & Trial Info",
    description:
      "Answers about our live 1-on-1 online Quran classes: the free 3-day trial, male and female teachers, monthly fees, class times and how lessons run online.",
    path: "/faq",
    keywords: [
      "Online Quran classes FAQ",
      "Al Kahaf Academy FAQ",
      "Online Quran tuition questions",
      "Quran classes free trial questions",
      "Female Quran tutor FAQ",
    ],
  });
}

interface FaqCategory {
  id: string;
  title: string;
  subtitle: string;
  items: { question: string; answer: string }[];
}

const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "general-admissions",
    title: "General & Free Trial Questions",
    subtitle: "How our 1-on-1 online Quran academy and 3-day free trial work.",
    items: [
      {
        question: "What is the official website of Al Kahaf Academy?",
        answer: `${ENTITY_STATEMENT} We provide live 1-on-1 online Quran, Tajweed, Hifz, Arabic, and Islamic Studies classes worldwide via Zoom and Google Meet.`,
      },
      {
        question: "How does the 3-day free trial work?",
        answer:
          "After you submit our quick registration form or message us on WhatsApp (+92 322 2597066), our academic coordinator schedules three 30-minute 1-on-1 sessions with a certified tutor. No credit card is required during the trial.",
      },
      {
        question: "What is the minimum age to enroll a child?",
        answer:
          "Children can begin our Foundational Noorani Qaida program from age 4. Our tutors use screen-shared colorful Qaida lessons, phonetic repetition, and short interactive activities tailored to young learners.",
      },
      {
        question: "Do you teach adult beginners and sisters?",
        answer:
          "Yes. We offer private 1-on-1 Quran and Tajweed classes for adult brothers and sisters of all backgrounds, including complete beginners and reverts.",
      },
    ],
  },
  {
    id: "courses-curriculum",
    title: "Courses, Tajweed & Hifz Curriculum",
    subtitle: "Questions about Noorani Qaida, Tajweed rules, Hifz memorization, and Islamic Studies.",
    items: [
      {
        question: "Should a beginner start with Noorani Qaida or direct Quran reading?",
        answer:
          "If a student does not yet recognize all 29 Arabic letters in joined forms or struggles with vowel signs (Harakat, Sukoon, Madd, and Shaddah), starting with Noorani Qaida is strongly recommended. It takes 3 to 6 months on average and builds permanent reading accuracy.",
      },
      {
        question: "How long does it take to learn Tajweed online?",
        answer:
          "Students who already read Arabic script typically master foundational Tajweed rules in 3 to 4 months (attending 3 to 5 classes per week) and achieve fluent applied recitation across the Mushaf within 6 to 12 months.",
      },
      {
        question: "How is the Online Hifz program structured?",
        answer:
          "Every Hifz student follows a 3-tier daily retention cycle: Sabaq (new daily verses), Sabaqi (recent Juz revision from the past 7–10 days), and Manzil (older memorized Juz rotation) to prevent forgetting.",
      },
      {
        question: "Is Islamic Studies and Tarbiyah included in regular Quran classes?",
        answer:
          "Yes. Every Quran session dedicates time to essential Masnoon Duas, Salah steps, Wudu, and Islamic manners (Akhlaq), or you can enroll in our dedicated Islamic Studies & Tarbiyah track.",
      },
    ],
  },
  {
    id: "teachers-safeguarding",
    title: "Teachers & Child Safeguarding",
    subtitle: "Information about our male and female Quran instructors and classroom safety.",
    items: [
      {
        question: "Do you provide female Quran teachers for sisters and girls?",
        answer:
          "Yes. We have a full team of certified female Quran teachers (Qariahs and Hafizas) available across morning, afternoon, evening, and weekend time slots for sisters and young girls.",
      },
      {
        question: "What qualifications do Al Kahaf Academy teachers hold?",
        answer:
          "Our instructors are certified Huffaz, Qaris, Qariahs, and Islamic scholars who have passed our 5-step vetting process: credential verification, live Makharij testing, English communication assessment, identity screening, and digital pedagogy training.",
      },
      {
        question: "Can we change our assigned teacher if needed?",
        answer:
          "Yes. If your child or family prefers a different teaching style or schedule, we arrange a tutor replacement promptly at no extra charge.",
      },
    ],
  },
  {
    id: "schedule-pricing",
    title: "Scheduling, Time Zones & Tuition Plans",
    subtitle: "How class timings, rescheduling, and monthly tuition plans work.",
    items: [
      {
        question: "Which countries and time zones do you serve?",
        answer:
          "Because our faculty operates 24/7, we teach students across the USA, Canada, UK, Europe, Australia, New Zealand, and the Middle East in their local afternoon, evening, or weekend hours.",
      },
      {
        question: "How much do online Quran classes cost per month?",
        answer:
          "Our monthly 1-on-1 plans start at $30/month for 2 days/week (8 classes/month), $40/month for 3 days/week (12 classes/month), and $55/month for 5 days/week (20 classes/month). Each session is 30 minutes.",
      },
      {
        question: "Do you offer family or sibling discounts?",
        answer:
          "Yes. Families enrolling two or more siblings, or students taking multiple weekly tracks, receive custom family tuition discounts.",
      },
      {
        question: "What is the duration of each class?",
        answer:
          "Classes are available in 30-minute (half hour) or 1-hour sessions of focused 1-on-1 instruction, depending on your preferred schedule and learning plan.",
      },
      {
        question: "How do you collect fee?",
        answer:
          "We accept secure payment through any Debit/Credit Card (Visa, MasterCard, Amex), direct bank transfer in your local currency ($ USD, £ GBP, A$ AUD, C$ CAD, € EUR), or any money transfer app like MoneyGram, Western Union, and Remitly.",
      },
      {
        question: "What happens if a student misses a scheduled class?",
        answer:
          "With advance notice to our academic coordinator, missed classes can be rescheduled for a make-up slot during the week or weekend.",
      },
    ],
  },
];

export default async function FaqHubPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("faq"),
  ]);
  const s = cmsPage?.sections;
  const resolvedCategories = FAQ_CATEGORIES.map((cat, cIdx) => ({
    ...cat,
    title: cmsText(s, `faqPage.cat${cIdx}.title`, cat.title),
    subtitle: cmsText(s, `faqPage.cat${cIdx}.subtitle`, cat.subtitle),
    items: cat.items.map((item, iIdx) => ({
      question: cmsText(s, `faqPage.cat${cIdx}.q${iIdx}`, item.question),
      answer: cmsText(s, `faqPage.cat${cIdx}.a${iIdx}`, item.answer),
    })),
  }));
  const allFaqs = resolvedCategories.flatMap((cat) => cat.items);

  return (
    <main className="bg-[#FCFBF8] text-[#2D1C13] overflow-hidden min-h-screen">
      <FAQPageJsonLd faqs={allFaqs} />
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "FAQ", href: "/faq" }]} />

      <PagesHero
        title={cmsPage?.h1 || "Frequently Asked Questions"}
        description={
          cmsPage?.subtitle ||
          "Complete answers about our 1-on-1 online Quran courses, 3-day free trial, certified male & female teachers, flexible time zones, and affordable monthly plans."
        }
        imageSrc={cmsPage?.hero_image_url || "/images/online-quran-students.png"}
        imageAlt={cmsPage?.hero_image_alt || "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor"}
        badge={{
          text: cmsPage?.hero_badge || "Parent & Student Help Center",
          icon: HelpCircle,
        }}
        primaryAction={{
          text: cmsPage?.primary_cta_label || "Book 3-Day Free Trial",
          href: cmsPage?.primary_cta_href || "/free-trial",
        }}
        secondaryAction={{
          text: cmsPage?.secondary_cta_label || "View Pricing Plans",
          href: cmsPage?.secondary_cta_href || "/pricing",
        }}
      />

      {/* Quick Category Jump Links */}
      <section className="py-12 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="#general-admissions"
              className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] hover:border-[#C5A059] transition-all"
            >
              <HelpCircle className="w-5 h-5 text-[#C5A059] shrink-0" />
              <span className="font-bold text-sm text-[#2D1C13]">General &amp; Free Trial</span>
            </a>
            <a
              href="#courses-curriculum"
              className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] hover:border-[#C5A059] transition-all"
            >
              <BookOpen className="w-5 h-5 text-[#C5A059] shrink-0" />
              <span className="font-bold text-sm text-[#2D1C13]">Courses &amp; Curriculum</span>
            </a>
            <a
              href="#teachers-safeguarding"
              className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] hover:border-[#C5A059] transition-all"
            >
              <Users className="w-5 h-5 text-[#C5A059] shrink-0" />
              <span className="font-bold text-sm text-[#2D1C13]">Teachers &amp; Safety</span>
            </a>
            <a
              href="#schedule-pricing"
              className="flex items-center gap-3 p-4 rounded-2xl bg-[#FAF7F2] border border-[#EAE3D6] hover:border-[#C5A059] transition-all"
            >
              <CreditCard className="w-5 h-5 text-[#C5A059] shrink-0" />
              <span className="font-bold text-sm text-[#2D1C13]">Schedule &amp; Pricing</span>
            </a>
          </div>
        </div>
      </section>

      {/* Full Crawlable SSR FAQ Sections */}
      <section className="py-16 md:py-24 bg-[#FAF7F2]">
        <div className="max-w-5xl mx-auto px-5 sm:px-10 space-y-16">
          {resolvedCategories.map((category, cIdx) => (
            <div key={category.id} id={category.id} className="space-y-6 scroll-mt-28">
              <div className="border-b border-[#EAE3D6] pb-4">
                <h2
                  data-cms={`faqPage.cat${cIdx}.title`}
                  className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]"
                >
                  {category.title}
                </h2>
                <p
                  data-cms={`faqPage.cat${cIdx}.subtitle`}
                  className="text-sm sm:text-base text-[#5C4A3E] mt-1"
                >
                  {category.subtitle}
                </p>
              </div>

              <div className="space-y-4">
                {category.items.map((item, idx) => (
                  <article
                    key={idx}
                    className="bg-white rounded-2xl p-6 sm:p-7 border border-[#EAE3D6] shadow-xs space-y-2.5"
                  >
                    <h3
                      data-cms={`faqPage.cat${cIdx}.q${idx}`}
                      className="text-lg sm:text-xl font-serif font-bold text-[#2D1C13]"
                    >
                      {item.question}
                    </h3>
                    <p
                      data-cms={`faqPage.cat${cIdx}.a${idx}`}
                      className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
                    >
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Helpful Internal Links Banner */}
      <section className="py-14 bg-white border-t border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <h2
              data-cms="faqPage.bannerTitle"
              className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1C13]"
            >
              {cmsText(s, "faqPage.bannerTitle", "Ready to Experience a Free 1-on-1 Quran Class?")}
            </h2>
            <p className="text-sm sm:text-base text-[#5C4A3E]">
              Explore our specialized <Link href="/courses" className="text-[#9F7A38] font-bold hover:underline">online Quran courses</Link>, meet our <Link href="/teachers" className="text-[#9F7A38] font-bold hover:underline">certified male &amp; female teachers</Link>, or book your 3-day free trial now.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href={cmsHref(s, "faqPage.ctaHref", "/free-trial")}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-bold text-white bg-[#C5A059] hover:bg-[#B38F46] text-sm transition-all shadow-md"
            >
              <span data-cms="faqPage.ctaLabel" data-cms-href="faqPage.ctaHref">
                {cmsText(s, "faqPage.ctaLabel", "Start 3-Day Free Trial")}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={cmsHref(s, "faqPage.secHref", "/courses")}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-xl font-bold text-[#2D1C13] bg-[#FAF7F2] border border-[#EAE3D6] hover:border-[#C5A059] text-sm transition-all"
            >
              <Clock className="w-4 h-4 text-[#C5A059]" />
              <span data-cms="faqPage.secLabel" data-cms-href="faqPage.secHref">
                {cmsText(s, "faqPage.secLabel", "Browse All Courses")}
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-14 bg-white border-t border-[#E6DFCE]">
        <div className="mx-auto max-w-4xl px-4 sm:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0B362A] mb-3">
            Still Deciding? Start With a Free Trial
          </h2>
          <p className="text-sm sm:text-base text-[#4A5E57] leading-relaxed">
            Compare our{" "}
            <Link href="/courses" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              online Quran courses
            </Link>
            , read about{" "}
            <Link href="/quran-classes-for-sisters" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              classes for sisters with a female teacher
            </Link>{" "}
            or{" "}
            <Link href="/online-hifz-classes" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              online Hifz classes
            </Link>
            , and check the{" "}
            <Link href="/pricing" className="font-bold text-[#0B362A] underline decoration-[#C69E4B] underline-offset-4">
              monthly fees
            </Link>{" "}
            before you book.
          </p>
        </div>
      </section>

      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
