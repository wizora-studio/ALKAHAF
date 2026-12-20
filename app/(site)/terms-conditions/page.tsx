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
  return buildCmsMergedMetadata("terms-conditions", {
    title: "Terms & Conditions",
    description:
      "The terms for using Al Kahaf Academy online Quran classes, covering enrolment, monthly tuition fees, attendance, cancellations and student conduct.",
    path: "/terms-conditions",
  });
}

export default async function TermsConditions() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("terms-conditions"),
  ]);
  const s = cmsPage?.sections;

  return (
    <main className="bg-white dark:bg-gray-950 overflow-hidden min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Terms & Conditions", href: "/terms-conditions" }]} />

      <section className="pt-32 pb-16 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-5 sm:px-10">
          <h1
            data-cms="h1"
            className="text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white mb-6"
          >
            {cmsPage?.h1 || "Terms & Conditions for Online Quran Classes"}
          </h1>
          <p
            data-cms="terms.updated"
            className="text-xl text-gray-600 dark:text-gray-400"
          >
            {cmsText(s, "terms.updated", "Last updated: December 2026")}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-10 space-y-12 text-gray-700 dark:text-gray-300 leading-relaxed font-sans">
          <div className="space-y-4">
            <h2
              data-cms="terms.sec1.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec1.title", "1. Acceptance of Terms")}
            </h2>
            <p data-cms="terms.sec1.body">
              {cmsText(
                s,
                "terms.sec1.body",
                "By accessing and using this website, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using this websites particular services, you shall be subject to any posted guidelines or rules applicable to such services.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="terms.sec2.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec2.title", "2. Educational Services")}
            </h2>
            <p data-cms="terms.sec2.body">
              {cmsText(
                s,
                "terms.sec2.body",
                "Al Kahaf Academy provides Qur'anic and Islamic education services online through live interactive sessions. We commit to providing qualified teachers and a structured curriculum. However, student progress depends on individual effort, attendance, and practice.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="terms.sec3.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec3.title", "3. Registration & Fees")}
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li data-cms="terms.sec3.li0">
                {cmsText(
                  s,
                  "terms.sec3.li0",
                  "All students must complete the registration form accurately.",
                )}
              </li>
              <li data-cms="terms.sec3.li1">
                {cmsText(
                  s,
                  "terms.sec3.li1",
                  "Tuition fees must be paid on time (monthly or per session as agreed).",
                )}
              </li>
              <li data-cms="terms.sec3.li2">
                {cmsText(
                  s,
                  "terms.sec3.li2",
                  "We reserve the right to suspend classes for non-payment of fees.",
                )}
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="terms.sec4.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec4.title", "4. Attendance & Conduct")}
            </h2>
            <p data-cms="terms.sec4.body">
              {cmsText(
                s,
                "terms.sec4.body",
                "Students are expected to attend classes regularly and on time. Respectful behavior towards teachers and fellow students is mandatory. Disruptive behavior may result in dismissal from the program.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="terms.sec5.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec5.title", "5. Digital Content & Intellectual Property")}
            </h2>
            <p data-cms="terms.sec5.body">
              {cmsText(
                s,
                "terms.sec5.body",
                "All materials provided during the course (books, PDFs, recordings) are for the personal use of the registered student only and may not be distributed or sold without permission.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="terms.sec6.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec6.title", "6. Limitation of Liability")}
            </h2>
            <p data-cms="terms.sec6.body">
              {cmsText(
                s,
                "terms.sec6.body",
                "Al Kahaf Academy shall not be liable for any indirect, incidental, special, consequential or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses, resulting from (a) your access to or use of or inability to access or use the services; (b) any conduct or content of any third party on the services.",
              )}
            </p>
          </div>

          <div className="space-y-4">
            <h2
              data-cms="terms.sec7.title"
              className="text-2xl font-bold text-gray-900 dark:text-white font-serif"
            >
              {cmsText(s, "terms.sec7.title", "7. Contact Information")}
            </h2>
            <p>
              <span data-cms="terms.sec7.intro">
                {cmsText(
                  s,
                  "terms.sec7.intro",
                  "Any questions about these Terms & Conditions should be addressed to us via WhatsApp at:",
                )}
              </span>{" "}
              <a
                href={cmsHref(s, "terms.sec7.waHref", "https://wa.me/923222597066")}
                target="_blank"
                rel="noopener noreferrer"
                data-cms="terms.sec7.waLabel"
                data-cms-href="terms.sec7.waHref"
                className="text-primary hover:underline font-semibold"
              >
                {cmsText(s, "terms.sec7.waLabel", "+92 322 2597066")}
              </a>
            </p>
          </div>
        </div>
      </section>

      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}
