import React from "react";
import type { Metadata } from "next";
import Link from "@/components/ui/intent-link";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PagesHero from "@/components/sections/pageshero";
import AdmissionsForm from "@/components/sections/admissions-form";
import Newsletter from "@/components/sections/newsletter";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs, ENTITY_STATEMENT, FAQPageJsonLd } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsText } from "@/lib/cms-sections";
import { Sparkles, Check, Calendar, ShieldCheck, Users, ArrowRight } from "lucide-react";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("free-trial", {
    title: "Free 3-Day Online Quran Trial Class",
    description:
      "Book three free live 1-on-1 online Quran classes. Meet your teacher, check your level and Tajweed, and get a study plan before you pay anything at all.",
    path: "/free-trial",
    keywords: [
      "Free online Quran trial",
      "3 day free Quran classes",
      "Free Tajweed assessment class",
      "Online Quran tutor free trial",
      "Al Kahaf Academy free trial",
    ],
  });
}

const TRIAL_FAQS = [
  {
    question: "Is a credit card required for the 3-day free trial?",
    answer:
      "No. You do not need to enter any payment or credit card details to book and complete your 3-day free trial at Al Kahaf Academy.",
  },
  {
    question: "What happens during the 3 free trial sessions?",
    answer:
      "Day 1 covers a friendly reading and Makharij assessment with your assigned tutor. Day 2 introduces a live interactive lesson in your chosen track (Noorani Qaida, Tajweed, Hifz, or Islamic Studies). Day 3 reviews progress and provides parents or adult students with a recommended weekly learning plan.",
  },
  {
    question: "Can I request a female Quran tutor for my free trial?",
    answer:
      "Yes. Simply mention your preference on the registration form or via WhatsApp, and we will schedule your trial sessions with a certified female Qariah or Hafiza.",
  },
];

