"use client";

import { usePathname } from "next/navigation";
import AdminSidebar, { type SidebarBadges } from "./AdminSidebar";
import { adminHref } from "@/lib/admin-routes";
import type { SafeAdminUser } from "@/lib/crm-types";

interface AdminDashboardShellProps {
  children: React.ReactNode;
  admin: SafeAdminUser;
  badges: SidebarBadges;
}

export default function AdminDashboardShell({
  children,
  admin,
  badges,
}: AdminDashboardShellProps) {
  const pathname = usePathname();
  const isFullViewportTool =
    pathname === adminHref("/builder") ||
    pathname?.startsWith(adminHref("/builder/")) ||
    pathname === adminHref("/workspace") ||
    pathname?.startsWith(adminHref("/workspace/"));

  if (isFullViewportTool) {
    return <div className="min-h-screen bg-[#FCFBF8] text-[#2D1C13]">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FCFBF8] text-[#2D1C13]">
      <AdminSidebar admin={admin} badges={badges} />
      <main className="flex-1 min-w-0 bg-[#FCFBF8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
