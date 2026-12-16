import React from "react";
import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "../globals.css";
import DeferredLiveChat from "@/components/ui/deferred-live-chat";
import MotionProvider from "@/components/providers/motion-provider";
import Script from "next/script";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { OrganizationJsonLd } from "@/components/seo/JsonLd";
import { UltraModeProvider } from "@/components/context/ultra-mode-context";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

import { getPublicGlobalSections, isAuthenticatedBuilderPreview } from "@/lib/cms-public";
import { SiteCmsProvider } from "@/components/context/site-cms-context";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL("https://www.alkahafacademy.com"),
    title: {
      default: "Al Kahaf Academy | Online Quran & Islamic Education Worldwide",
      template: "%s | Al Kahaf Academy",
    },
    description:
      "Al Kahaf Academy, live 1-on-1 online Quran classes (Tajweed, Hifz, Noorani Qaida, Arabic & Islamic Studies) for kids & adults worldwide. Official website: www.alkahafacademy.com.",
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
        "Al Kahaf Academy, online Quran and Islamic education for children and adults, official website: www.alkahafacademy.com. Start with a 3-Day Free Trial!",
      siteName: "Al Kahaf Academy",
      images: [
        {
          url: "https://www.alkahafacademy.com/images/og-preview.jpg",
          secureUrl: "https://www.alkahafacademy.com/images/og-preview.jpg",
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: "Al Kahaf Academy, Online Quran & Islamic Education Worldwide",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Al Kahaf Academy | Online Quran & Islamic Education Worldwide",
      description:
        "Al Kahaf Academy, online Quran and Islamic education for children and adults, official website: www.alkahafacademy.com. Start with a 3-Day Free Trial!",
      images: ["https://www.alkahafacademy.com/images/og-preview.jpg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      google: "tuAS_SdU7pnZuwUBr0LQwfqP7Et_c_cVf39FkR8a0lo",
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
        { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
        { url: "/images/alkahaf-emblem.png", type: "image/png" },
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
  const [isBuilderPreview, globalSections] = await Promise.all([
    isAuthenticatedBuilderPreview(),
    getPublicGlobalSections(),
  ]);

  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#C5A059" />
        <link rel="image_src" href="https://www.alkahafacademy.com/images/og-preview.jpg" />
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
              {children}
              {!isBuilderPreview && <DeferredLiveChat />}
            </SiteCmsProvider>
          </UltraModeProvider>
        </MotionProvider>
        <Toaster position="top-center" richColors />
        {!isBuilderPreview && (
          <>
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
          </>
        )}
      </body>
    </html>
  );
}
