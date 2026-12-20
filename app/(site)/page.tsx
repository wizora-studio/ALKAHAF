import React from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HomeContent from "@/components/sections/HomeContent";
import { MediaScope } from "@/components/ui/server-image";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { getDictionary } from "@/lib/dictionary";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";

const ProgramsOverview = dynamic(
  () => import("@/components/sections/programs-overview"),
);
const WhyUs = dynamic(() => import("@/components/sections/why-us"));
const ThreeStepsAway = dynamic(
  () => import("@/components/sections/ThreeStepsAway"),
);
const PricingPlans = dynamic(
  () => import("@/components/sections/PricingPlans"),
);
const CtaBanner = dynamic(() => import("@/components/sections/cta-banner"));
const FAQSection = dynamic(() => import("@/components/sections/faq"));
const ContactForm = dynamic(() => import("@/components/sections/contact-form"));
const Newsletter = dynamic(() => import("@/components/sections/newsletter"));

export const revalidate = 21600;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("home", {
    title: "Al Kahaf Academy | Online Quran Classes for Kids & Adults",
    description:
      "Live 1-on-1 online Quran classes for kids and adults: Tajweed, Hifz and Noorani Qaida with male and female teachers. Start your free 3-day trial today.",
    path: "/",
    absoluteTitle: true,
    keywords: [
      "Al Kahaf Academy",
      "alkahafacademy",
      "alkahafacademy.com",
      "online Quran classes",
      "online Quran academy",
      "learn Quran online",
      "online Tajweed classes",
      "online Hifz classes",
      "Noorani Qaida online",
      "female Quran teacher online",
    ],
  });
}

async function getStudentCount() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
    if (supabaseUrl && supabaseKey) {
      const supabase = createSupabaseClient(supabaseUrl, supabaseKey);
      // These optional stats must not hold the entire homepage up during a DB slowdown.
      const signal = AbortSignal.timeout(1500);
      const [online, physical] = await Promise.all([
        supabase.from("online_enrollments").select("*", { count: "exact", head: true }).abortSignal(signal),
        supabase.from("physical_enrollments").select("*", { count: "exact", head: true }).abortSignal(signal),
      ]);
      if (online.error || physical.error) return 0;
      return (online.count || 0) + (physical.count || 0);
    }
  } catch {
    return 0;
  }
  return 0;
}

export default async function Page() {
  const [dict, cmsHome, totalStudents] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("home"),
    getStudentCount(),
  ]);

  const faqItems = (dict.faq?.questions || []).map((item: { q: string; a: string }) => ({
    question: item.q,
    answer: item.a,
  }));

  const s = cmsHome?.sections || {};
  const programsDict = {
    ...dict.programs,
    title: s["programs.title"] || dict.programs.title,
    subtitle: s["programs.subtitle"] || dict.programs.subtitle,
    offerings: s["programs.offerings"] || dict.programs.offerings,
  };
  const whyUsDict = {
    ...dict.whyUs,
    title: s["whyUs.title"] || dict.whyUs.title,
    highlight: s["whyUs.highlight"] || dict.whyUs.highlight,
    description: s["whyUs.description"] || dict.whyUs.description,
  };
  const threeStepsDict = {
    ...dict.threeSteps,
    title: s["threeSteps.title"] || dict.threeSteps.title,
    button: s["threeSteps.ctaLabel"] || dict.threeSteps.button,
  };
  const ctaDict = {
    ...dict.cta,
    title: s["cta.title"] || dict.cta.title,
    description: s["cta.description"] || dict.cta.description,
    enroll: s["cta.enrollLabel"] || dict.cta.enroll,
    contact: s["cta.contactLabel"] || dict.cta.contact,
  };

  const heroDict = {
    hero: dict.hero,
    stats: dict.stats,
  };

  return (
    <main
      id="main-content"
      className="bg-white dark:bg-gray-950 overflow-hidden"
    >
      {faqItems.length > 0 && <FAQPageJsonLd faqs={faqItems} />}
      <Navbar dict={{ navigation: dict.navigation }} />
      <MediaScope sources={[cmsHome?.hero_image_url, s["whyUs.imageUrl"]]}>
        <HomeContent
          dict={heroDict}
          lang="en"
          totalStudents={totalStudents}
          cmsPage={cmsHome}
        />
        <ProgramsOverview dict={programsDict} lang="en" cmsSections={s} />
        <WhyUs dict={whyUsDict} cmsSections={s} />
      </MediaScope>
      <ThreeStepsAway lang="en" dict={{ threeSteps: threeStepsDict }} cmsSections={s} />
      <PricingPlans dict={dict.pricing} cmsSections={s} />
      <CtaBanner dict={ctaDict} cmsSections={s} />
      <FAQSection dict={dict.faq} cmsSections={s} />
      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
