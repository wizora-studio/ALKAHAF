import { BLOG_POSTS } from "@/lib/blog-data";
import { COURSES_DATA } from "@/lib/courses-data";
import type { BlogPostRecord, CmsPageRecord, CmsPageSeo, CmsTemplateType } from "@/lib/cms-types";
import { extractMarkdownFeatures, slugify, staticSectionsToMarkdown } from "@/lib/rich-text";
import { evaluateReadability } from "@/lib/readability";
import { evaluateSeoScore } from "@/lib/seo-scoring";
import enDict from "@/dictionaries/en.json";

interface PageSeedDef {
  id: string;
  slug: string;
  route_path: string;
  title: string;
  template_type: CmsTemplateType;
  h1: string;
  subtitle: string;
  hero_badge: string;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label?: string;
  secondary_cta_href?: string;
  hero_image_url: string;
  hero_image_alt: string;
  sections: Record<string, string>;
  seo: CmsPageSeo;
}

const COUNTRY_PAGE_SEEDS: Array<{
  slug: string;
  title: string;
  description: string;
  h1: string;
  heroDesc: string;
  badgeText: string;
  imageSrc: string;
  imageAlt: string;
  focusKeyword: string;
}> = [
  {
    slug: "online-quran-classes-uk",
    title: "Online Quran Classes UK",
    description:
      "Live 1-on-1 online Quran classes for families in the UK, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in GMT/BST. Start a free 3-day trial.",
    h1: "Online Quran Classes in the UK",
    heroDesc:
      "Live 1-on-1 Quran lessons for British Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit UK life.",
    badgeText: "For Families Across the UK",
    imageSrc: "/images/mosques/uk.webp",
    imageAlt: "London Central Mosque — Online Quran Classes UK, Al Kahaf Academy",
    focusKeyword: "online Quran classes UK",
  },
  {
    slug: "online-quran-classes-usa",
    title: "Online Quran Classes USA",
    description:
      "Live 1-on-1 online Quran classes for families in the USA, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across EST, CST, MST & PST. Start a free 3-day trial.",
    h1: "Online Quran Classes in the USA",
    heroDesc:
      "Live 1-on-1 Quran lessons for American Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life in the United States.",
    badgeText: "For Families Across the USA",
    imageSrc: "/images/mosques/usa.webp",
    imageAlt: "Islamic Center of America — Online Quran Classes USA, Al Kahaf Academy",
    focusKeyword: "online Quran classes USA",
  },
  {
    slug: "online-quran-classes-canada",
    title: "Online Quran Classes Canada",
    description:
      "Live 1-on-1 online Quran classes for families in Canada, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across PST, MST, CST, EST & Atlantic time. Start a free 3-day trial.",
    h1: "Online Quran Classes in Canada",
    heroDesc:
      "Live 1-on-1 Quran lessons for Canadian Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life in Canada.",
    badgeText: "For Families Across Canada",
    imageSrc: "/images/mosques/canada.webp",
    imageAlt: "Baitun Nur Mosque Calgary — Online Quran Classes Canada, Al Kahaf Academy",
    focusKeyword: "online Quran classes Canada",
  },
  {
    slug: "online-quran-classes-australia",
    title: "Online Quran Classes Australia",
    description:
      "Live 1-on-1 online Quran classes for families in Australia, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings across AEST, ACST & AWST. Start a free 3-day trial.",
    h1: "Online Quran Classes in Australia",
    heroDesc:
      "Live 1-on-1 Quran lessons for Australian Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life across Australia.",
    badgeText: "For Families Across Australia",
    imageSrc: "/images/mosques/australia.webp",
    imageAlt: "Auburn Gallipoli Mosque Sydney — Online Quran Classes Australia, Al Kahaf Academy",
    focusKeyword: "online Quran classes Australia",
  },
  {
    slug: "online-quran-classes-saudi-arabia",
    title: "Online Quran Classes in Saudi Arabia",
    description:
      "Online Quran classes in Saudi Arabia for kids and adults. Live 1-on-1 Tajweed and Hifz with certified teachers, from 100 SAR/month. Free 3-day trial today.",
    h1: "Online Quran Classes in Saudi Arabia",
    heroDesc:
      "Live 1-on-1 Quran lessons for families across Riyadh, Jeddah, Makkah, Madinah, Dammam & Khobar, Noorani Qaida, Tajweed and Hifz with certified male & female teachers in local Saudi time (AST), starting from 100 SAR/month.",
    badgeText: "For Families Across Saudi Arabia (KSA)",
    imageSrc: "/images/mosques/saudi-arabia.webp",
    imageAlt: "Grand Mosque courtyard in Saudi Arabia, Online Quran Classes Saudi Arabia, Al Kahaf Academy",
    focusKeyword: "online Quran classes Saudi Arabia",
  },
  {
    slug: "online-quran-classes-europe",
    title: "Online Quran Classes Europe",
    description:
      "Live 1-on-1 online Quran classes for families across Europe, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    h1: "Online Quran Classes in Europe",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families across Europe, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit European life.",
    badgeText: "For Families Across Europe",
    imageSrc: "/images/mosques/europe.webp",
    imageAlt: "Grand Mosque of Strasbourg — Online Quran Classes Europe, Al Kahaf Academy",
    focusKeyword: "online Quran classes Europe",
  },
  {
    slug: "online-quran-classes-germany",
    title: "Online Quran Classes Germany",
    description:
      "Live 1-on-1 online Quran classes for families in Germany, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    h1: "Online Quran Classes in Germany",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Germany, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit German family life.",
    badgeText: "For Families Across Germany",
    imageSrc: "/images/mosques/germany.webp",
    imageAlt: "Cologne Central Mosque — Online Quran Classes Germany, Al Kahaf Academy",
    focusKeyword: "online Quran classes Germany",
  },
  {
    slug: "online-quran-classes-france",
    title: "Online Quran Classes France",
    description:
      "Live 1-on-1 online Quran classes for families in France, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    h1: "Online Quran Classes in France",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in France, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit French family life.",
    badgeText: "For Families Across France",
    imageSrc: "/images/mosques/france.webp",
    imageAlt: "Grand Mosque of Paris — Online Quran Classes France, Al Kahaf Academy",
    focusKeyword: "online Quran classes France",
  },
  {
    slug: "online-quran-classes-netherlands",
    title: "Online Quran Classes Netherlands",
    description:
      "Live 1-on-1 online Quran classes for families in the Netherlands, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    h1: "Online Quran Classes in the Netherlands",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in the Netherlands, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Dutch family life.",
    badgeText: "For Families Across the Netherlands",
    imageSrc: "/images/mosques/netherlands.webp",
    imageAlt: "Essalam Mosque Rotterdam — Online Quran Classes Netherlands, Al Kahaf Academy",
    focusKeyword: "online Quran classes Netherlands",
  },
  {
    slug: "online-quran-classes-ireland",
    title: "Online Quran Classes Ireland",
    description:
      "Live 1-on-1 online Quran classes for families in Ireland, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings on Irish time (GMT/IST). Start a free 3-day trial.",
    h1: "Online Quran Classes in Ireland",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Ireland, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Irish family life.",
    badgeText: "For Families Across Ireland",
    imageSrc: "/images/mosques/ireland.webp",
    imageAlt: "Islamic Cultural Centre of Ireland Dublin — Online Quran Classes Ireland, Al Kahaf Academy",
    focusKeyword: "online Quran classes Ireland",
  },
  {
    slug: "online-quran-classes-spain",
    title: "Online Quran Classes Spain",
    description:
      "Live 1-on-1 online Quran classes for families in Spain, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    h1: "Online Quran Classes in Spain",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Spain, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Spanish family life.",
    badgeText: "For Families Across Spain",
    imageSrc: "/images/mosques/spain.webp",
    imageAlt: "Mezquita Mayor de Granada — Online Quran Classes Spain, Al Kahaf Academy",
    focusKeyword: "online Quran classes Spain",
  },
  {
    slug: "online-quran-classes-italy",
    title: "Online Quran Classes Italy",
    description:
      "Live 1-on-1 online Quran classes for families in Italy, Tajweed, Hifz & Noorani Qaida with certified male & female teachers, after-school timings in CET/CEST. Start a free 3-day trial.",
    h1: "Online Quran Classes in Italy",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Italy, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Italian family life.",
    badgeText: "For Families Across Italy",
    imageSrc: "/images/mosques/italy.webp",
    imageAlt: "Mosque of Rome — Online Quran Classes Italy, Al Kahaf Academy",
    focusKeyword: "online Quran classes Italy",
  },
];

