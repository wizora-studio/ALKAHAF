import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import FAQSection from "@/components/sections/faq";
import PagesHero from "@/components/sections/pageshero";
import { Phone } from "lucide-react";
import ContactForm from "@/components/sections/contact-form";
import Newsletter from "@/components/sections/newsletter";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("contact", {
    title: "Contact Us, Get in Touch with Al Kahaf Academy (24/7 WhatsApp)",
    description:
      "Contact Al Kahaf Academy for inquiries about online Quran classes, free trial scheduling, fee plans, or course selection. Available 24/7 via WhatsApp (+92 322 2597066).",
    path: "/contact",
    keywords: [
      "Contact Al Kahaf Academy",
      "Al Kahaf Academy WhatsApp",
      "Online Quran academy contact",
    ],
  });
}

export default async function ContactPage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("contact"),
  ]);

  return (
    <main className="bg-[#FCFBF8] overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Contact Us", href: "/contact" }]} />

      <PagesHero
        title={cmsPage?.h1 || dict.contact.hero.title}
        description={cmsPage?.subtitle || dict.contact.hero.description}
        imageSrc={cmsPage?.hero_image_url || "/images/why-us-quran-emerald.webp"}
        imageAlt={cmsPage?.hero_image_alt || "Al Kahaf Academy Islamic Sanctuary - Contact Us"}
        badge={{ text: cmsPage?.hero_badge || dict.contact.hero.badge, icon: Phone }}
      />

      <ContactForm dict={dict.contact} cmsSections={cmsPage?.sections} />

      <FAQSection dict={dict.faq} cmsSections={cmsPage?.sections} />

      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
