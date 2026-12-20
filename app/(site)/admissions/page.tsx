import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import { getDictionary } from "@/lib/dictionary";
import Footer from "@/components/layout/footer";
import AdmissionsForm from "@/components/sections/admissions-form";
import Newsletter from "@/components/sections/newsletter";
import FAQSection from "@/components/sections/faq";
import PagesHero from "@/components/sections/pageshero";
import { CheckCircle, FileText, CreditCard, GraduationCap } from "lucide-react";
import PricingPlans from "@/components/sections/PricingPlans";
import ContactForm from "@/components/sections/contact-form";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsText } from "@/lib/cms-sections";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("admissions", {
    title: "Admissions for Online Quran Classes",
    description:
      "Apply for online Quran classes in four simple steps. Start with a free 3-day trial, then choose class times that suit your family, anywhere in the world.",
    path: "/admissions",
    keywords: [
      "Online Quran admissions",
      "Enroll online Quran classes",
      "Free Quran trial class",
      "Al Kahaf Academy admissions",
    ],
  });
}

export default async function AdmissionsPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("admissions"),
  ]);
  const s = cmsPage?.sections;

  const processSteps = [
    {
      icon: FileText,
      title: cmsText(s, "admissions.step0.title", dict.admissions.howToEnroll.steps[0].title),
      desc: cmsText(s, "admissions.step0.desc", dict.admissions.howToEnroll.steps[0].desc),
    },
    {
      icon: CheckCircle,
      title: cmsText(s, "admissions.step1.title", dict.admissions.howToEnroll.steps[1].title),
      desc: cmsText(s, "admissions.step1.desc", dict.admissions.howToEnroll.steps[1].desc),
    },
    {
      icon: CreditCard,
      title: cmsText(s, "admissions.step2.title", dict.admissions.howToEnroll.steps[2].title),
      desc: cmsText(s, "admissions.step2.desc", dict.admissions.howToEnroll.steps[2].desc),
    },
    {
      icon: GraduationCap,
      title: cmsText(s, "admissions.step3.title", dict.admissions.howToEnroll.steps[3].title),
      desc: cmsText(s, "admissions.step3.desc", dict.admissions.howToEnroll.steps[3].desc),
    },
  ];

  return (
    <main className="bg-[#FCFBF8] min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Admissions", href: "/admissions" }]} />

      {/* Header */}
      <PagesHero
        title={cmsPage?.h1 || dict.admissions.hero.title}
        description={cmsPage?.subtitle || dict.admissions.hero.description}
        imageSrc={cmsPage?.hero_image_url || "/images/boy-quran-admissions.png"}
        imageAlt={cmsPage?.hero_image_alt || "Smiling young Muslim boy holding a blue and gold Holy Quran inside a library"}
        badge={{ text: cmsPage?.hero_badge || dict.admissions.hero.badge, icon: CheckCircle }}
        primaryAction={{
          text: cmsPage?.primary_cta_label || dict.admissions.hero.action,
          href: cmsPage?.primary_cta_href || "#admission-form",
        }}
      />

      {/* Process Steps */}
      <section className="py-20 bg-[#FCFBF8] border-b border-[#E6DFCE]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-[#0B362A] text-[#E7C675] text-[11px] font-bold border border-[#C69E4B]/55 tracking-[0.16em] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E7C675]" />
              <span data-cms="admissions.enrollEyebrow">
                {cmsText(s, "admissions.enrollEyebrow", "How to Enroll")}
              </span>
            </span>
            <h2
              data-cms="admissions.enrollTitle"
              className="text-3xl sm:text-4xl font-bold font-serif text-[#0B362A] tracking-tight"
            >
              {cmsText(s, "admissions.enrollTitle", dict.admissions.howToEnroll.title)}
            </h2>
            <div className="flex items-center justify-center gap-2.5 py-1">
              <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
              <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#FCFBF8]" />
              <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
            </div>
            <p data-cms="admissions.enrollSubtitle" className="text-[#354B43] text-base sm:text-lg">
              {cmsText(s, "admissions.enrollSubtitle", dict.admissions.howToEnroll.subtitle)}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step, idx) => (
              <div
                key={idx}
                className="group relative bg-white p-7 rounded-[24px] shadow-[0_10px_30px_rgba(11,54,42,0.06)] border border-[#E6DFCE] hover:border-[#0B362A]/70 text-center transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-8 h-[3px] rounded-b-full bg-gradient-to-r from-[#0B362A] via-[#C69E4B] to-[#0B362A]"
                />
                <div className="relative mx-auto mb-5 w-14 h-14">
                  <div className="w-14 h-14 rounded-2xl bg-[#0B362A] border border-[#C69E4B]/45 flex items-center justify-center text-[#E7C675] group-hover:bg-gradient-to-br group-hover:from-[#E7C675] group-hover:to-[#C69E4B] group-hover:text-[#07241B] transition-all duration-300 shadow-xs">
                    <step.icon className="w-6 h-6" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#C69E4B] text-[#07241B] text-[11px] font-bold flex items-center justify-center border-2 border-white shadow-xs">
                    0{idx + 1}
                  </span>
                </div>
                <h3
                  data-cms={`admissions.step${idx}.title`}
                  className="font-bold font-serif text-lg text-[#0B362A] mb-2"
                >
                  {step.title}
                </h3>
                <p
                  data-cms={`admissions.step${idx}.desc`}
                  className="text-sm text-[#4A5E57] leading-relaxed"
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fee Structure */}
      <PricingPlans dict={dict.pricing} cmsSections={s} />

      {/* Form Section */}
      <AdmissionsForm dict={dict.admissions.form} lang="en" cmsSections={s} />

      <FAQSection dict={dict.faq} cmsSections={s} />
      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
