import { requireAdminPage } from "@/lib/admin-auth";
import { listLeads } from "@/services/leads.service";
import { getWhatsAppApiEnvStatus } from "@/services/settings.service";
import {
  getWhatsAppConversationDetail,
  listWhatsAppConversations,
} from "@/services/whatsapp.service";
import InboxClient from "./InboxClient";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ conversation?: string; lead?: string }>;
}) {
  await requireAdminPage();
  const params = await searchParams;

  const [leads, conversations, preloadedDetail, envStatus] = await Promise.all([
    listLeads({ limit: 100, includeMessage: false }),
    listWhatsAppConversations(),
    params.conversation
      ? getWhatsAppConversationDetail(params.conversation, true)
      : Promise.resolve(null),
    Promise.resolve(getWhatsAppApiEnvStatus()),
  ]);

  const selectedConvId = params.conversation || conversations[0]?.id || null;
  const initialDetail =
    preloadedDetail ??
    (selectedConvId && !params.conversation
      ? await getWhatsAppConversationDetail(selectedConvId, true)
      : null);

  return (
    <InboxClient
      initialLeads={leads}
      initialSelectedLeadId={params.lead || leads[0]?.id || null}
      initialConversations={conversations}
      initialDetail={initialDetail}
      envStatus={envStatus}
    />
  );
}
