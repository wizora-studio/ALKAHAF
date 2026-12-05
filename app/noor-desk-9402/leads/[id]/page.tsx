import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin-auth";
import { getLeadDetails } from "@/services/leads.service";
import LeadDetailClient from "./LeadDetailClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;

  const details = await getLeadDetails(id);
  if (!details) {
    notFound();
  }

  return <LeadDetailClient initialDetails={details} />;
}
