import React from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import DeferredLiveChat from "@/components/ui/deferred-live-chat";
import SmartRouteLoader from "@/components/ui/smart-route-loader";
import MotionProvider from "@/components/providers/motion-provider";
import Script from "next/script";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { OrganizationJsonLd } from "@/components/seo/JsonLd";
import { UltraModeProvider } from "@/components/context/ultra-mode-context";

const playfair = localFont({
  src: "../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-playfair",
  adjustFontFallback: "Times New Roman",
  display: "swap",
});

const poppins = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../../node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--font-poppins",
  display: "swap",
});

import { getPublicGlobalSections } from "@/lib/cms-public";
import { MediaScope } from "@/components/ui/server-image";
import { SiteCmsProvider, VisitorOnly } from "@/components/context/site-cms-context";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL("https://www.alkahafacademy.com"),
    title: {
      default: "Al Kahaf Academy | Online Quran & Islamic Education Worldwide",
      template: "%s | Al Kahaf Academy",
    },
    description:
      "Learn the Quran online with a live 1-on-1 teacher. Tajweed, Hifz and Noorani Qaida for kids and adults, with a free 3-day trial class.",
    keywords: [
      "Al Kahaf Academy",
      "alkahafacademy",
      "Online Quran classes",
      "Online Quran Academy",
      "Learn Quran online",
      "Online Tajweed classes",
      "Online Hifz classes",
      "Noorani Qaida online",
      "Female Quran teacher online",
      "Quranic Arabic online",
      "Islamic studies for kids online",
    ],
    authors: [{ name: "Al Kahaf Academy", url: "https://www.alkahafacademy.com" }],
    creator: "Al Kahaf Academy",
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "https://www.alkahafacademy.com",
      title: "Al Kahaf Academy | Online Quran & Islamic Education Worldwide",
      description:
        "Learn the Quran online with a live 1-on-1 teacher. Tajweed, Hifz and Noorani Qaida for kids and adults, with a free 3-day trial class.",
      siteName: "Al Kahaf Academy",
      images: [
        {
          url: "https://www.alkahafacademy.com/images/og-preview.png",
          secureUrl: "https://www.alkahafacademy.com/images/og-preview.png",
          width: 1200,
          height: 630,
          type: "image/png",
          alt: "Open Holy Quran on a wooden rehal stand with prayer beads beside sunlit arched windows",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Al Kahaf Academy | Online Quran & Islamic Education Worldwide",
      description:
        "Learn the Quran online with a live 1-on-1 teacher. Tajweed, Hifz and Noorani Qaida for kids and adults, with a free 3-day trial class.",
      images: ["https://www.alkahafacademy.com/images/og-preview.png"],
    },
    robots: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
    verification: {
      google: "tuAS_SdU7pnZuwUBr0LQwfqP7Et_c_cVf39FkR8a0lo",
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
        { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: "/favicon.ico",
    },
    manifest: "/site.webmanifest",
    alternates: {
      canonical: "https://www.alkahafacademy.com",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globalSections = await getPublicGlobalSections();

  return (
    <html
      lang="en"
      data-release={process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12)}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#C5A059" />
        <link rel="image_src" href="https://www.alkahafacademy.com/images/og-preview.png" />
        <OrganizationJsonLd />
      </head>
      <body
        className={`${playfair.variable} ${poppins.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-6 focus:py-3 focus:bg-accent focus:text-primary focus:font-bold focus:rounded-xl focus:shadow-2xl"
        >
          Skip to content
        </a>
        <MotionProvider>
          <UltraModeProvider>
            <SiteCmsProvider initialGlobalSections={globalSections}>
              <MediaScope sources={[globalSections.logoUrl, globalSections["footer.logoUrl"]]}>
                {children}
                <VisitorOnly>
                  <SmartRouteLoader />
                  <DeferredLiveChat />
                </VisitorOnly>
              </MediaScope>
            </SiteCmsProvider>
          </UltraModeProvider>
        </MotionProvider>
        <Toaster position="top-center" richColors />
        <VisitorOnly>
            <Analytics />
            <SpeedInsights />
            <Script
              strategy="lazyOnload"
              src="https://www.googletagmanager.com/gtag/js?id=G-9283Z62J9W"
            />
            <Script id="google-analytics" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());

                gtag('config', 'G-9283Z62J9W');
                gtag('config', 'G-V6B9LM38BJ');
              `}
            </Script>
        </VisitorOnly>
      </body>
    </html>
  );
}
