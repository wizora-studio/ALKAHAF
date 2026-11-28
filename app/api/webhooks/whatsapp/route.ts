import { NextResponse } from "next/server";
import {
  processMetaWebhookPayload,
  verifyMetaWebhookChallenge,
  verifyMetaWebhookSignature,
} from "@/services/whatsapp.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const verified = verifyMetaWebhookChallenge({ mode, token, challenge });
  if (!verified.ok) {
    return NextResponse.json(
      { error: verified.error },
      { status: verified.status },
    );
  }

  return new Response(verified.challenge, {
    status: 200,
    headers: { "Content-Type": "text/plain" },
  });
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-hub-signature-256");

    const sigCheck = verifyMetaWebhookSignature(rawBody, signature);
    if (!sigCheck.ok) {
      return NextResponse.json(
        { error: sigCheck.error },
        { status: sigCheck.status },
      );
    }

    const result = await processMetaWebhookPayload(rawBody);
    return NextResponse.json({ received: true, ...result }, { status: 200 });
  } catch (err) {
    console.error("POST /api/webhooks/whatsapp error:", err);
    return NextResponse.json(
      { error: "Failed processing WhatsApp webhook payload." },
      { status: 400 },
    );
  }
}
