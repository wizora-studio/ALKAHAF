import { requireAdminPage } from "@/lib/admin-auth";
import { listLeads, listLeadTopics } from "@/services/leads.service";
import LeadsClient from "./LeadsClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    status?: string;
    topic?: string;
    dateFrom?: string;
    dateTo?: string;
  }>;
}) {
  await requireAdminPage();
  const params = await searchParams;

  const initialFilters = {
    search: params.search || "",
    status: params.status || "all",
    topic: params.topic || "all",
    dateFrom: params.dateFrom || "",
    dateTo: params.dateTo || "",
  };

  const [leads, topics] = await Promise.all([
    listLeads(initialFilters),
    listLeadTopics(),
  ]);

  return (
    <LeadsClient
      initialLeads={leads}
      topics={topics}
      initialFilters={initialFilters}
    />
  );
}
