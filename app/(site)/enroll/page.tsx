import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import { getDictionary } from "@/lib/dictionary";
import Footer from "@/components/layout/footer";
import FAQSection from "@/components/sections/faq";
import PagesHero from "@/components/sections/pageshero";
import AdmissionsForm from "@/components/sections/admissions-form";
import Newsletter from "@/components/sections/newsletter";
import { CheckCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("enroll", {
    title: "Enroll Now, Start Your Online Quran Learning Journey",
    description:
      "Register online at Al Kahaf Academy for personalized 1-on-1 Quran classes. Choose Noorani Qaida, Tajweed, Hifz, Islamic Studies, or Arabic. Start with a 3-day free trial.",
    path: "/enroll",
    keywords: [
      "Enroll online Quran classes",
      "Register Al Kahaf Academy",
      "Book free Quran trial",
    ],
  });
}

export default async function EnrollPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("enroll"),
  ]);

  return (
    <main className="bg-white dark:bg-gray-950 overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Enroll Now", href: "/enroll" }]} />

      <PagesHero
        title={cmsPage?.h1 || "Enroll in Online Quran Classes"}
        description={cmsPage?.subtitle || dict.admissions.hero.description}
        imageSrc={cmsPage?.hero_image_url || "/images/boy-quran-admissions.webp"}
        imageAlt={cmsPage?.hero_image_alt || "Young student holding the Holy Quran"}
        badge={{ text: cmsPage?.hero_badge || dict.admissions.hero.badge, icon: CheckCircle }}
      />

      <AdmissionsForm dict={dict.admissions.form} lang="en" cmsSections={cmsPage?.sections} />

      <FAQSection dict={dict.faq} cmsSections={cmsPage?.sections} />

      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