function hydratePageRecord(def: PageSeedDef, now: string): CmsPageRecord {
  const plainCorpus = [
    def.h1,
    def.subtitle,
    def.hero_badge,
    ...Object.values(def.sections),
  ]
    .filter(Boolean)
    .join("\n\n");

  const seoRes = evaluateSeoScore({
    entityType: "page",
    slug: def.slug === "home" ? "" : def.slug,
    h1: def.h1,
    seoTitle: def.seo.seoTitle,
    metaDescription: def.seo.metaDescription,
    focusKeyword: def.seo.focusKeyword,
    secondaryKeywords: def.seo.secondaryKeywords,
    plainContentOverride: plainCorpus,
    subheadingsOverride: [def.sections["programs.title"] || def.sections["section.heading"] || "Curriculum & Programs"],
    internalLinksCountOverride: 3,
    externalLinksCountOverride: 1,
    images: def.hero_image_url
      ? [{ src: def.hero_image_url, alt: def.hero_image_alt }]
      : [],
    renderedH1CountOverride: def.h1 ? 1 : 0,
  });

  const readability = evaluateReadability({
    contentMarkdown: plainCorpus,
    focusKeyword: def.seo.focusKeyword,
  });

  return {
    id: def.id,
    slug: def.slug,
    route_path: def.route_path,
    title: def.title,
    template_type: def.template_type,
    is_published: true,
    h1: def.h1,
    subtitle: def.subtitle,
    hero_badge: def.hero_badge,
    primary_cta_label: def.primary_cta_label,
    primary_cta_href: def.primary_cta_href,
    secondary_cta_label: def.secondary_cta_label || "",
    secondary_cta_href: def.secondary_cta_href || "",
    hero_image_url: def.hero_image_url,
    hero_image_alt: def.hero_image_alt,
    sections: def.sections,
    seo: def.seo,
    seo_score: seoRes.score,
    readability_score: readability.score,
    revision: 1,
    updated_by: "system-seed",
    created_at: now,
    updated_at: now,
  };
}

