import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import FAQSection from "@/components/sections/faq";
import { Clock, Calendar, Globe, Sparkles } from "lucide-react";
import Newsletter from "@/components/sections/newsletter";
import ContactForm from "@/components/sections/contact-form";
import { getDictionary } from "@/lib/dictionary";
import { Breadcrumbs } from "@/components/seo/JsonLd";
import { buildCmsMergedMetadata, getPublicCmsPage } from "@/lib/cms-public";
import { cmsText } from "@/lib/cms-sections";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildCmsMergedMetadata("schedule", {
    title: "Class Schedule, Flexible 24/7 Online Quran Class Timings",
    description:
      "View Al Kahaf Academy's 24/7 global online class schedule. Flexible morning, afternoon, evening, and weekend slots across UK, USA, Canada, Australia & Europe time zones.",
    path: "/schedule",
    keywords: [
      "Online Quran class schedule",
      "Flexible Quran class timings",
      "Weekend Quran classes online",
      "Al Kahaf Academy schedule",
    ],
  });
}

export default async function SchedulePage() {
  const [dict, cmsPage] = await Promise.all([
    getDictionary(),
    getPublicCmsPage("schedule"),
  ]);
  const s = cmsPage?.sections;

  return (
    <main className="bg-[#FCFBF8] min-h-screen">
      <Navbar dict={{ navigation: dict.navigation }} />
      <Breadcrumbs items={[{ name: "Class Schedule", href: "/schedule" }]} />

      <section className="py-16 md:py-20 bg-gradient-to-br from-[#FCFBF8] via-[#FAF7F2] to-[#F5F0E6] border-b border-[#EAE3D6]">
        <div className="mx-auto lg:max-w-7xl px-5 sm:px-10 md:px-12 lg:px-5 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-[#9F7A38] text-sm font-bold mb-4">
            <Globe className="w-4 h-4" />
            <span data-cms="hero_badge">{cmsPage?.hero_badge || "24/7 Global Online Class Schedule"}</span>
          </div>
          <h1
            data-cms="h1"
            className="text-4xl md:text-5xl font-serif font-bold text-[#2D1C13] mb-6"
          >
            {cmsPage?.h1 || dict.schedulePage.title}
          </h1>
          <p
            data-cms="subtitle"
            className="text-xl text-[#5C4A3E] max-w-3xl mx-auto font-sans font-medium"
          >
            {cmsPage?.subtitle || dict.schedulePage.description}
          </p>
        </div>
      </section>

      <section className="py-20 bg-[#FAF7F2]">
        <div className="mx-auto max-w-3xl px-5">
          <div className="bg-white rounded-3xl shadow-[0_4px_25px_rgba(45,28,19,0.06)] overflow-hidden border border-[#EAE3D6]">
            <div className="bg-[#C5A059] p-6 text-white text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-white" />
              <h2 data-cms="schedule.weeklyTitle" className="text-2xl font-bold font-serif">
                {cmsText(s, "schedule.weeklyTitle", dict.schedulePage.weeklySchedule)}
              </h2>
              <p data-cms="schedule.weeklySub" className="text-white/90 text-sm font-medium">
                {cmsText(
                  s,
                  "schedule.weeklySub",
                  "Live Classes across UK (GMT/BST), USA & Canada (EST/PST), Australia (AEST), Europe (CET), and Saudi Arabia (AST)",
                )}
              </p>
            </div>
            <div className="divide-y divide-[#EAE3D6]">
              <ScheduleRow
                day={dict.schedulePage.days.monday}
                time={cmsText(s, "schedule.monTime", "Morning, Afternoon & Evening Slots")}
                cmsKey="schedule.monTime"
              />
              <ScheduleRow
                day={dict.schedulePage.days.tuesday}
                time={cmsText(s, "schedule.tueTime", "Morning, Afternoon & Evening Slots")}
                cmsKey="schedule.tueTime"
              />
              <ScheduleRow
                day={dict.schedulePage.days.wednesday}
                time={cmsText(s, "schedule.wedTime", "Morning, Afternoon & Evening Slots")}
                cmsKey="schedule.wedTime"
              />
              <ScheduleRow
                day={dict.schedulePage.days.thursday}
                time={cmsText(s, "schedule.thuTime", "Morning, Afternoon & Evening Slots")}
                cmsKey="schedule.thuTime"
              />
              <ScheduleRow
                day={dict.schedulePage.days.friday}
                time={cmsText(s, "schedule.friTime", "Flexible Custom Slots Available")}
                cmsKey="schedule.friTime"
                highlight
              />
              <ScheduleRow
                day={dict.schedulePage.days.saturday}
                time={cmsText(s, "schedule.satTime", "Weekend Batches & Online Classes")}
                cmsKey="schedule.satTime"
                highlight
              />
              <ScheduleRow
                day={dict.schedulePage.days.sunday}
                time={cmsText(s, "schedule.sunTime", "Weekend Batches & Online Classes")}
                cmsKey="schedule.sunTime"
                highlight
              />
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-[#5C4A3E]">
              Families in Saudi Arabia can view Saudi AST timings and SAR
              plans on our{" "}
              <Link
                href="/online-quran-classes-saudi-arabia"
                className="font-bold text-[#9F7A38] hover:text-[#2D1C13] hover:underline"
              >
                Saudi Arabia classes page
              </Link>
              .
            </p>
          </div>

          <div className="mt-12 text-center text-[#5C4A3E] font-medium">
            <p data-cms="schedule.note">
              {cmsText(
                s,
                "schedule.note",
                dict.schedulePage.note ||
                  "Note: Online classes can be scheduled at any custom time that suits your family.",
              )}
            </p>
          </div>
        </div>
      </section>

      <FAQSection dict={dict.faq} cmsSections={s} />
      <ContactForm dict={dict.contact} cmsSections={s} />
      <Newsletter lang="en" />
      <Footer dict={{ footer: dict.footer, navigation: dict.navigation }} />
    </main>
  );
}

function ScheduleRow({ day, time, cmsKey, highlight = false }: any) {
  return (
    <div
      className={`flex justify-between items-center p-6 ${
        highlight
          ? "bg-[#FAF7F2]"
          : "hover:bg-[#FAF7F2]"
      } transition-colors`}
    >
      <div className="flex items-center gap-4">
        <Calendar
          className={`w-5 h-5 ${
            highlight ? "text-[#C5A059]" : "text-gray-400"
          }`}
        />
        <span
          className={`font-medium ${
            highlight
              ? "text-[#2D1C13] font-bold"
              : "text-[#5C4A3E]"
          }`}
        >
          {day}
        </span>
      </div>
      <span
        data-cms={cmsKey}
        className={`font-bold ${
          highlight
            ? "text-[#C5A059]"
            : "text-[#2D1C13]"
        }`}
      >
        {time}
      </span>
    </div>
  );
}
