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
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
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

export default async function ContactPage() {
  const dict = await getDictionary();

  return (
    <main className="bg-[#FCFBF8] overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Contact Us", href: "/contact" }]} />

      <PagesHero
        title={dict.contact.hero.title}
        description={dict.contact.hero.description}
        imageSrc="/images/why-us-quran-emerald.webp"
        imageAlt="Al Kahaf Academy Islamic Sanctuary - Contact Us"
        badge={{ text: dict.contact.hero.badge, icon: Phone }}
      />

      <ContactForm dict={dict.contact} />

      <FAQSection dict={dict.faq} />

      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