export function buildInitialCmsPagesSeed(): CmsPageRecord[] {
  const now = new Date().toISOString();
  const defs: PageSeedDef[] = [
    {
      id: "page_home",
      slug: "home",
      route_path: "/",
      title: "Homepage (Al Kahaf Academy)",
      template_type: "home",
      h1: "Online Quran Classes for Kids & Adults",
      subtitle:
        "Live 1-on-1 Noorani Qaida, Tajweed, and Hifz with certified male and female teachers for families across the USA, UK, Canada, and Australia.",
      hero_badge: "Al Kahaf Academy, Online Quran Academy",
      primary_cta_label: "Start Free 3-Day Trial →",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Explore Courses",
      secondary_cta_href: "/courses",
      hero_image_url: "/images/hero-quran-sanctuary-v2.webp",
      hero_image_alt:
        "Open Holy Quran on wooden rehal beside a laptop displaying an Arabic Tajweed lesson under a glowing brass lantern",
      sections: {
        "hero.trustBadge": "Rated 4.9/5 by Families",
        "programs.title": enDict.programs.title,
        "programs.subtitle": enDict.programs.subtitle,
        "programs.offerings": enDict.programs.offerings,
        "whyUs.title": enDict.whyUs.title,
        "whyUs.highlight": enDict.whyUs.highlight,
        "whyUs.description": enDict.whyUs.description,
        "threeSteps.title": enDict.threeSteps.title,
        "threeSteps.ctaLabel": enDict.threeSteps.button,
        "cta.title": enDict.cta.title,
        "cta.description": enDict.cta.description,
        "cta.enrollLabel": enDict.cta.enroll,
        "cta.contactLabel": enDict.cta.contact,
      },
      seo: {
        seoTitle: "Al Kahaf Academy | Online Quran Classes for Kids & Adults",
        metaDescription:
          "Al Kahaf Academy offers live 1-on-1 online Quran classes with Tajweed, Hifz and Noorani Qaida. Certified male and female teachers, flexible 24/7 timings. Start a free 3-day trial.",
        focusKeyword: "Online Quran Classes",
        secondaryKeywords: [
          "Al Kahaf Academy",
          "Tajweed classes online",
          "Hifz classes online",
        ],
        canonicalUrl: "https://www.alkahafacademy.com",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Organization",
      },
    },
    {
      id: "page_about",
      slug: "about",
      route_path: "/about",
      title: "About Us",
      template_type: "standard",
      h1: enDict.about.hero.title,
      subtitle: enDict.about.hero.description,
      hero_badge: enDict.about.hero.badge,
      primary_cta_label: enDict.about.hero.primaryAction,
      primary_cta_href: "/admissions",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: "About Al Kahaf Academy",
      sections: {
        "about.historyTitle": enDict.about.history.title,
        "about.historyP1": enDict.about.history.p1,
        "about.historyP2": enDict.about.history.p2,
        "about.missionTitle": enDict.about.mission.title,
        "about.missionDesc": enDict.about.mission.desc,
        "about.visionTitle": enDict.about.vision.title,
        "about.visionDesc": enDict.about.vision.desc,
      },
      seo: {
        seoTitle: "About Al Kahaf Academy, Mission, Vision & Official Identity",
        metaDescription:
          "Established since 2015, Al Kahaf Academy delivers live 1-on-1 online Quran & Islamic education worldwide. Learn about our mission, certified tutors & teaching methodology.",
        focusKeyword: "About Al Kahaf Academy",
        secondaryKeywords: ["Online Quran Academy", "Online Islamic education"],
        canonicalUrl: "https://www.alkahafacademy.com/about",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_programs",
      slug: "programs",
      route_path: "/programs",
      title: "Programs",
      template_type: "standard",
      h1: enDict.programsPage.hero.title,
      subtitle: enDict.programsPage.hero.description,
      hero_badge: "100% Online Worldwide",
      primary_cta_label: "Book Free Trial",
      primary_cta_href: "/admissions",
      secondary_cta_label: "View Fee Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: "Al Kahaf Academy Online Quran Programs",
      sections: {
        "programs.foundationTitle": "Noorani Qaida & Beginner Nazra Reading",
        "programs.foundationDesc":
          "Step-by-step foundational Arabic alphabet, letter recognition, harakat, and word-joining rules designed to build confident Quran reading from day one.",
      },
      seo: {
        seoTitle: "Programs, Tajweed, Hifz, Noorani Qaida & Arabic",
        metaDescription:
          "Explore Al Kahaf Academy's online Quran programs: Noorani Qaida, Quran with Tajweed, Hifz memorization, and Quranic Arabic for kids and adults worldwide.",
        focusKeyword: "Online Quran Programs",
        secondaryKeywords: ["Quran with Tajweed online", "Hifz Quran online"],
        canonicalUrl: "https://www.alkahafacademy.com/programs",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course",
      },
    },
    {
      id: "page_online_classes",
      slug: "online-classes",
      route_path: "/online-classes",
      title: "Online Classes",
      template_type: "standard",
      h1: enDict.onlineClasses.hero.title,
      subtitle: enDict.onlineClasses.hero.description,
      hero_badge: enDict.onlineClasses.hero.badge,
      primary_cta_label: enDict.onlineClasses.hero.start,
      primary_cta_href: "/admissions",
      secondary_cta_label: enDict.onlineClasses.hero.howItWorks,
      secondary_cta_href: "#how-it-works",
      hero_image_url: "/images/online-quran-students-fair.webp",
      hero_image_alt: "Muslim boy and girl learning Quran online on laptop",
      sections: {
        "onlineClasses.howTitle": enDict.onlineClasses.howItWorks.title,
        "onlineClasses.howSubtitle": enDict.onlineClasses.howItWorks.subtitle,
      },
      seo: {
        seoTitle: "Online Quran Classes, Live 1-on-1 Sessions Worldwide",
        metaDescription:
          "Join live 1-on-1 online Quran classes with certified male and female teachers via Zoom and Google Meet. Flexible 24/7 scheduling for kids and adults worldwide.",
        focusKeyword: "Online Quran classes",
        secondaryKeywords: ["1-on-1 Quran classes online", "Zoom Quran classes"],
        canonicalUrl: "https://www.alkahafacademy.com/online-classes",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_online_hifz",
      slug: "online-hifz-classes",
      route_path: "/online-hifz-classes",
      title: "Online Hifz Classes",
      template_type: "standard",
      h1: "Online Hifz Classes, Memorize the Quran, Verse by Verse",
      subtitle:
        "Live 1-on-1 online Quran memorization (Hifz) with certified Hafiz and Hafiza teachers following the structured Sabaq, Sabqi, and Manzil method for kids and adults.",
      hero_badge: "Live 1-on-1 With Certified Huffaz",
      primary_cta_label: "Book Free 3-Day Hifz Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Explore Full Hifz Curriculum",
      secondary_cta_href: "/courses/hifz",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: "Online Hifz Classes at Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Online Hifz Classes, Memorize the Quran Online",
        metaDescription:
          "Live 1-on-1 online Hifz classes with certified Hafiz & Hafiza teachers, Sabaq, Sabqi & Manzil method, Juz Amma to full 30 Juz, for kids & adults. Start a free 3-day trial.",
        focusKeyword: "online hifz classes",
        secondaryKeywords: ["quran memorization online", "memorize quran online"],
        canonicalUrl: "https://www.alkahafacademy.com/online-hifz-classes",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course",
      },
    },
    {
      id: "page_admissions",
      slug: "admissions",
      route_path: "/admissions",
      title: "Admissions",
      template_type: "standard",
      h1: enDict.admissions.hero.title,
      subtitle: enDict.admissions.hero.description,
      hero_badge: enDict.admissions.hero.badge,
      primary_cta_label: enDict.admissions.hero.action,
      primary_cta_href: "#admission-form",
      hero_image_url: "/images/boy-quran-admissions.webp",
      hero_image_alt: "Young student holding the Holy Quran",
      sections: {
        "admissions.howToEnrollTitle": enDict.admissions.howToEnroll.title,
        "admissions.howToEnrollSubtitle": enDict.admissions.howToEnroll.subtitle,
      },
      seo: {
        seoTitle: "Admissions, Enroll for Online Quran Classes & Free Trial",
        metaDescription:
          "Apply for Al Kahaf Academy's online Quran classes. Simple 4-step enrollment process with a 3-day free trial. Flexible 24/7 scheduling for kids and adults worldwide.",
        focusKeyword: "Online Quran admissions",
        secondaryKeywords: ["Enroll online Quran classes", "Free Quran trial class"],
        canonicalUrl: "https://www.alkahafacademy.com/admissions",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_pricing",
      slug: "pricing",
      route_path: "/pricing",
      title: "Pricing & Plans",
      template_type: "pricing",
      h1: `${enDict.pricing.title} ${enDict.pricing.highlight}`,
      subtitle: enDict.pricing.description,
      hero_badge: enDict.pricing.badge || "Affordable & Flexible",
      primary_cta_label: "Start 3-Day Free Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Chat on WhatsApp",
      secondary_cta_href: "/contact",
      hero_image_url: "/images/quran-hero.webp",
      hero_image_alt: "Al Kahaf Academy Pricing Plans",
      sections: {
        "pricing.title": enDict.pricing.title,
        "pricing.highlight": enDict.pricing.highlight,
        "pricing.description": enDict.pricing.description,
      },
      seo: {
        seoTitle: "Pricing & Plans, Affordable Online Quran Classes ($30–$55/mo)",
        metaDescription:
          "Transparent, affordable online Quran and Islamic studies fee plans starting from $30/month. Choose 2, 3, or 5 days/week with sibling discounts and a 3-day free trial.",
        focusKeyword: "Online Quran classes pricing",
        secondaryKeywords: ["Quran academy fee plans", "Affordable online Quran tutor"],
        canonicalUrl: "https://www.alkahafacademy.com/pricing",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_free_trial",
      slug: "free-trial",
      route_path: "/free-trial",
      title: "Free 3-Day Trial",
      template_type: "standard",
      h1: "Start Your 3-Day Free Online Quran Trial",
      subtitle:
        "Experience three live 1-on-1 sessions with a certified male or female Quran tutor, including a personalized Tajweed and level evaluation, before choosing any monthly plan.",
      hero_badge: "No Credit Card Required • 1-on-1 Live Classes",
      primary_cta_label: "Book Free Trial Below",
      primary_cta_href: "#trial-registration",
      secondary_cta_label: "Compare Monthly Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/online-quran-students.webp",
      hero_image_alt: "3-Day Free Online Quran Trial at Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Book a 3-Day Free Online Quran Trial, No Credit Card Required",
        metaDescription:
          "Try 3 free live 1-on-1 online Quran classes at Al Kahaf Academy with certified male or female teachers. Includes level assessment, Tajweed evaluation, and custom study plan.",
        focusKeyword: "Free online Quran trial",
        secondaryKeywords: ["3 day free Quran classes", "Free Tajweed assessment class"],
        canonicalUrl: "https://www.alkahafacademy.com/free-trial",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "FAQPage",
      },
    },
    {
      id: "page_contact",
      slug: "contact",
      route_path: "/contact",
      title: "Contact Us",
      template_type: "standard",
      h1: enDict.contact.hero.title,
      subtitle: enDict.contact.hero.description,
      hero_badge: enDict.contact.hero.badge,
      primary_cta_label: "Send a Message",
      primary_cta_href: "#contact-form",
      hero_image_url: "/images/why-us-quran-emerald.webp",
      hero_image_alt: "Al Kahaf Academy Islamic Sanctuary - Contact Us",
      sections: {},
      seo: {
        seoTitle: "Contact Us, Get in Touch with Al Kahaf Academy (24/7 WhatsApp)",
        metaDescription:
          "Contact Al Kahaf Academy for inquiries about online Quran classes, free trial scheduling, fee plans, or course selection. Available 24/7 via WhatsApp (+92 322 2597066).",
        focusKeyword: "Contact Al Kahaf Academy",
        secondaryKeywords: ["Al Kahaf Academy WhatsApp", "Online Quran academy contact"],
        canonicalUrl: "https://www.alkahafacademy.com/contact",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_faq",
      slug: "faq",
      route_path: "/faq",
      title: "Frequently Asked Questions",
      template_type: "faq",
      h1: "Frequently Asked Questions",
      subtitle:
        "Clear answers about our 1-on-1 online Quran classes, 3-day free trial, certified male and female teachers, flexible global scheduling, and fee plans.",
      hero_badge: "Student & Parent Help Center",
      primary_cta_label: "Book 3-Day Free Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "View Pricing Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/why-us-quran-emerald.webp",
      hero_image_alt: "Al Kahaf Academy FAQ Guide",
      sections: {},
      seo: {
        seoTitle: "Online Quran Classes FAQs & Trial Info",
        metaDescription:
          "Find answers to common questions about Al Kahaf Academy's live 1-on-1 online Quran classes, 3-day free trial, certified male & female teachers, pricing plans, and flexible scheduling.",
        focusKeyword: "Online Quran classes FAQ",
        secondaryKeywords: ["Al Kahaf Academy FAQ", "Female Quran tutor FAQ"],
        canonicalUrl: "https://www.alkahafacademy.com/faq",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "FAQPage",
      },
    },
    {
      id: "page_teachers",
      slug: "teachers",
      route_path: "/teachers",
      title: "Teachers & Safeguarding",
      template_type: "standard",
      h1: "Qualified Male & Female Quran Teachers",
      subtitle:
        "Meet the academic standards, teaching methodology, and child-safeguarding commitments behind every live 1-on-1 lesson at Al Kahaf Academy.",
      hero_badge: "Certified Huffaz, Qaris & Female Qariahs",
      primary_cta_label: "Book Free Trial With a Tutor",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Explore Our Courses",
      secondary_cta_href: "/courses",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: "Qualified Online Quran Teachers at Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Our Quran Teachers, Certified Male & Female Tutors & Safeguarding",
        metaDescription:
          "Learn about Al Kahaf Academy's certified male and female Quran teachers (Qaris, Qariahs, Huffaz). Discover our 5-step teacher selection process, teaching methodology, and child safeguarding standards.",
        focusKeyword: "Online Quran teachers",
        secondaryKeywords: ["Female Quran tutor online", "Certified Qari tutors"],
        canonicalUrl: "https://www.alkahafacademy.com/teachers",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "FAQPage",
      },
    },
    {
      id: "page_courses",
      slug: "courses",
      route_path: "/courses",
      title: "Courses Hub",
      template_type: "standard",
      h1: "Online Quran & Islamic Courses",
      subtitle:
        "Structured 1-on-1 online courses designed for children, teens, adults, and sisters worldwide. Every course starts with a free 3-day evaluation trial.",
      hero_badge: "4 Core Learning Tracks • All Ages",
      primary_cta_label: "Start 3-Day Free Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Compare Fee Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: "Online Quran and Islamic Courses at Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Online Quran & Islamic Courses, Noorani Qaida, Tajweed, Hifz & Arabic",
        metaDescription:
          "Explore online Quran and Arabic courses at Al Kahaf Academy: Noorani Qaida for beginners, Quran with Tajweed, Hifz memorization, and Quranic Arabic.",
        focusKeyword: "Online Quran courses",
        secondaryKeywords: ["Noorani Qaida course online", "Online Tajweed course"],
        canonicalUrl: "https://www.alkahafacademy.com/courses",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_schedule",
      slug: "schedule",
      route_path: "/schedule",
      title: "Class Schedule",
      template_type: "standard",
      h1: enDict.schedulePage.title,
      subtitle: enDict.schedulePage.description,
      hero_badge: "24/7 Global Online Class Schedule",
      primary_cta_label: "Book Your Slot",
      primary_cta_href: "/admissions",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: "24/7 Online Quran Class Schedule",
      sections: {},
      seo: {
        seoTitle: "Class Schedule, Flexible 24/7 Online Quran Class Timings",
        metaDescription:
          "View Al Kahaf Academy's 24/7 global online class schedule. Flexible morning, afternoon, evening, and weekend slots across UK, USA, Canada, Australia & Europe time zones.",
        focusKeyword: "Online Quran class schedule",
        secondaryKeywords: ["Flexible Quran class timings"],
        canonicalUrl: "https://www.alkahafacademy.com/schedule",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_enroll",
      slug: "enroll",
      route_path: "/enroll",
      title: "Enroll Now",
      template_type: "standard",
      h1: "Enroll in Online Quran Classes",
      subtitle: enDict.admissions.hero.description,
      hero_badge: enDict.admissions.hero.badge,
      primary_cta_label: "Submit Application",
      primary_cta_href: "#admission-form",
      hero_image_url: "/images/boy-quran-admissions.webp",
      hero_image_alt: "Young student holding the Holy Quran",
      sections: {},
      seo: {
        seoTitle: "Enroll Now, Start Your Online Quran Learning Journey",
        metaDescription:
          "Register online at Al Kahaf Academy for personalized 1-on-1 Quran classes. Choose Noorani Qaida, Tajweed, Hifz, Islamic Studies, or Arabic. Start with a 3-day free trial.",
        focusKeyword: "Enroll online Quran classes",
        secondaryKeywords: ["Book free Quran trial"],
        canonicalUrl: "https://www.alkahafacademy.com/enroll",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_kids",
      slug: "quran-classes-for-kids",
      route_path: "/quran-classes-for-kids",
      title: "Quran Classes for Kids",
      template_type: "audience",
      h1: "Online Quran Classes for Kids",
      subtitle:
        "Live 1-on-1 Quran lessons for children ages 5 to 15, taught with patience, step-by-step Noorani Qaida, Tajweed, Hifz, and monthly progress updates for parents.",
      hero_badge: "Live 1-on-1 for Ages 5–15",
      primary_cta_label: "Book Your Child's Free 3-Day Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Compare Monthly Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/online-quran-students.webp",
      hero_image_alt: "Kids learning Quran online 1-on-1 with Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Online Quran Classes for Kids",
        metaDescription:
          "Live 1-on-1 online Quran classes for kids ages 5–15, Noorani Qaida, Tajweed & Hifz with patient certified teachers, female teachers for girls, after-school timings and monthly progress reports for parents. Free 3-day trial.",
        focusKeyword: "online Quran classes for kids",
        secondaryKeywords: ["Quran teacher for kids", "Noorani Qaida for kids"],
        canonicalUrl: "https://www.alkahafacademy.com/quran-classes-for-kids",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course",
      },
    },
    {
      id: "page_adults",
      slug: "quran-classes-for-adults",
      route_path: "/quran-classes-for-adults",
      title: "Quran Classes for Adults",
      template_type: "audience",
      h1: "Online Quran Classes for Adults",
      subtitle:
        "Private 1-on-1 Quran classes for adults and new Muslims of any age and any level, start from the Arabic alphabet or perfect Tajweed and Hifz at a calm, unhurried pace.",
      hero_badge: "Private 1-on-1 • No Group Embarrassment",
      primary_cta_label: "Book Your Free 3-Day Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Compare Monthly Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/why-us-quran-emerald.webp",
      hero_image_alt: "Adults learning Quran online 1-on-1 at Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Online Quran Classes for Adults",
        metaDescription:
          "Live 1-on-1 online Quran classes for adults, start from the Arabic alphabet even if you never learned to read, or perfect Tajweed and memorise with Hifz. New Muslims welcome. Flexible evening & weekend timings. Free 3-day trial.",
        focusKeyword: "online Quran classes for adults",
        secondaryKeywords: ["learn Quran as an adult", "Quran classes for new Muslims"],
        canonicalUrl: "https://www.alkahafacademy.com/quran-classes-for-adults",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course",
      },
    },
    {
      id: "page_sisters",
      slug: "quran-classes-for-sisters",
      route_path: "/quran-classes-for-sisters",
      title: "Quran Classes for Sisters",
      template_type: "audience",
      h1: "Quran Classes for Sisters",
      subtitle:
        "Live 1-on-1 online Quran lessons exclusively with certified female teachers (Qariah & Hafiza) in private, supportive classrooms for adult sisters and young girls.",
      hero_badge: "Dedicated Certified Female Tutors",
      primary_cta_label: "Request a Female Teacher (Free Trial)",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Compare Monthly Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: "/images/why-us-quran-emerald.webp",
      hero_image_alt: "Online Quran Classes for Sisters with Female Teacher",
      sections: {},
      seo: {
        seoTitle: "Quran Classes for Sisters | Female Quran Teacher Online",
        metaDescription:
          "Live 1-on-1 Quran classes for sisters and girls with certified female Quran teachers (Qariah & Hafiza), Tajweed, Hifz & Noorani Qaida, private and safe, flexible timings in your time zone. Free 3-day trial.",
        focusKeyword: "female Quran teacher online",
        secondaryKeywords: ["Quran classes for sisters", "Quran classes for girls"],
        canonicalUrl: "https://www.alkahafacademy.com/quran-classes-for-sisters",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course",
      },
    },
    {
      id: "page_blog_index",
      slug: "blog",
      route_path: "/blog",
      title: "Blog & Learning Guides",
      template_type: "blog-index",
      h1: "Quran, Tajweed & Hifz Learning Guides",
      subtitle:
        "Scholar-reviewed educational articles, parent guides, Tajweed rules, Hifz revision frameworks, and step-by-step methodologies from our faculty.",
      hero_badge: "Al Kahaf Academy Knowledge Base",
      primary_cta_label: "Book Free 3-Day Trial",
      primary_cta_href: "/free-trial",
      hero_image_url: "/images/quran-hero.webp",
      hero_image_alt: "Al Kahaf Academy Quran & Tajweed Learning Guides",
      sections: {},
      seo: {
        seoTitle: "Quran & Tajweed Learning Guides, Al Kahaf Academy Educational Blog",
        metaDescription:
          "Read scholar-reviewed guides on learning Quran with Tajweed, online Hifz memorization methods, Noorani Qaida for beginners, and Quranic parenting.",
        focusKeyword: "Quran and Tajweed learning guides",
        secondaryKeywords: ["Hifz guides", "Noorani Qaida tips"],
        canonicalUrl: "https://www.alkahafacademy.com/blog",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    ...COUNTRY_PAGE_SEEDS.map((c) => ({
      id: `page_${c.slug}`,
      slug: c.slug,
      route_path: `/${c.slug}`,
      title: c.title,
      template_type: "country" as const,
      h1: c.h1,
      subtitle: c.heroDesc,
      hero_badge: c.badgeText,
      primary_cta_label: "Book 3-Day Free Trial",
      primary_cta_href: "/free-trial",
      secondary_cta_label: "Explore Fee Plans",
      secondary_cta_href: "/pricing",
      hero_image_url: c.imageSrc,
      hero_image_alt: c.imageAlt,
      sections: {},
      seo: {
        seoTitle: c.title,
        metaDescription: c.description,
        focusKeyword: c.focusKeyword,
        secondaryKeywords: ["Al Kahaf Academy", "Female Quran tutor"],
        canonicalUrl: `https://www.alkahafacademy.com/${c.slug}`,
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course" as const,
      },
    })),
    ...COURSES_DATA.map((course) => ({
      id: `page_course_${course.slug}`,
      slug: `courses/${course.slug}`,
      route_path: `/courses/${course.slug}`,
      title: course.shortTitle,
      template_type: "course" as const,
      h1: course.title,
      subtitle: course.heroSubtitle,
      hero_badge: course.heroBadge,
      primary_cta_label: "Book Free 3-Day Trial",
      primary_cta_href: `/admissions?program=${encodeURIComponent(course.slug)}`,
      secondary_cta_label: "View All Courses",
      secondary_cta_href: "/courses",
      hero_image_url: "/images/islamic-academy-hall.webp",
      hero_image_alt: course.title,
      sections: {
        "course.overview": course.overview,
        "course.teacherApproach": course.teacherApproach,
        "course.safeguardingNote": course.safeguardingNote,
      },
      seo: {
        seoTitle: course.metaTitle,
        metaDescription: course.metaDescription,
        focusKeyword: course.shortTitle,
        secondaryKeywords: [course.metaTitle, "1-on-1 Quran tutor"],
        canonicalUrl: `https://www.alkahafacademy.com/courses/${course.slug}`,
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "Course" as const,
      },
    })),
    {
      id: "page_privacy_policy",
      slug: "privacy-policy",
      route_path: "/privacy-policy",
      title: "Privacy Policy",
      template_type: "standard",
      h1: "Privacy Policy",
      subtitle:
        "Learn how Al Kahaf Academy collects, uses, and safeguards your personal information when using our online Quran education services.",
      hero_badge: "Legal & Data Protection",
      primary_cta_label: "Back to Home",
      primary_cta_href: "/",
      hero_image_url: "/images/og-preview.jpg",
      hero_image_alt: "Al Kahaf Academy Privacy Policy",
      sections: {},
      seo: {
        seoTitle: "Privacy Policy",
        metaDescription:
          "Al Kahaf Academy's privacy policy. Learn how we collect, use, and safeguard your personal information when using our online Quran education services at www.alkahafacademy.com.",
        focusKeyword: "Al Kahaf Academy privacy policy",
        secondaryKeywords: ["data protection", "online Quran academy privacy"],
        canonicalUrl: "https://www.alkahafacademy.com/privacy-policy",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_terms_conditions",
      slug: "terms-conditions",
      route_path: "/terms-conditions",
      title: "Terms & Conditions",
      template_type: "standard",
      h1: "Terms & Conditions",
      subtitle:
        "Terms and conditions for using Al Kahaf Academy's online Quran education services at www.alkahafacademy.com.",
      hero_badge: "Academy Terms",
      primary_cta_label: "Back to Home",
      primary_cta_href: "/",
      hero_image_url: "/images/og-preview.jpg",
      hero_image_alt: "Al Kahaf Academy Terms and Conditions",
      sections: {},
      seo: {
        seoTitle: "Terms & Conditions",
        metaDescription:
          "Terms and conditions for using Al Kahaf Academy's online Quran education services at www.alkahafacademy.com. Read about enrollment, tuition fees, attendance, and policies.",
        focusKeyword: "Al Kahaf Academy terms and conditions",
        secondaryKeywords: ["online Quran tuition policy", "student terms"],
        canonicalUrl: "https://www.alkahafacademy.com/terms-conditions",
        ogImage: "/images/og-preview.jpg",
        noindex: false,
        schemaType: "WebPage",
      },
    },
    {
      id: "page_global",
      slug: "__global__",
      route_path: "/__global__",
      title: "Global Header, Footer & Shared Sections",
      template_type: "standard",
      h1: "Al Kahaf Global Chrome",
      subtitle: "Shared site navigation, footer, and newsletter settings.",
      hero_badge: "Global Layout",
      primary_cta_label: "Free 3-Day Trial",
      primary_cta_href: "/free-trial",
      hero_image_url: "/images/alkahaf-logo.webp",
      hero_image_alt: "Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Global Site Chrome",
        metaDescription: "Internal global navigation and footer defaults.",
        focusKeyword: "Al Kahaf Academy",
        secondaryKeywords: [],
        canonicalUrl: "https://www.alkahafacademy.com",
        ogImage: "/images/og-preview.jpg",
        noindex: true,
        schemaType: "WebPage",
      },
    },
  ];

  return defs.map((d) => {
    const rec = hydratePageRecord(d, now);
    if (d.slug === "__global__") {
      return { ...rec, is_published: false };
    }
    return rec;
  });
}

function deriveFocusKeywordFromPost(title: string, category: string): string {
  const cleanTitle = title
    .replace(/:\s.*$/, "")
    .replace(/\([^)]*\)/g, "")
    .trim();
  const words = cleanTitle.split(/\s+/).filter(Boolean);
  if (words.length >= 2 && words.length <= 5) return cleanTitle;
  if (words.length > 5) return words.slice(0, 4).join(" ");
  return category || cleanTitle;
}

export function buildInitialBlogPostsSeed(): BlogPostRecord[] {
  const now = new Date().toISOString();
  return BLOG_POSTS.map((post, idx) => {
    const contentMarkdown = staticSectionsToMarkdown(post.sections);
    const features = extractMarkdownFeatures(contentMarkdown);
    const readMins = Number.parseInt(post.readTime, 10) || features.readTimeMinutes;
    const focusKeyword = deriveFocusKeywordFromPost(post.seoTitle || post.title, post.category);
    const seoResult = evaluateSeoScore({
      entityType: "blog",
      slug: post.slug,
      h1: post.title,
      seoTitle: post.seoTitle || post.title,
      metaDescription: post.metaDescription || post.excerpt,
      focusKeyword,
      secondaryKeywords: [post.category, post.relatedCourseTitle],
      contentMarkdown,
      featuredImageUrl: post.image,
      featuredImageAlt: `${post.title} — Al Kahaf Academy Guide`,
    });
    const readability = evaluateReadability({
      contentMarkdown,
      focusKeyword,
    });

    return {
      id: `blog_${idx + 1}_${slugify(post.slug).slice(0, 24)}`,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content_markdown: contentMarkdown,
      featured_image_url: post.image || "/images/quran-hero.webp",
      featured_image_alt: `${post.title} — Al Kahaf Academy`,
      featured_image_caption: "",
      author_name: post.authorName || "Al Kahaf Editorial Team",
      author_role: post.authorRole || "Senior Quran & Tajweed Curriculum Team",
      reviewer_name: post.reviewerName || "Certified Shariah & Tajweed Faculty",
      category: post.category || "Tajweed & Recitation",
      tags: [post.category, post.relatedCourseTitle].filter(Boolean),
      faqs: post.faqs || [],
      key_takeaways: post.keyTakeaways || [],
      related_course_slug: post.relatedCourseSlug || "tajweed",
      related_course_title: post.relatedCourseTitle || "Quran with Tajweed Course",
      status: "published",
      published_at: `${post.datePublished}T08:00:00.000Z`,
      scheduled_for: null,
      word_count: features.wordCount,
      read_time_minutes: readMins,
      read_time: post.readTime || `${readMins} min read`,
      seo_title: post.seoTitle || post.title,
      meta_description: post.metaDescription || post.excerpt,
      focus_keyword: focusKeyword,
      secondary_keywords: [post.category, post.relatedCourseTitle].filter(Boolean),
      canonical_url: `https://www.alkahafacademy.com/blog/${post.slug}`,
      og_image: post.image || "/images/og-preview.jpg",
      noindex: false,
      seo_score: seoResult.score,
      readability_score: readability.score,
      seo_snapshot: seoResult,
      revision: 1,
      updated_by: "system-seed",
      created_at: `${post.datePublished}T08:00:00.000Z`,
      updated_at: post.dateModified ? `${post.dateModified}T08:00:00.000Z` : now,
    };
  });
}
