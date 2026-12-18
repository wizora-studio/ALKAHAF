import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import "../globals.css";
import AdminDashboardShell from "./components/AdminDashboardShell";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getSidebarBadges } from "@/services/leads.service";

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
      path: "../../node_modules/@fontsource/poppins/files/poppins-latin-500-normal.woff2",
      weight: "500",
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

export const metadata: Metadata = {
  title: "Al Kahaf Academy — Admin CRM & WhatsApp Inbox",
  description:
    "Lead management, student inquiry tracking, and WhatsApp Business inbox for Al Kahaf Academy.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    return (
      <html
        lang="en"
        className={`${poppins.variable} ${playfair.variable}`}
      >
        <body className="font-sans antialiased bg-[#1a0a05] text-[#FCFBF8] min-h-screen">
          {children}
          <Toaster position="top-right" richColors />
        </body>
      </html>
    );
  }

  let badges = { newLeads: 0, unreadMessages: 0, unreadNotifications: 0 };
  try {
    badges = await getSidebarBadges();
  } catch {
    // Keep layout resilient if DB stats query fails transiently.
  }

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${playfair.variable}`}
    >
      <body className="font-sans antialiased bg-[#FCFBF8] text-[#2D1C13] min-h-screen">
        <AdminDashboardShell admin={admin} badges={badges}>
          {children}
        </AdminDashboardShell>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
