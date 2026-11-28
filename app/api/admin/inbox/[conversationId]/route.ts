import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getWhatsAppConversationDetail } from "@/services/whatsapp.service";

export async function GET(
  request: Request,
  context: { params: Promise<{ conversationId: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { conversationId } = await context.params;
  const { searchParams } = new URL(request.url);
  const markRead = searchParams.get("markRead") !== "false";

  const detail = await getWhatsAppConversationDetail(conversationId, markRead);
  if (!detail) {
    return NextResponse.json(
      { error: "Conversation not found." },
      { status: 404 },
    );
  }

  return NextResponse.json(detail);
}
