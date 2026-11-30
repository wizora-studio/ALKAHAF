import React from "react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HomeContent from "@/components/sections/HomeContent";
import { getDictionary } from "@/lib/dictionary";
import { FAQPageJsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo-metadata";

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

export const revalidate = 3600;

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Al Kahaf Academy | Online Quran Classes for Kids & Adults",
    description:
      "Al Kahaf Academy offers live 1-on-1 online Quran classes with Tajweed, Hifz and Noorani Qaida. Certified male and female teachers, flexible 24/7 timings. Start a free 3-day trial.",
    path: "/",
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
  }),
  // Absolute title: the layout title template ("%s | Al Kahaf Academy")
  // would otherwise append the brand a second time. This renders exactly
  // the title above, with no duplication.
  title: {
    absolute: "Al Kahaf Academy | Online Quran Classes for Kids & Adults",
  },
};

export default async function Page() {
  const dict = await getDictionary();
  let totalStudents = 0;
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
    if (supabaseUrl && supabaseKey) {
      const supabase = createSupabaseClient(supabaseUrl, supabaseKey);
      const [{ count: online }, { count: physical }] = await Promise.all([
        supabase.from("online_enrollments").select("*", { count: "exact", head: true }),
        supabase.from("physical_enrollments").select("*", { count: "exact", head: true }),
      ]);
      totalStudents = (online || 0) + (physical || 0);
    }
  } catch {
    totalStudents = 0;
  }

  const faqItems = (dict.faq?.questions || []).map((item: { q: string; a: string }) => ({
    question: item.q,
    answer: item.a,
  }));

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
      <HomeContent dict={heroDict} lang="en" totalStudents={totalStudents} />
      <ProgramsOverview dict={dict.programs} lang="en" />
      <WhyUs dict={dict.whyUs} />
      <ThreeStepsAway lang="en" dict={{ threeSteps: dict.threeSteps }} />
      <PricingPlans dict={dict.pricing} />
      <CtaBanner dict={dict.cta} />
      <FAQSection dict={dict.faq} />
      <ContactForm dict={dict.contact} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
