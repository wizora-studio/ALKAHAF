"use client";

import React, { useEffect } from "react";
import { Users, BookOpen, Award, Globe } from "lucide-react";
import { m, useInView, useSpring, useTransform } from "framer-motion";
import { cmsText } from "@/lib/cms-sections";

// --- Reusable Stat Item Component ---
interface StatItemProps {
  icon: React.ReactNode;
  value: number;
  label: string;
  cmsKey?: string;
  delay: number;
  suffix?: string;
}

const StatItem: React.FC<StatItemProps> = ({
  icon,
  value,
  label,
  cmsKey,
  delay,
  suffix = "",
}) => {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  const spring = useSpring(value, {
    mass: 1,
    stiffness: 100,
    damping: 30,
  });

  const displayValue = useTransform(spring, (current) =>
    Math.floor(current).toLocaleString(),
  );

  useEffect(() => {
    if (isInView) {
      spring.set(value);
    }
  }, [isInView, value, spring]);

  return (
    <m.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.55, delay }}
      className="group relative flex flex-col items-center justify-center text-center px-6 py-8 sm:py-10 transition-colors duration-300"
    >
      <div className="w-13 h-13 rounded-2xl bg-[#C69E4B]/14 border border-[#C69E4B]/45 flex items-center justify-center text-[#E7C675] mb-4 shadow-[0_6px_18px_rgba(0,0,0,0.18)] group-hover:bg-gradient-to-br group-hover:from-[#E7C675] group-hover:to-[#C69E4B] group-hover:text-[#07241B] group-hover:scale-105 transition-all duration-300">
        {icon}
      </div>

      <div className="text-4xl sm:text-[42px] font-serif font-bold text-white tracking-tight leading-none flex items-baseline justify-center">
        <m.span>{displayValue}</m.span>
        {suffix && (
          <span className="text-[#E7C675] ml-0.5 text-3xl sm:text-[34px]">
            {suffix}
          </span>
        )}
      </div>

      <span className="w-8 h-[2px] bg-gradient-to-r from-transparent via-[#C69E4B]/70 to-transparent rounded-full my-3" />

      <p
        data-cms={cmsKey}
        className="text-[#E6EFEA] font-sans text-xs sm:text-sm font-semibold tracking-wide"
      >
        {label}
      </p>
    </m.div>
  );
};

// --- Main Section ---
export const StatCounter: React.FC<{
  dict: any;
  cmsSections?: Record<string, string> | null;
  counts?: {
    students: number;
    teachers?: number;
    classes?: number;
    experience?: number;
  };
}> = ({ dict, cmsSections, counts }) => {
  const hasStudents = Boolean(counts && counts.students > 0);
  const impactEyebrow = cmsText(
    cmsSections,
    "stats.eyebrow",
    "Al Kahaf By The Numbers",
  );
  const rawImpact = cmsText(
    cmsSections,
    "stats.impact",
    (dict?.impact || "Our Impact").trim(),
  );
  const isDefaultImpact = rawImpact.trim() === (dict?.impact || "Our Impact").trim();
  const impactWords = rawImpact.split(/\s+/);
  const leadWord = impactWords.length > 1 ? impactWords[0] : "Our";
  const accentWords =
    impactWords.length > 1 ? impactWords.slice(1).join(" ") : rawImpact;

  return (
    <section className="py-16 sm:py-22 bg-[#F9F6EE] relative overflow-hidden border-y border-[#E6DFCE]">
      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-72 h-72 bg-[#0B362A]/[0.06] rounded-full blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-72 h-72 bg-[#C69E4B]/[0.12] rounded-full blur-3xl pointer-events-none"
      />

      <div className="relative z-10 mx-auto max-w-[1140px] px-5 sm:px-8 lg:px-10">
        {/* Editorial Heading */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10 sm:mb-12"
        >
          <span className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-white text-[#0B362A] text-[11px] font-bold border border-[#C69E4B]/45 tracking-[0.16em] uppercase shadow-2xs mb-3.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C69E4B]" />
            <span data-cms="stats.eyebrow">{impactEyebrow}</span>
          </span>

          <h2
            data-cms="stats.impact"
            className="text-3xl sm:text-4xl font-serif font-bold text-[#0B362A] tracking-tight"
          >
            {isDefaultImpact ? (
              <>
                {leadWord}{" "}
                <span className="text-[#C69E4B] italic">{accentWords}</span>
              </>
            ) : (
              rawImpact
            )}
          </h2>

          <div className="flex items-center justify-center gap-2.5 mt-3.5">
            <span className="w-9 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
            <span className="w-9 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
          </div>
        </m.div>

        {/* Sculpted Emerald & Gold Pavilion */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] border border-[#C69E4B]/65 shadow-[0_22px_54px_rgba(11,54,42,0.22)]">
          {/* Inner Hairline Gold Frame */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[7px] rounded-[21px] border border-[#C69E4B]/22"
          />
          {/* Subtle Top Champagne Highlight & Corner Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-12 h-[2px] bg-gradient-to-r from-transparent via-[#E7C675]/75 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-1/4 w-64 h-64 rounded-full bg-[#C69E4B]/12 blur-3xl"
          />

          <div
            className={`relative z-10 grid divide-[#C69E4B]/20 ${
              hasStudents
                ? "grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x"
                : "grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x"
            }`}
          >
            <StatItem
              icon={<Users className="h-6 w-6" strokeWidth={1.8} />}
              value={counts?.teachers || 15}
              label={cmsText(
                cmsSections,
                "stats.teachersLabel",
                dict?.qualifiedTeachers || "Qualified Teachers",
              )}
              cmsKey="stats.teachersLabel"
              delay={0.08}
              suffix="+"
            />
            {/* Students tile is only shown when a real enrollment count is
                available. When the count query fails (0), the tile is hidden
                rather than showing a made-up floor number. */}
            {hasStudents && (
              <StatItem
                icon={<BookOpen className="h-6 w-6" strokeWidth={1.8} />}
                value={counts!.students}
                label={cmsText(
                  cmsSections,
                  "stats.studentsLabel",
                  dict?.studentsEnrolled || "Students Enrolled",
                )}
                cmsKey="stats.studentsLabel"
                delay={0.14}
                suffix="+"
              />
            )}
            <StatItem
              icon={<Award className="h-6 w-6" strokeWidth={1.8} />}
              value={counts?.experience || 10}
              label={cmsText(
                cmsSections,
                "stats.experienceLabel",
                dict?.yearsExperience || "Years Experience",
              )}
              cmsKey="stats.experienceLabel"
              delay={0.16}
              suffix="+"
            />
            <StatItem
              icon={<Globe className="h-6 w-6" strokeWidth={1.8} />}
              value={counts?.classes || 120}
              label={cmsText(
                cmsSections,
                "stats.classesLabel",
                dict?.onlineClasses || "Online Classes",
              )}
              cmsKey="stats.classesLabel"
              delay={0.24}
              suffix="/wk"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatCounter;
