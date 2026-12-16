"use client";

import React from "react";
import dynamic from "next/dynamic";
import HeroSection from "@/components/sections/hero";
import StatCounter from "@/components/sections/counter";
import { useUltraMode } from "@/components/context/ultra-mode-context";

const UltraHero = dynamic(() => import("@/components/ultra/UltraHero"));
const UltraStats = dynamic(() => import("@/components/ultra/UltraStats"));
const UltraFloatingSwitcher = dynamic(
  () => import("@/components/ultra/UltraFloatingSwitcher"),
  { ssr: false },
);

interface HomeContentProps {
  dict: any;
  lang: string;
  totalStudents: number;
  cmsPage?: any;
}

export default function HomeContent({
  dict,
  lang,
  totalStudents,
  cmsPage,
}: HomeContentProps) {
  const { isUltraMode } = useUltraMode();

  return (
    <>
      <UltraFloatingSwitcher />

      {isUltraMode ? (
        <>
          <UltraHero dict={dict?.hero} lang={lang} />
          <UltraStats
            dict={dict?.stats}
            counts={{
              students: totalStudents,
              teachers: 15,
              classes: 120,
              experience: 10,
            }}
          />
        </>
      ) : (
        <>
          <HeroSection dict={dict?.hero} lang={lang} cmsPage={cmsPage} />
          <StatCounter
            dict={dict?.stats}
            cmsSections={cmsPage?.sections}
            counts={{
              students: totalStudents,
              teachers: 15,
              classes: 120,
              experience: 10,
            }}
          />
        </>
      )}
    </>
  );
}
