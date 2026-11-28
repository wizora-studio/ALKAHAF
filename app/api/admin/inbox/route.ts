import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getWhatsAppApiEnvStatus } from "@/services/settings.service";
import { listWhatsAppConversations } from "@/services/whatsapp.service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const conversations = await listWhatsAppConversations(search);
    const unreadTotal = conversations.reduce(
      (acc, conv) => acc + Number(conv.unread_count || 0),
      0,
    );

    return NextResponse.json({
      conversations,
      unreadTotal,
      envStatus: getWhatsAppApiEnvStatus(),
    });
  } catch (err) {
    console.error("GET /api/admin/inbox error:", err);
    return NextResponse.json(
      { error: "Failed loading WhatsApp inbox conversations." },
      { status: 500 },
    );
  }
}
