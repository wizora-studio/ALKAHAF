import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { sendWhatsAppReply } from "@/services/whatsapp.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ conversationId: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { conversationId } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    message?: string;
    body?: string;
  } | null;

  const messageText = String(body?.message ?? body?.body ?? "").trim();
  if (!messageText) {
    return NextResponse.json(
      { error: "Reply message cannot be empty." },
      { status: 400 },
    );
  }

  const result = await sendWhatsAppReply(conversationId, messageText, auth.admin);
  if (!result.configured) {
    return NextResponse.json(
      { error: result.error, configured: false },
      { status: 503 },
    );
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error || "Meta WhatsApp API failed to send reply.",
        message: result.message,
      },
      { status: result.error === "Conversation not found." ? 404 : 502 },
    );
  }

  return NextResponse.json({ ok: true, message: result.message }, { status: 200 });
}
