import React from "react";
import SeoDashboardClient from "@/components/admin/SeoDashboardClient";
import { requireAdminPage } from "@/lib/admin-auth";
import { getTechnicalSeoAudit, listRedirects } from "@/services/seo.service";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  await requireAdminPage();
  const [report, redirects] = await Promise.all([
    getTechnicalSeoAudit(false),
    listRedirects(false),
  ]);

  return <SeoDashboardClient initialReport={report} initialRedirects={redirects} />;
}
