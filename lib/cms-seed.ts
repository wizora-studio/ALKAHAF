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
    title: "Online Quran Classes in the UK",
    description:
      "Live 1-on-1 online Quran classes in the UK for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in GMT and BST.",
    h1: "Online Quran Classes in the UK",
    heroDesc:
      "Live 1-on-1 Quran lessons for British Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit UK life.",
    badgeText: "For Families Across the UK",
    imageSrc: "/images/mosques/uk.png",
    imageAlt: "London Central Mosque — Online Quran Classes UK, Al Kahaf Academy",
    focusKeyword: "online Quran classes UK",
  },
  {
    slug: "online-quran-classes-usa",
    title: "Online Quran Classes in the USA",
    description:
      "Live 1-on-1 online Quran classes in the USA for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida, EST to PST.",
    h1: "Online Quran Classes in the USA",
    heroDesc:
      "Live 1-on-1 Quran lessons for American Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life in the United States.",
    badgeText: "For Families Across the USA",
    imageSrc: "/images/mosques/usa.png",
    imageAlt: "Islamic Center of America — Online Quran Classes USA, Al Kahaf Academy",
    focusKeyword: "online Quran classes USA",
  },
  {
    slug: "online-quran-classes-canada",
    title: "Online Quran Classes in Canada",
    description:
      "Live 1-on-1 online Quran classes in Canada for kids and adults, from CAD 35/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in every time zone.",
    h1: "Online Quran Classes in Canada",
    heroDesc:
      "Live 1-on-1 Quran lessons for Canadian Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life in Canada.",
    badgeText: "For Families Across Canada",
    imageSrc: "/images/mosques/canada.png",
    imageAlt: "Baitun Nur Mosque Calgary — Online Quran Classes Canada, Al Kahaf Academy",
    focusKeyword: "online Quran classes Canada",
  },
  {
    slug: "online-quran-classes-australia",
    title: "Online Quran Classes in Australia",
    description:
      "Live 1-on-1 online Quran classes in Australia for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida, AEST to AWST.",
    h1: "Online Quran Classes in Australia",
    heroDesc:
      "Live 1-on-1 Quran lessons for Australian Muslim families, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit life across Australia.",
    badgeText: "For Families Across Australia",
    imageSrc: "/images/mosques/australia.png",
    imageAlt: "Auburn Gallipoli Mosque Sydney — Online Quran Classes Australia, Al Kahaf Academy",
    focusKeyword: "online Quran classes Australia",
  },
  {
    slug: "online-quran-classes-saudi-arabia",
    title: "Online Quran Classes in Saudi Arabia",
    description:
      "Live 1-on-1 online Quran classes in Saudi Arabia for kids and adults, from SAR 100/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in AST.",
    h1: "Online Quran Classes in Saudi Arabia",
    heroDesc:
      "Live 1-on-1 Quran lessons for families across Riyadh, Jeddah, Makkah, Madinah, Dammam & Khobar, Noorani Qaida, Tajweed and Hifz with certified male & female teachers in local Saudi time (AST), starting from 100 SAR/month.",
    badgeText: "For Families Across Saudi Arabia (KSA)",
    imageSrc: "/images/mosques/saudi-arabia.png",
    imageAlt: "Grand Mosque courtyard in Saudi Arabia, Online Quran Classes Saudi Arabia, Al Kahaf Academy",
    focusKeyword: "online Quran classes Saudi Arabia",
  },
  {
    slug: "online-quran-classes-europe",
    title: "Online Quran Classes in Europe",
    description:
      "Live 1-on-1 online Quran classes across Europe for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and GMT.",
    h1: "Online Quran Classes in Europe",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families across Europe, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit European life.",
    badgeText: "For Families Across Europe",
    imageSrc: "/images/mosques/europe.png",
    imageAlt: "Grand Mosque of Strasbourg — Online Quran Classes Europe, Al Kahaf Academy",
    focusKeyword: "online Quran classes Europe",
  },
  {
    slug: "online-quran-classes-germany",
    title: "Online Quran Classes in Germany",
    description:
      "Live 1-on-1 online Quran classes in Germany for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    h1: "Online Quran Classes in Germany",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Germany, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit German family life.",
    badgeText: "For Families Across Germany",
    imageSrc: "/images/mosques/germany.png",
    imageAlt: "Cologne Central Mosque — Online Quran Classes Germany, Al Kahaf Academy",
    focusKeyword: "online Quran classes Germany",
  },
  {
    slug: "online-quran-classes-france",
    title: "Online Quran Classes in France",
    description:
      "Live 1-on-1 online Quran classes in France for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    h1: "Online Quran Classes in France",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in France, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit French family life.",
    badgeText: "For Families Across France",
    imageSrc: "/images/mosques/france.png",
    imageAlt: "Grand Mosque of Paris — Online Quran Classes France, Al Kahaf Academy",
    focusKeyword: "online Quran classes France",
  },
  {
    slug: "online-quran-classes-netherlands",
    title: "Online Quran Classes in the Netherlands",
    description:
      "Live 1-on-1 Quran classes in the Netherlands for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    h1: "Online Quran Classes in the Netherlands",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in the Netherlands, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Dutch family life.",
    badgeText: "For Families Across the Netherlands",
    imageSrc: "/images/mosques/netherlands.png",
    imageAlt: "Essalam Mosque Rotterdam — Online Quran Classes Netherlands, Al Kahaf Academy",
    focusKeyword: "online Quran classes Netherlands",
  },
  {
    slug: "online-quran-classes-ireland",
    title: "Online Quran Classes in Ireland",
    description:
      "Live 1-on-1 online Quran classes in Ireland for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida on Irish time.",
    h1: "Online Quran Classes in Ireland",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Ireland, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Irish family life.",
    badgeText: "For Families Across Ireland",
    imageSrc: "/images/mosques/ireland.png",
    imageAlt: "Islamic Cultural Centre of Ireland Dublin — Online Quran Classes Ireland, Al Kahaf Academy",
    focusKeyword: "online Quran classes Ireland",
  },
  {
    slug: "online-quran-classes-spain",
    title: "Online Quran Classes in Spain",
    description:
      "Live 1-on-1 online Quran classes in Spain for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    h1: "Online Quran Classes in Spain",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Spain, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Spanish family life.",
    badgeText: "For Families Across Spain",
    imageSrc: "/images/mosques/spain.png",
    imageAlt: "Mezquita Mayor de Granada — Online Quran Classes Spain, Al Kahaf Academy",
    focusKeyword: "online Quran classes Spain",
  },
  {
    slug: "online-quran-classes-italy",
    title: "Online Quran Classes in Italy",
    description:
      "Live 1-on-1 online Quran classes in Italy for kids and adults, from $30/month with a free 3-day trial. Tajweed, Hifz and Noorani Qaida in CET and CEST.",
    h1: "Online Quran Classes in Italy",
    heroDesc:
      "Live 1-on-1 Quran lessons for Muslim families in Italy, Tajweed, Hifz and Noorani Qaida with certified male & female teachers, at after-school times that fit Italian family life.",
    badgeText: "For Families Across Italy",
    imageSrc: "/images/mosques/italy.png",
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
    entityType: "page",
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
      hero_image_url: "/images/hero-quran-sanctuary-v2.png",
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
          "Live 1-on-1 online Quran classes for kids and adults: Tajweed, Hifz and Noorani Qaida with male and female teachers. Start your free 3-day trial today.",
        focusKeyword: "Online Quran Classes",
        secondaryKeywords: [
          "Al Kahaf Academy",
          "Tajweed classes online",
          "Hifz classes online",
        ],
        canonicalUrl: "https://www.alkahafacademy.com",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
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
        seoTitle: "About Us, Online Quran Academy & Mission",
        metaDescription:
          "Al Kahaf Academy has taught live 1-on-1 online Quran classes since 2015. Read about our mission, teachers and how our online lessons work for families.",
        focusKeyword: "About Al Kahaf Academy",
        secondaryKeywords: ["Online Quran Academy", "Online Islamic education"],
        canonicalUrl: "https://www.alkahafacademy.com/about",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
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
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/online-quran-students-fair.png",
      hero_image_alt: "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor",
      sections: {
        "onlineClasses.howTitle": enDict.onlineClasses.howItWorks.title,
        "onlineClasses.howSubtitle": enDict.onlineClasses.howItWorks.subtitle,
      },
      seo: {
        seoTitle: "Online Quran Classes, Live 1-on-1",
        metaDescription:
          "Join live 1-on-1 online Quran classes with certified male and female teachers via Zoom and Google Meet. Flexible 24/7 scheduling for kids and adults worldwide.",
        focusKeyword: "Online Quran classes",
        secondaryKeywords: ["1-on-1 Quran classes online", "Zoom Quran classes"],
        canonicalUrl: "https://www.alkahafacademy.com/online-classes",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
      sections: {},
      seo: {
        seoTitle: "Online Hifz Classes, Memorize the Quran Online",
        metaDescription:
          "Live 1-on-1 online Hifz classes with Hafiz and Hafiza teachers using Sabaq, Sabqi and Manzil revision, from Juz Amma to the full Quran. Free 3-day trial.",
        focusKeyword: "online hifz classes",
        secondaryKeywords: ["quran memorization online", "memorize quran online"],
        canonicalUrl: "https://www.alkahafacademy.com/online-hifz-classes",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/boy-quran-admissions.png",
      hero_image_alt: "Smiling young Muslim boy holding a blue and gold Holy Quran inside a library",
      sections: {
        "admissions.howToEnrollTitle": enDict.admissions.howToEnroll.title,
        "admissions.howToEnrollSubtitle": enDict.admissions.howToEnroll.subtitle,
      },
      seo: {
        seoTitle: "Admissions for Online Quran Classes",
        metaDescription:
          "Apply for online Quran classes in four simple steps. Start with a free 3-day trial, then choose class times that suit your family, anywhere in the world.",
        focusKeyword: "Online Quran admissions",
        secondaryKeywords: ["Enroll online Quran classes", "Free Quran trial class"],
        canonicalUrl: "https://www.alkahafacademy.com/admissions",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/blog-guides-hero.png",
      hero_image_alt: "Open Holy Quran on a carved dark walnut rehal stand with wooden tasbih beads and leather notebook in a sunlit emerald and ivory Islamic study library",
      sections: {
        "pricing.title": enDict.pricing.title,
        "pricing.highlight": enDict.pricing.highlight,
        "pricing.description": enDict.pricing.description,
      },
      seo: {
        seoTitle: "Online Quran Class Pricing & Plans",
        metaDescription:
          "Online Quran class fees from $30/month for 2 days a week, $40 for 3 days and $55 for 5 days. Sibling discounts available. Start with a free 3-day trial.",
        focusKeyword: "Online Quran classes pricing",
        secondaryKeywords: ["Quran academy fee plans", "Affordable online Quran tutor"],
        canonicalUrl: "https://www.alkahafacademy.com/pricing",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/online-quran-students.png",
      hero_image_alt: "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor",
      sections: {},
      seo: {
        seoTitle: "Free 3-Day Online Quran Trial Class",
        metaDescription:
          "Book three free live 1-on-1 online Quran classes. Meet your teacher, check your level and Tajweed, and get a study plan before you pay anything at all.",
        focusKeyword: "Free online Quran trial",
        secondaryKeywords: ["3 day free Quran classes", "Free Tajweed assessment class"],
        canonicalUrl: "https://www.alkahafacademy.com/free-trial",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/why-us-quran-emerald.png",
      hero_image_alt: "Open Holy Quran on a carved wooden rehal stand inside an emerald and gold arched mosque hall with sunlight beams",
      sections: {},
      seo: {
        seoTitle: "Contact Our Online Quran Academy",
        metaDescription:
          "Contact Al Kahaf Academy about online Quran classes, free trial times, fees or course choice. Message us on WhatsApp any time, day or night, for a reply.",
        focusKeyword: "Contact Al Kahaf Academy",
        secondaryKeywords: ["Al Kahaf Academy WhatsApp", "Online Quran academy contact"],
        canonicalUrl: "https://www.alkahafacademy.com/contact",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/why-us-quran-emerald.png",
      hero_image_alt: "Open Holy Quran on a carved wooden rehal stand inside an emerald and gold arched mosque hall with sunlight beams",
      sections: {},
      seo: {
        seoTitle: "Online Quran Classes FAQs & Trial Info",
        metaDescription:
          "Answers about our live 1-on-1 online Quran classes: the free 3-day trial, male and female teachers, monthly fees, class times and how lessons run online.",
        focusKeyword: "Online Quran classes FAQ",
        secondaryKeywords: ["Al Kahaf Academy FAQ", "Female Quran tutor FAQ"],
        canonicalUrl: "https://www.alkahafacademy.com/faq",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
      sections: {},
      seo: {
        seoTitle: "Our Male & Female Quran Teachers",
        metaDescription:
          "Meet our male and female Quran teachers and read how we select them, how lessons are taught, and the safeguarding standards that protect every student.",
        focusKeyword: "Online Quran teachers",
        secondaryKeywords: ["Female Quran tutor online", "Certified Qari tutors"],
        canonicalUrl: "https://www.alkahafacademy.com/teachers",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
      sections: {},
      seo: {
        seoTitle: "Online Quran Courses for Kids & Adults",
        metaDescription:
          "Explore online Quran and Arabic courses at Al Kahaf Academy: Noorani Qaida for beginners, Quran with Tajweed, Hifz memorization, and Quranic Arabic.",
        focusKeyword: "Online Quran courses",
        secondaryKeywords: ["Noorani Qaida course online", "Online Tajweed course"],
        canonicalUrl: "https://www.alkahafacademy.com/courses",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
      sections: {},
      seo: {
        seoTitle: "Online Quran Class Schedule & Timings",
        metaDescription:
          "See how our 24/7 online Quran class schedule works across UK, USA, Canada, Australia and Europe time zones, with morning, evening and weekend slots.",
        focusKeyword: "Online Quran class schedule",
        secondaryKeywords: ["Flexible Quran class timings"],
        canonicalUrl: "https://www.alkahafacademy.com/schedule",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/boy-quran-admissions.png",
      hero_image_alt: "Smiling young Muslim boy holding a blue and gold Holy Quran inside a library",
      sections: {},
      seo: {
        seoTitle: "Enroll Now for Online Quran Classes",
        metaDescription:
          "Register for live 1-on-1 online Quran classes: Noorani Qaida, Tajweed, Hifz, Islamic Studies or Arabic. Begin with a free 3-day trial, no card needed.",
        focusKeyword: "Enroll online Quran classes",
        secondaryKeywords: ["Book free Quran trial"],
        canonicalUrl: "https://www.alkahafacademy.com/enroll",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/online-quran-students.png",
      hero_image_alt: "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor",
      sections: {},
      seo: {
        seoTitle: "Online Quran Classes for Kids",
        metaDescription:
          "Live 1-on-1 online Quran classes for kids aged 5 to 15: Noorani Qaida, Tajweed and Hifz, female teachers for girls and progress reports. Free 3-day trial.",
        focusKeyword: "online Quran classes for kids",
        secondaryKeywords: ["Quran teacher for kids", "Noorani Qaida for kids"],
        canonicalUrl: "https://www.alkahafacademy.com/quran-classes-for-kids",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/why-us-quran-emerald.png",
      hero_image_alt: "Open Holy Quran on a carved wooden rehal stand inside an emerald and gold arched mosque hall with sunlight beams",
      sections: {},
      seo: {
        seoTitle: "Online Quran Classes for Adults",
        metaDescription:
          "Live 1-on-1 online Quran classes for adults, from the Arabic alphabet to Tajweed and Hifz. New Muslims welcome, with evening and weekend times. Free trial.",
        focusKeyword: "online Quran classes for adults",
        secondaryKeywords: ["learn Quran as an adult", "Quran classes for new Muslims"],
        canonicalUrl: "https://www.alkahafacademy.com/quran-classes-for-adults",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/why-us-quran-emerald.png",
      hero_image_alt: "Open Holy Quran on a carved wooden rehal stand inside an emerald and gold arched mosque hall with sunlight beams",
      sections: {},
      seo: {
        seoTitle: "Quran Classes for Sisters Online",
        metaDescription:
          "Private live 1-on-1 Quran classes for sisters and girls with female Quran teachers. Tajweed, Hifz and Noorani Qaida at times that suit you. Free trial.",
        focusKeyword: "female Quran teacher online",
        secondaryKeywords: ["Quran classes for sisters", "Quran classes for girls"],
        canonicalUrl: "https://www.alkahafacademy.com/quran-classes-for-sisters",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/blog-guides-hero.png",
      hero_image_alt: "Open Holy Quran on a carved dark walnut rehal stand with wooden tasbih beads and leather notebook in a sunlit emerald and ivory Islamic study library",
      sections: {},
      seo: {
        seoTitle: "Quran & Tajweed Learning Guides",
        metaDescription:
          "Guides on learning Quran with Tajweed, Noorani Qaida for beginners, Hifz timelines and choosing an online Quran teacher, written for parents and students.",
        focusKeyword: "Quran and Tajweed learning guides",
        secondaryKeywords: ["Hifz guides", "Noorani Qaida tips"],
        canonicalUrl: "https://www.alkahafacademy.com/blog",
        ogImage: "/images/og-preview.png",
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
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/islamic-academy-hall.png",
      hero_image_alt: "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers",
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
        ogImage: "/images/og-preview.png",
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
      h1: "Privacy Policy for Online Quran Students",
      subtitle:
        "Learn how Al Kahaf Academy collects, uses, and safeguards your personal information when using our online Quran education services.",
      hero_badge: "Legal & Data Protection",
      primary_cta_label: "Back to Home",
      primary_cta_href: "/",
      hero_image_url: "/images/og-preview.png",
      hero_image_alt: "Open Holy Quran on a wooden rehal stand with prayer beads beside sunlit arched windows",
      sections: {},
      seo: {
        seoTitle: "Privacy Policy",
        metaDescription:
          "How Al Kahaf Academy collects, uses and protects your personal information when you use our online Quran classes and website. Read our privacy policy here.",
        focusKeyword: "Al Kahaf Academy privacy policy",
        secondaryKeywords: ["data protection", "online Quran academy privacy"],
        canonicalUrl: "https://www.alkahafacademy.com/privacy-policy",
        ogImage: "/images/og-preview.png",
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
      h1: "Terms & Conditions for Online Quran Classes",
      subtitle:
        "Terms and conditions for using Al Kahaf Academy's online Quran education services at www.alkahafacademy.com.",
      hero_badge: "Academy Terms",
      primary_cta_label: "Back to Home",
      primary_cta_href: "/",
      hero_image_url: "/images/og-preview.png",
      hero_image_alt: "Open Holy Quran on a wooden rehal stand with prayer beads beside sunlit arched windows",
      sections: {},
      seo: {
        seoTitle: "Terms & Conditions",
        metaDescription:
          "The terms for using Al Kahaf Academy online Quran classes, covering enrolment, monthly tuition fees, attendance, cancellations and student conduct.",
        focusKeyword: "Al Kahaf Academy terms and conditions",
        secondaryKeywords: ["online Quran tuition policy", "student terms"],
        canonicalUrl: "https://www.alkahafacademy.com/terms-conditions",
        ogImage: "/images/og-preview.png",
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
      hero_image_url: "/images/alkahaf-logo.png",
      hero_image_alt: "Al Kahaf Academy",
      sections: {},
      seo: {
        seoTitle: "Global Site Chrome",
        metaDescription: "Internal global navigation and footer defaults.",
        focusKeyword: "Al Kahaf Academy",
        secondaryKeywords: [],
        canonicalUrl: "https://www.alkahafacademy.com",
        ogImage: "/images/og-preview.png",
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
    const featuredImageAlt = post.image?.includes("banner-arabic")
      ? "Glowing golden Arabic Quranic calligraphy from Surah Muhammad 47:35 on a dark starry background"
      : post.image?.includes("islamic-academy-hall")
        ? "Grand arched Islamic academy hall lined with wooden Quran rehal stands, bookshelves, and glowing chandeliers"
        : post.image?.includes("online-quran-students")
          ? "Smiling Muslim boy in a white kufi and girl in a pink hijab with headphones learning Quran online on a laptop with a live tutor"
          : `${post.title} — Al Kahaf Academy`;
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
      featuredImageAlt,
    });
    const readability = evaluateReadability({
      entityType: "blog",
      contentMarkdown,
      focusKeyword,
    });

    return {
      id: `blog_${idx + 1}_${slugify(post.slug).slice(0, 24)}`,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content_markdown: contentMarkdown,
      featured_image_url: post.image || "/images/quran-hero.png",
      featured_image_alt: featuredImageAlt,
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
      og_image: post.image || "/images/og-preview.png",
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
