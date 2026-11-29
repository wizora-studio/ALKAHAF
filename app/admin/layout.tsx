import type { Metadata } from "next";
import { Inter, Poppins, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "../globals.css";
import AdminDashboardShell from "./components/AdminDashboardShell";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getDashboardStats } from "@/services/leads.service";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
        className={`${inter.variable} ${poppins.variable} ${playfair.variable}`}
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
    const stats = await getDashboardStats();
    badges = {
      newLeads: stats.newLeads,
      unreadMessages: stats.unreadWhatsAppMessages,
      unreadNotifications: stats.unreadNotifications,
    };
  } catch {
    // Keep layout resilient if DB stats query fails transiently.
  }

  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} ${playfair.variable}`}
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