export default async function FreeTrialPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("free-trial"),
  ]);
  const s = cmsPage?.sections;
  const resolvedFaqs = TRIAL_FAQS.map((f, idx) => ({
    question: cmsText(s, `trial.faq${idx}.q`, f.question),
    answer: cmsText(s, `trial.faq${idx}.a`, f.answer),
  }));

  return (
    <main className="bg-[#FCFBF8] text-[#2D1C13] overflow-hidden min-h-screen">
      <FAQPageJsonLd faqs={resolvedFaqs} />
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "3-Day Free Trial", href: "/free-trial" }]} />

      <PagesHero
        title={cmsPage?.h1 || "Start Your 3-Day Free Online Quran Trial"}
        description={
          cmsPage?.subtitle ||
          "Experience three live 1-on-1 sessions with a certified male or female Quran tutor, including a personalized Tajweed and level evaluation, before choosing any monthly plan."
        }
        imageSrc={cmsPage?.hero_image_url || "/images/online-quran-students.png"}
        imageAlt={cmsPage?.hero_image_alt || "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor"}
        badge={{
          text: cmsPage?.hero_badge || "No Credit Card Required • 1-on-1 Live Classes",
          icon: Sparkles,
        }}
        primaryAction={{
          text: cmsPage?.primary_cta_label || "Book Free Trial Below",
          href: cmsPage?.primary_cta_href || "#trial-registration",
        }}
        secondaryAction={{
          text: cmsPage?.secondary_cta_label || "Compare Monthly Plans",
          href: cmsPage?.secondary_cta_href || "/pricing",
        }}
      />

      {/* What Happens in the 3-Day Trial */}
      <section className="py-16 md:py-20 bg-white border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span
              data-cms="trial.worksEyebrow"
              className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]"
            >
              {cmsText(s, "trial.worksEyebrow", "How Your Free Trial Works")}
            </span>
            <h2
              data-cms="trial.worksTitle"
              className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]"
            >
              {cmsText(
                s,
                "trial.worksTitle",
                "Three Live 30-Minute Sessions With Zero Obligation",
              )}
            </h2>
            <p data-cms="trial.worksDesc" className="text-sm sm:text-base text-[#5C4A3E]">
              {cmsText(
                s,
                "trial.worksDesc",
                `${ENTITY_STATEMENT} We want every parent and student to feel completely confident in our teaching style before enrolling.`,
              )}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-[#FAF7F2] rounded-3xl p-7 border border-[#EAE3D6] space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold text-[#9F7A38]">
                <Calendar className="w-3.5 h-3.5" />
                <span data-cms="trial.day0.badge">
                  {cmsText(s, "trial.day0.badge", "Trial Day 1")}
                </span>
              </div>
              <h3
                data-cms="trial.day0.title"
                className="text-xl font-serif font-bold text-[#2D1C13]"
              >
                {cmsText(s, "trial.day0.title", "Friendly Introduction & Level Assessment")}
              </h3>
              <p data-cms="trial.day0.desc" className="text-sm text-[#5C4A3E] leading-relaxed">
                {cmsText(
                  s,
                  "trial.day0.desc",
                  "Meet your assigned male or female tutor on Zoom or Google Meet. We gently assess letter recognition, Makharij, and reading fluency to identify the ideal starting module.",
                )}
              </p>
            </div>

            <div className="bg-[#FAF7F2] rounded-3xl p-7 border border-[#EAE3D6] space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold text-[#9F7A38]">
                <Users className="w-3.5 h-3.5" />
                <span data-cms="trial.day1.badge">
                  {cmsText(s, "trial.day1.badge", "Trial Day 2")}
                </span>
              </div>
              <h3
                data-cms="trial.day1.title"
                className="text-xl font-serif font-bold text-[#2D1C13]"
              >
                {cmsText(s, "trial.day1.title", "Interactive Screen-Shared Lesson")}
              </h3>
              <p data-cms="trial.day1.desc" className="text-sm text-[#5C4A3E] leading-relaxed">
                {cmsText(
                  s,
                  "trial.day1.desc",
                  "Experience a full 1-on-1 lesson in your chosen course, whether Noorani Qaida, Quran with Tajweed, or Hifz Memorization, plus daily Duas and Tarbiyah.",
                )}
              </p>
            </div>

            <div className="bg-[#FAF7F2] rounded-3xl p-7 border border-[#EAE3D6] space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#C5A059]/30 text-xs font-bold text-[#9F7A38]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span data-cms="trial.day2.badge">
                  {cmsText(s, "trial.day2.badge", "Trial Day 3")}
                </span>
              </div>
              <h3
                data-cms="trial.day2.title"
                className="text-xl font-serif font-bold text-[#2D1C13]"
              >
                {cmsText(s, "trial.day2.title", "Personalized Study Plan & Schedule Selection")}
              </h3>
              <p data-cms="trial.day2.desc" className="text-sm text-[#5C4A3E] leading-relaxed">
                {cmsText(
                  s,
                  "trial.day2.desc",
                  "Receive feedback on strengths, recommended weekly frequency (2, 3, or 5 days/week), and lock in your preferred local time slots if you decide to continue.",
                )}
              </p>
            </div>
          </div>

          <div className="bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              "No credit card or upfront payment",
              "Choice of male or female certified tutor",
              "Available in USA, UK, Canada, Europe & AU time zones",
              "Free tutor switch anytime during trial",
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#2D1C13]">
                <Check className="w-4 h-4 text-[#C5A059] shrink-0 stroke-[3]" />
                <span data-cms={`trial.pill${idx}`}>{cmsText(s, `trial.pill${idx}`, item)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who is the trial for?, audience entry points */}
      <section className="py-16 md:py-20 bg-[#FAF7F2] border-b border-[#EAE3D6]">
        <div className="max-w-7xl mx-auto px-5 sm:px-10 space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span
              data-cms="trial.audienceEyebrow"
              className="text-xs font-bold uppercase tracking-wider text-[#9F7A38]"
            >
              {cmsText(s, "trial.audienceEyebrow", "Who Is the Trial For?")}
            </span>
            <h2
              data-cms="trial.audienceTitle"
              className="text-3xl sm:text-4xl font-serif font-bold text-[#2D1C13]"
            >
              {cmsText(s, "trial.audienceTitle", "A Free Trial Made for Every Learner")}
            </h2>
            <p data-cms="trial.audienceDesc" className="text-sm sm:text-base text-[#5C4A3E]">
              {cmsText(
                s,
                "trial.audienceDesc",
                "The 3-day free trial works the same for everyone, one dedicated teacher, a level assessment, and a plan built around you. Choose the page made for your learner first:",
              )}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                href: "/quran-classes-for-kids",
                title: "For Kids (Ages 5–15)",
                desc: "Patient teachers, 30-minute lessons after school, female teachers for girls, and monthly progress reports for parents.",
                cta: "Kids classes",
              },
              {
                href: "/quran-classes-for-sisters",
                title: "For Sisters & Girls",
                desc: "Certified female teachers (Qariah & Hafiza), private 1-on-1 classes, and flexible timings in your time zone.",
                cta: "Sisters classes",
              },
              {
                href: "/quran-classes-for-adults",
                title: "For Adults",
                desc: "Start from the Arabic alphabet even if you never learned to read, new Muslims welcome, with evening and weekend slots.",
                cta: "Adult classes",
              },
            ].map((aud, idx) => (
              <Link
                key={aud.href}
                href={cmsHref(s, `trial.aud${idx}.href`, aud.href)}
                className="p-7 rounded-3xl bg-white border border-[#EAE3D6] hover:border-[#C5A059] transition-all group space-y-3"
              >
                <h3
                  data-cms={`trial.aud${idx}.title`}
                  className="text-xl font-serif font-bold text-[#2D1C13] group-hover:text-[#9F7A38] transition-colors"
                >
                  {cmsText(s, `trial.aud${idx}.title`, aud.title)}
                </h3>
                <p
                  data-cms={`trial.aud${idx}.desc`}
                  className="text-sm text-[#5C4A3E] leading-relaxed"
                >
                  {cmsText(s, `trial.aud${idx}.desc`, aud.desc)}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#9F7A38]">
                  <span data-cms={`trial.aud${idx}.cta`} data-cms-href={`trial.aud${idx}.href`}>
                    {cmsText(s, `trial.aud${idx}.cta`, aud.cta)}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <div id="trial-registration" className="scroll-mt-24">
        <AdmissionsForm dict={dict.admissions.form} lang="en" cmsSections={s} />
      </div>

      {/* Trial FAQs */}
      <section className="py-16 bg-white border-t border-[#EAE3D6]">
        <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-6">
          <h2
            data-cms="trial.faqHeading"
            className="text-3xl font-serif font-bold text-[#2D1C13] text-center"
          >
            {cmsText(s, "trial.faqHeading", "Free Trial Questions")}
          </h2>
          <div className="space-y-4">
            {resolvedFaqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-[#FAF7F2] rounded-2xl p-6 border border-[#EAE3D6] space-y-2"
              >
                <h3
                  data-cms={`trial.faq${idx}.q`}
                  className="text-lg font-serif font-bold text-[#2D1C13]"
                >
                  {faq.question}
                </h3>
                <p
                  data-cms={`trial.faq${idx}.a`}
                  className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed"
                >
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
