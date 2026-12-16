"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  GraduationCap,
  Mail,
  FileText,
  Paintbrush,
  Image as ImageIcon,
  SearchCheck,
  BookOpen,
  Compass,
} from "lucide-react";
import { toast } from "sonner";
import {
  ADMIN_BASE_PATH,
  ADMIN_LOGIN_PATH,
  adminHref,
} from "@/lib/admin-routes";
import type { SafeAdminUser } from "@/lib/crm-types";

export interface SidebarBadges {
  newLeads: number;
  unreadMessages: number;
  unreadNotifications: number;
}

interface AdminSidebarProps {
  admin: SafeAdminUser;
  badges: SidebarBadges;
}

export default function AdminSidebar({ admin, badges }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out safely");
      router.push(ADMIN_LOGIN_PATH);
      router.refresh();
    } catch {
      toast.error("Failed signing out");
    } finally {
      setLoggingOut(false);
    }
  };

  const primaryItems = [
    {
      href: ADMIN_BASE_PATH,
      label: "Dashboard",
      icon: LayoutDashboard,
      exact: true,
      badge: 0,
    },
    {
      href: adminHref("/leads"),
      label: "Leads",
      icon: Users,
      exact: false,
      badge: badges.newLeads,
    },
    {
      href: adminHref("/inbox"),
      label: "WhatsApp Chats",
      icon: MessageSquare,
      exact: false,
      badge: badges.unreadMessages,
    },
    {
      href: adminHref("/notifications"),
      label: "Notifications",
      icon: Bell,
      exact: false,
      badge: badges.unreadNotifications,
    },
    {
      href: adminHref("/settings"),
      label: "Settings",
      icon: Settings,
      exact: false,
      badge: 0,
    },
  ];

  const cmsAndSeoItems = [
    {
      href: adminHref("/workspace"),
      label: "Entry Hub",
      icon: Compass,
    },
    {
      href: adminHref("/builder"),
      label: "Visual Page Builder",
      icon: Paintbrush,
    },
    {
      href: adminHref("/blogs"),
      label: "Blog Management",
      icon: BookOpen,
    },
    {
      href: adminHref("/media"),
      label: "Media Library",
      icon: ImageIcon,
    },
    {
      href: adminHref("/seo"),
      label: "Technical SEO",
      icon: SearchCheck,
    },
  ];

  const legacyAcademyItems = [
    {
      href: adminHref("/enrollments"),
      label: "Enrollments",
      icon: GraduationCap,
    },
    {
      href: adminHref("/contacts"),
      label: "Contact Forms",
      icon: FileText,
    },
    {
      href: adminHref("/newsletter"),
      label: "Newsletter",
      icon: Mail,
    },
  ];

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#1a0a05] text-[#F5EFE6]">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-[#341d14] flex items-center justify-between">
        <Link href={ADMIN_BASE_PATH} className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 rounded-xl bg-[#FCFBF8] p-1.5 shadow-sm shrink-0 overflow-hidden">
            <Image
              src="/images/alkahaf-emblem.webp"
              alt="Al Kahaf Academy"
              width={256}
              height={256}
              sizes="40px"
              className="object-contain w-full h-full"
            />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-base font-bold tracking-tight text-[#FCFBF8] truncate">
              Al Kahaf Academy
            </p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-[#C5A059]">
              Admin & Lead CRM
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#D5C9BC] hover:text-white hover:bg-white/10"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Primary CRM Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#9D8D7F]">
            Lead Management
          </p>
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-[#C5A059] text-[#1a0a05] font-semibold shadow-sm"
                    : "text-[#E5DCD2] hover:text-white hover:bg-white/8"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? "text-[#1a0a05]" : "text-[#C5A059]"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold ${
                      active
                        ? "bg-[#1a0a05] text-[#FCFBF8]"
                        : "bg-[#C5A059]/20 text-[#E7C888] border border-[#C5A059]/40"
                    }`}
                  >
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* CMS, Blog & SEO Tools */}
        <div className="space-y-1 pt-2 border-t border-[#341d14]">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#9D8D7F]">
            Builder, Blog &amp; SEO
          </p>
          {cmsAndSeoItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-[#C5A059] text-[#1a0a05] font-semibold shadow-sm"
                    : "text-[#E5DCD2] hover:text-white hover:bg-white/8"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[#1a0a05]" : "text-[#C5A059]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Academy Records Section */}
        <div className="space-y-1 pt-2 border-t border-[#341d14]">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#9D8D7F]">
            Academy Records
          </p>
          {legacyAcademyItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  active
                    ? "bg-white/12 text-[#C5A059] font-semibold"
                    : "text-[#BBAE9F] hover:text-white hover:bg-white/6"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#C5A059]/80" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer / User & Logout */}
      <div className="p-4 border-t border-[#341d14] space-y-2.5 bg-[#150804]/60">
        <div className="px-2 py-1">
          <p className="text-xs font-semibold text-[#FCFBF8] truncate">
            {admin.name}
          </p>
          <p className="text-[11px] text-[#9D8D7F] truncate">{admin.email}</p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#D5C9BC] hover:text-white hover:bg-white/8 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#C5A059]" />
          <span>View Public Website</span>
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={loggingOut}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-300 hover:text-white hover:bg-red-500/20 border border-red-400/20 transition-colors cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-4 h-4" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#1a0a05] text-[#FCFBF8] border-b border-[#341d14] shadow-sm">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-1 rounded-lg hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5 text-[#C5A059]" />
          </button>
          <span className="font-serif text-base font-bold tracking-tight">
            Al Kahaf Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          {badges.unreadNotifications > 0 && (
            <Link
              href={adminHref("/notifications")}
              className="relative p-2 rounded-lg bg-white/10 text-[#C5A059]"
              aria-label="Unread notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#C5A059] text-[#1a0a05] text-[10px] font-bold flex items-center justify-center">
                {badges.unreadNotifications}
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarBody}
          </div>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-[#341d14] sticky top-0 h-screen">
        {sidebarBody}
      </aside>
    </>
  );
}
