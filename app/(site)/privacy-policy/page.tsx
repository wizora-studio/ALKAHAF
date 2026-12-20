import React from "react";
import { Metadata } from "next";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsHref, cmsText } from "@/lib/cms-sections";

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("privacy-policy", {
    title: "Privacy Policy",
    description:
      "How Al Kahaf Academy collects, uses and protects your personal information when you use our online Quran classes and website. Read our privacy policy here.",
    path: "/privacy-policy",
  });
}

export default async function PrivacyPolicy() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("privacy-policy"),
  ]);
  const s = cmsPage?.sections;

  return (
    <main className="bg-white dark:bg-gray-950 overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Privacy Policy", href: "/privacy-policy" }]} />

      <section className="pt-32 pb-16 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-5 sm:px-10">
          <h1
            data-cms="h1"
            className="text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white mb-6"
          >
            {cmsPage?.h1 || "Privacy Policy for Online Quran Students"}
          </h1>
          <p
            data-cms="privacy.updated"
            className="text-xl text-gray-600 dark:text-gray-400"
          >
            {cmsText(s, "privacy.updated", "Last updated: December 2026")}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-12 text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
          <div className="space-y-4">
            <h2
              data-cms="privacy.sec1.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "privacy.sec1.title", "1. Introduction")}
            </h2>
            <p data-cms="privacy.sec1.body">
              {cmsText(
                s,
                "privacy.sec1.body",
                "Welcome to Al Kahaf Academy (“us”, “we”, or “our”). We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you as to how we look after your personal data when you visit our website (regardless of where you visit it from) and tell you about your privacy rights and how the law protects you.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="privacy.sec2.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "privacy.sec2.title", "2. Information We Collect")}
            </h2>
            <p data-cms="privacy.sec2.intro">
              {cmsText(
                s,
                "privacy.sec2.intro",
                "We may collect, use, store and transfer different kinds of personal data about you which we have grouped together follows:",
              )}
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li data-cms="privacy.sec2.li0">
                {cmsText(
                  s,
                  "privacy.sec2.li0",
                  "Identity Data: Includes first name, last name, username or similar identifier, marital status, title, date of birth and gender.",
                )}
              </li>
              <li data-cms="privacy.sec2.li1">
                {cmsText(
                  s,
                  "privacy.sec2.li1",
                  "Contact Data: Includes billing address, delivery address, email address and telephone numbers.",
                )}
              </li>
              <li data-cms="privacy.sec2.li2">
                {cmsText(
                  s,
                  "privacy.sec2.li2",
                  "Technical Data: Includes internet protocol (IP) address, your login data, browser type and version, time zone setting and location, browser plug-in types and versions, operating system and platform and other technology on the devices you use to access this website.",
                )}
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="privacy.sec3.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "privacy.sec3.title", "3. How We Use Your Data")}
            </h2>
            <p data-cms="privacy.sec3.intro">
              {cmsText(
                s,
                "privacy.sec3.intro",
                "We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:",
              )}
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li data-cms="privacy.sec3.li0">
                {cmsText(s, "privacy.sec3.li0", "To register you as a new student/customer.")}
              </li>
              <li data-cms="privacy.sec3.li1">
                {cmsText(
                  s,
                  "privacy.sec3.li1",
                  "To process and deliver your orders (including managing payments).",
                )}
              </li>
              <li data-cms="privacy.sec3.li2">
                {cmsText(
                  s,
                  "privacy.sec3.li2",
                  "To serve you relevant educational content and updates.",
                )}
              </li>
              <li data-cms="privacy.sec3.li3">
                {cmsText(
                  s,
                  "privacy.sec3.li3",
                  "To improve our website, services, marketing and customer relationships.",
                )}
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="privacy.sec4.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "privacy.sec4.title", "4. Data Security")}
            </h2>
            <p data-cms="privacy.sec4.body">
              {cmsText(
                s,
                "privacy.sec4.body",
                "We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorized way, altered or disclosed. In addition, we limit access to your personal data to those employees, agents, contractors and other third parties who have a business need to know.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="privacy.sec5.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "privacy.sec5.title", "5. Contact Us")}
            </h2>
            <p>
              <span data-cms="privacy.sec5.intro">
                {cmsText(
                  s,
                  "privacy.sec5.intro",
                  "If you have any questions about this privacy policy or our privacy practices, please contact us via WhatsApp at:",
                )}
              </span>{" "}
              <a
                href={cmsHref(s, "privacy.sec5.waHref", "https://wa.me/923222597066")}
                target="_blank"
                rel="noopener noreferrer"
                data-cms="privacy.sec5.waLabel"
                data-cms-href="privacy.sec5.waHref"
                className="text-primary hover:underline font-semibold"
              >
                {cmsText(s, "privacy.sec5.waLabel", "+92 322 2597066")}
              </a>
            </p>
          </div>
        </div>
      </section>

      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
