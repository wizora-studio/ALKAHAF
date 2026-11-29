import crypto from "node:crypto";
import type {
  LeadRecord,
  LeadStatus,
  SafeAdminUser,
  WhatsAppConversationRecord,
  WhatsAppMessageRecord,
  WhatsAppMessageStatus,
} from "@/lib/crm-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { extractPhoneDigits, normalizePhoneNumber } from "@/lib/phone";
import { appendLeadActivity } from "@/services/leads.service";
import { createNotification } from "@/services/notifications.service";
import { getWhatsAppApiEnvStatus } from "@/services/settings.service";

export function verifyMetaWebhookChallenge(params: {
  mode: string | null;
  token: string | null;
  challenge: string | null;
}): { ok: true; challenge: string } | { ok: false; status: number; error: string } {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN?.trim();
  if (!verifyToken) {
    return {
      ok: false,
      status: 503,
      error: "WHATSAPP_VERIFY_TOKEN is not configured on the server.",
    };
  }

  if (params.mode !== "subscribe" || !params.token || !params.challenge) {
    return {
      ok: false,
      status: 400,
      error: "Missing or invalid webhook verification parameters.",
    };
  }

  const expectedBuf = Buffer.from(verifyToken, "utf8");
  const providedBuf = Buffer.from(params.token, "utf8");
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { ok: false, status: 403, error: "Verification token mismatch." };
  }

  return { ok: true, challenge: params.challenge };
}

export function verifyMetaWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): { ok: true } | { ok: false; status: number; error: string } {
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim();
  if (!appSecret) {
    return {
      ok: false,
      status: 503,
      error: "WHATSAPP_APP_SECRET is not configured on the server.",
    };
  }

  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return {
      ok: false,
      status: 401,
      error: "Missing or malformed X-Hub-Signature-256 header.",
    };
  }

  const providedHex = signatureHeader.slice("sha256=".length).trim().toLowerCase();
  const expectedHex = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex")
    .toLowerCase();

  try {
    const providedBuf = Buffer.from(providedHex, "hex");
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (
      providedBuf.length === 0 ||
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return { ok: false, status: 401, error: "Invalid webhook HMAC signature." };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 401, error: "Invalid webhook HMAC signature." };
  }
}

interface MetaWebhookContact {
  wa_id?: string;
  profile?: { name?: string };
}

interface MetaWebhookMessage {
  id?: string;
  from?: string;
  timestamp?: string;
  type?: string;
  text?: { body?: string };
  button?: { text?: string };
  interactive?: {
    button_reply?: { title?: string };
    list_reply?: { title?: string };
  };
  image?: { caption?: string };
  video?: { caption?: string };
  document?: { filename?: string; caption?: string };
  audio?: { voice?: boolean };
  location?: { name?: string; address?: string };
  reaction?: { emoji?: string };
}

interface MetaWebhookStatus {
  id?: string;
  status?: string;
  timestamp?: string;
  errors?: Array<{ title?: string; message?: string }>;
}

interface MetaWebhookPayload {
  object?: string;
  entry?: Array<{
    id?: string;
    changes?: Array<{
      field?: string;
      value?: {
        contacts?: MetaWebhookContact[];
        messages?: MetaWebhookMessage[];
        statuses?: MetaWebhookStatus[];
      };
    }>;
  }>;
}

function extractMessageText(msg: MetaWebhookMessage): string {
  const type = msg.type || "text";
  if (type === "text" && msg.text?.body) return msg.text.body;
  if (type === "button" && msg.button?.text) return msg.button.text;
  if (type === "interactive") {
    return (
      msg.interactive?.button_reply?.title ||
      msg.interactive?.list_reply?.title ||
      "[Interactive reply]"
    );
  }
  if (type === "image") {
    return msg.image?.caption ? `[Image] ${msg.image.caption}` : "[Image received]";
  }
  if (type === "video") {
    return msg.video?.caption ? `[Video] ${msg.video.caption}` : "[Video received]";
  }
  if (type === "document") {
    const label = msg.document?.filename || "Document";
    return msg.document?.caption
      ? `[Document: ${label}] ${msg.document.caption}`
      : `[Document: ${label}]`;
  }
  if (type === "audio") {
    return msg.audio?.voice ? "[Voice note received]" : "[Audio message received]";
  }
  if (type === "location") {
    return `[Location: ${msg.location?.name || msg.location?.address || "Shared pin"}]`;
  }
  if (type === "reaction") {
    return `[Reaction: ${msg.reaction?.emoji || ""}]`.trim();
  }
  return `[${type} message]`;
}

function parseMetaTimestamp(raw?: string): string {
  const num = Number(raw);
  if (Number.isFinite(num) && num > 0) {
    return new Date(num * 1000).toISOString();
  }
  return new Date().toISOString();
}

function mapSqliteConversation(
  row: Record<string, unknown>,
): WhatsAppConversationRecord {
  const linkedLead = row.linked_lead_code
    ? {
        id: String(row.lead_id),
        lead_code: String(row.linked_lead_code),
        customer_name: String(row.linked_customer_name),
        status: String(row.linked_status) as LeadStatus,
        topic: row.linked_topic ? String(row.linked_topic) : null,
      }
    : null;

  return {
    id: String(row.id),
    customer_phone: String(row.customer_phone),
    phone_digits: String(row.phone_digits),
    customer_name: row.customer_name ? String(row.customer_name) : null,
    lead_id: row.lead_id ? String(row.lead_id) : null,
    last_message_preview: row.last_message_preview
      ? String(row.last_message_preview)
      : null,
    last_message_at: row.last_message_at ? String(row.last_message_at) : null,
    unread_count: Number(row.unread_count || 0),
    status: row.status === "resolved" ? "resolved" : "open",
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    linked_lead: linkedLead,
  };
}

function mapSqliteMessage(row: Record<string, unknown>): WhatsAppMessageRecord {
  return {
    id: String(row.id),
    conversation_id: String(row.conversation_id),
    lead_id: row.lead_id ? String(row.lead_id) : null,
    wa_message_id: row.wa_message_id ? String(row.wa_message_id) : null,
    direction: row.direction === "outbound" ? "outbound" : "inbound",
    message_type: String(row.message_type || "text"),
    body: String(row.body),
    media_url: row.media_url ? String(row.media_url) : null,
    status: String(row.status) as WhatsAppMessageStatus,
    error_message: row.error_message ? String(row.error_message) : null,
    raw_payload_json: row.raw_payload_json ? String(row.raw_payload_json) : null,
    message_timestamp: String(row.message_timestamp),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

async function findNewestLeadByPhoneDigits(
  phoneDigits: string,
): Promise<LeadRecord | null> {
  if (!phoneDigits) return null;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase
      .from("leads")
      .select("*")
      .eq("phone_digits", phoneDigits)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return data ? (data as LeadRecord) : null;
  }

  const db = getSqliteDb();
  const row = db
    .prepare(
      "SELECT * FROM leads WHERE phone_digits = ? ORDER BY created_at DESC LIMIT 1",
    )
    .get<Record<string, unknown>>(phoneDigits);
  if (!row) return null;
  return {
    id: String(row.id),
    lead_code: String(row.lead_code),
    customer_name: String(row.customer_name),
    phone: String(row.phone),
    phone_digits: String(row.phone_digits),
    email: row.email ? String(row.email) : null,
    country: row.country ? String(row.country) : null,
    city: row.city ? String(row.city) : null,
    topic: row.topic ? String(row.topic) : null,
    message: row.message ? String(row.message) : null,
    source: row.source as LeadRecord["source"],
    status: row.status as LeadRecord["status"],
    assigned_admin_id: row.assigned_admin_id ? String(row.assigned_admin_id) : null,
    last_contacted_at: row.last_contacted_at ? String(row.last_contacted_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

async function messageAlreadyExists(waMessageId: string): Promise<boolean> {
  if (!waMessageId) return false;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase
      .from("whatsapp_messages")
      .select("id")
      .eq("wa_message_id", waMessageId)
      .maybeSingle();
    return Boolean(data);
  }

  const db = getSqliteDb();
  const row = db
    .prepare("SELECT id FROM whatsapp_messages WHERE wa_message_id = ?")
    .get(waMessageId);
  return Boolean(row);
}

async function upsertConversation(params: {
  phoneDigits: string;
  customerPhone: string;
  customerName: string | null;
  leadId: string | null;
  preview: string;
  timestampIso: string;
  incrementUnread: boolean;
}): Promise<WhatsAppConversationRecord> {
  const now = new Date().toISOString();

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data: existing } = await supabase
      .from("whatsapp_conversations")
      .select("*")
      .eq("phone_digits", params.phoneDigits)
      .maybeSingle();

    if (existing) {
      const nextUnread = params.incrementUnread
        ? Number(existing.unread_count || 0) + 1
        : Number(existing.unread_count || 0);
      const { data: updated, error } = await supabase
        .from("whatsapp_conversations")
        .update({
          customer_name: params.customerName || existing.customer_name,
          lead_id: params.leadId || existing.lead_id,
          last_message_preview: params.preview.slice(0, 240),
          last_message_at: params.timestampIso,
          unread_count: nextUnread,
          status: "open",
          updated_at: now,
        })
        .eq("id", existing.id)
        .select("*")
        .single();
      if (error || !updated) {
        throw new Error(error?.message || "Failed updating conversation.");
      }
      return updated as WhatsAppConversationRecord;
    }

    const created: WhatsAppConversationRecord = {
      id: crypto.randomUUID(),
      customer_phone: params.customerPhone,
      phone_digits: params.phoneDigits,
      customer_name: params.customerName,
      lead_id: params.leadId,
      last_message_preview: params.preview.slice(0, 240),
      last_message_at: params.timestampIso,
      unread_count: params.incrementUnread ? 1 : 0,
      status: "open",
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("whatsapp_conversations").insert(created);
    if (error) {
      throw new Error(`Failed creating conversation: ${error.message}`);
    }
    return created;
  }

  const db = getSqliteDb();
  const existing = db
    .prepare("SELECT * FROM whatsapp_conversations WHERE phone_digits = ?")
    .get<Record<string, unknown>>(params.phoneDigits);

  if (existing) {
    const nextUnread = params.incrementUnread
      ? Number(existing.unread_count || 0) + 1
      : Number(existing.unread_count || 0);
    const nextName =
      params.customerName || (existing.customer_name ? String(existing.customer_name) : null);
    const nextLeadId =
      params.leadId || (existing.lead_id ? String(existing.lead_id) : null);

    db.prepare(
      `UPDATE whatsapp_conversations
       SET customer_name = ?, lead_id = ?, last_message_preview = ?, last_message_at = ?, unread_count = ?, status = 'open', updated_at = ?
       WHERE id = ?`,
    ).run(
      nextName,
      nextLeadId,
      params.preview.slice(0, 240),
      params.timestampIso,
      nextUnread,
      now,
      String(existing.id),
    );

    const updated = db
      .prepare("SELECT * FROM whatsapp_conversations WHERE id = ?")
      .get<Record<string, unknown>>(String(existing.id))!;
    return mapSqliteConversation(updated);
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO whatsapp_conversations
     (id, customer_phone, phone_digits, customer_name, lead_id, last_message_preview, last_message_at, unread_count, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`,
  ).run(
    id,
    params.customerPhone,
    params.phoneDigits,
    params.customerName,
    params.leadId,
    params.preview.slice(0, 240),
    params.timestampIso,
    params.incrementUnread ? 1 : 0,
    now,
    now,
  );

  const created = db
    .prepare("SELECT * FROM whatsapp_conversations WHERE id = ?")
    .get<Record<string, unknown>>(id)!;
  return mapSqliteConversation(created);
}

async function updateMessageDeliveryStatus(
  waMessageId: string,
  status: WhatsAppMessageStatus,
  errorMessage: string | null,
): Promise<boolean> {
  if (!waMessageId) return false;
  const now = new Date().toISOString();

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("whatsapp_messages")
      .update({
        status,
        error_message: errorMessage,
        updated_at: now,
      })
      .eq("wa_message_id", waMessageId)
      .select("id");
    return !error && Boolean(data && data.length > 0);
  }

  const db = getSqliteDb();
  const info = db
    .prepare(
      "UPDATE whatsapp_messages SET status = ?, error_message = ?, updated_at = ? WHERE wa_message_id = ?",
    )
    .run(status, errorMessage, now, waMessageId);
  return Number(info.changes) > 0;
}

export interface WebhookIngestionResult {
  processedMessages: number;
  deduplicatedMessages: number;
  updatedStatuses: number;
}

export async function processMetaWebhookPayload(
  rawBody: string,
): Promise<WebhookIngestionResult> {
  const payload = JSON.parse(rawBody) as MetaWebhookPayload;
  let processedMessages = 0;
  let deduplicatedMessages = 0;
  let updatedStatuses = 0;

  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value;
      if (!value) continue;

      const contactNames = new Map<string, string>();
      for (const contact of value.contacts || []) {
        const digits = extractPhoneDigits(contact.wa_id || "");
        const profileName = contact.profile?.name?.trim();
        if (digits && profileName) {
          contactNames.set(digits, profileName);
        }
      }

      // Process delivery / read receipt status updates
      for (const st of value.statuses || []) {
        if (!st.id || !st.status) continue;
        const normalizedStatus = st.status.toLowerCase();
        if (
          normalizedStatus === "sent" ||
          normalizedStatus === "delivered" ||
          normalizedStatus === "read" ||
          normalizedStatus === "failed"
        ) {
          const errText =
            st.errors?.map((e) => e.message || e.title).filter(Boolean).join("; ") ||
            null;
          const updated = await updateMessageDeliveryStatus(
            st.id,
            normalizedStatus,
            errText,
          );
          if (updated) updatedStatuses += 1;
        }
      }

      // Process incoming customer messages idempotently
      for (const msg of value.messages || []) {
        const waMessageId = msg.id?.trim() || "";
        if (waMessageId && (await messageAlreadyExists(waMessageId))) {
          deduplicatedMessages += 1;
          continue;
        }

        const fromDigits = extractPhoneDigits(msg.from || "");
        if (!fromDigits) continue;

        const normalizedFrom = normalizePhoneNumber(`+${fromDigits}`);
        const phoneE164 = normalizedFrom.valid
          ? normalizedFrom.e164
          : `+${fromDigits}`;
        const body = extractMessageText(msg);
        const timestampIso = parseMetaTimestamp(msg.timestamp);
        const matchedLead = await findNewestLeadByPhoneDigits(fromDigits);
        const contactName =
          contactNames.get(fromDigits) || matchedLead?.customer_name || null;

        const conversation = await upsertConversation({
          phoneDigits: fromDigits,
          customerPhone: phoneE164,
          customerName: contactName,
          leadId: matchedLead?.id || null,
          preview: body,
          timestampIso,
          incrementUnread: true,
        });

        const now = new Date().toISOString();
        const messageRecord: WhatsAppMessageRecord = {
          id: crypto.randomUUID(),
          conversation_id: conversation.id,
          lead_id: matchedLead?.id || conversation.lead_id || null,
          wa_message_id: waMessageId || null,
          direction: "inbound",
          message_type: msg.type || "text",
          body,
          media_url: null,
          status: "received",
          error_message: null,
          raw_payload_json: JSON.stringify(msg),
          message_timestamp: timestampIso,
          created_at: now,
          updated_at: now,
        };

        if (getDbBackendMode() === "supabase") {
          const supabase = await getSupabaseAdmin();
          const { error } = await supabase
            .from("whatsapp_messages")
            .insert(messageRecord);
          if (error) {
            if (error.code === "23505") {
              deduplicatedMessages += 1;
              continue;
            }
            throw new Error(`Failed saving WhatsApp message: ${error.message}`);
          }
        } else {
          const db = getSqliteDb();
          try {
            db.prepare(
              `INSERT INTO whatsapp_messages
               (id, conversation_id, lead_id, wa_message_id, direction, message_type, body, media_url, status, error_message, raw_payload_json, message_timestamp, created_at, updated_at)
               VALUES (?, ?, ?, ?, 'inbound', ?, ?, NULL, 'received', NULL, ?, ?, ?, ?)`,
            ).run(
              messageRecord.id,
              messageRecord.conversation_id,
              messageRecord.lead_id,
              messageRecord.wa_message_id,
              messageRecord.message_type,
              messageRecord.body,
              messageRecord.raw_payload_json,
              messageRecord.message_timestamp,
              messageRecord.created_at,
              messageRecord.updated_at,
            );
          } catch (err) {
            const msgText = err instanceof Error ? err.message : "";
            if (msgText.includes("UNIQUE")) {
              deduplicatedMessages += 1;
              continue;
            }
            throw err;
          }
        }

        if (messageRecord.lead_id) {
          await appendLeadActivity({
            leadId: messageRecord.lead_id,
            actorType: "whatsapp",
            actorName: contactName || phoneE164,
            actionType: "whatsapp_inbound",
            description: `Incoming WhatsApp message: "${body.slice(0, 120)}"`,
          });
        }

        await createNotification({
          type: "whatsapp_message",
          title: `WhatsApp message from ${contactName || phoneE164}`,
          message: body.slice(0, 180),
          leadId: messageRecord.lead_id,
          conversationId: conversation.id,
        });

        processedMessages += 1;
      }
    }
  }

  return {
    processedMessages,
    deduplicatedMessages,
    updatedStatuses,
  };
}

export async function listWhatsAppConversations(
  search?: string,
): Promise<WhatsAppConversationRecord[]> {
  const queryText = search?.trim() || "";

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase
      .from("whatsapp_conversations")
      .select(
        "*, leads(id, lead_code, customer_name, status, topic)",
      )
      .order("last_message_at", { ascending: false, nullsFirst: false })
      .limit(100);

    if (queryText) {
      const safe = queryText.replace(/[,%()]/g, "");
      query = query.or(
        `customer_phone.ilike.%${safe}%,phone_digits.ilike.%${safe}%,customer_name.ilike.%${safe}%`,
      );
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data.map((row: Record<string, unknown>) => {
      const linked = row.leads as
        | {
            id: string;
            lead_code: string;
            customer_name: string;
            status: LeadStatus;
            topic: string | null;
          }
        | null;
      return {
        ...(row as unknown as WhatsAppConversationRecord),
        linked_lead: linked || null,
      };
    });
  }

  const db = getSqliteDb();
  let sql = `
    SELECT wc.*, l.lead_code AS linked_lead_code, l.customer_name AS linked_customer_name, l.status AS linked_status, l.topic AS linked_topic
    FROM whatsapp_conversations wc
    LEFT JOIN leads l ON wc.lead_id = l.id
  `;
  const params: string[] = [];

  if (queryText) {
    const pattern = `%${queryText}%`;
    sql += ` WHERE (wc.customer_phone LIKE ? OR wc.phone_digits LIKE ? OR COALESCE(wc.customer_name, '') LIKE ? OR COALESCE(l.lead_code, '') LIKE ?)`;
    params.push(pattern, pattern, pattern, pattern);
  }

  sql += ` ORDER BY COALESCE(wc.last_message_at, wc.created_at) DESC LIMIT 100`;

  const rows = db.prepare(sql).all<Record<string, unknown>>(...params);
  return rows.map(mapSqliteConversation);
}

export async function getWhatsAppConversationDetail(
  conversationId: string,
  markRead = true,
): Promise<{
  conversation: WhatsAppConversationRecord;
  messages: WhatsAppMessageRecord[];
} | null> {
  if (!conversationId) return null;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data: conv, error } = await supabase
      .from("whatsapp_conversations")
      .select("*, leads(id, lead_code, customer_name, status, topic)")
      .eq("id", conversationId)
      .maybeSingle();

    if (error || !conv) return null;

    if (markRead && Number(conv.unread_count || 0) > 0) {
      await supabase
        .from("whatsapp_conversations")
        .update({ unread_count: 0, updated_at: new Date().toISOString() })
        .eq("id", conversationId);
      conv.unread_count = 0;
    }

    const { data: msgs } = await supabase
      .from("whatsapp_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("message_timestamp", { ascending: true });

    const linked = conv.leads as WhatsAppConversationRecord["linked_lead"];
    return {
      conversation: {
        ...(conv as WhatsAppConversationRecord),
        linked_lead: linked || null,
      },
      messages: (msgs || []) as WhatsAppMessageRecord[],
    };
  }

  const db = getSqliteDb();
  const row = db
    .prepare(
      `SELECT wc.*, l.lead_code AS linked_lead_code, l.customer_name AS linked_customer_name, l.status AS linked_status, l.topic AS linked_topic
       FROM whatsapp_conversations wc
       LEFT JOIN leads l ON wc.lead_id = l.id
       WHERE wc.id = ?`,
    )
    .get<Record<string, unknown>>(conversationId);

  if (!row) return null;

  if (markRead && Number(row.unread_count || 0) > 0) {
    db.prepare(
      "UPDATE whatsapp_conversations SET unread_count = 0, updated_at = ? WHERE id = ?",
    ).run(new Date().toISOString(), conversationId);
    row.unread_count = 0;
  }

  const msgRows = db
    .prepare(
      "SELECT * FROM whatsapp_messages WHERE conversation_id = ? ORDER BY message_timestamp ASC",
    )
    .all<Record<string, unknown>>(conversationId);

  return {
    conversation: mapSqliteConversation(row),
    messages: msgRows.map(mapSqliteMessage),
  };
}

export interface SendWhatsAppReplyResult {
  ok: boolean;
  configured: boolean;
  message?: WhatsAppMessageRecord;
  error?: string;
}

export async function sendWhatsAppReply(
  conversationId: string,
  body: string,
  admin: SafeAdminUser,
): Promise<SendWhatsAppReplyResult> {
  const trimmed = String(body || "").trim();
  if (!trimmed) {
    return {
      ok: false,
      configured: true,
      error: "Reply message cannot be empty.",
    };
  }

  const detail = await getWhatsAppConversationDetail(conversationId, false);
  if (!detail) {
    return {
      ok: false,
      configured: true,
      error: "Conversation not found.",
    };
  }

  const envStatus = getWhatsAppApiEnvStatus();
  if (!envStatus.canSendCloudApi) {
    return {
      ok: false,
      configured: false,
      error:
        "Meta WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID) are not configured. Use 'Open WhatsApp' or configure Meta Cloud API in Settings.",
    };
  }

  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
  const endpoint = `https://graph.facebook.com/${envStatus.graphApiVersion}/${phoneNumberId}/messages`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: detail.conversation.phone_digits,
      type: "text",
      text: {
        preview_url: false,
        body: trimmed,
      },
    }),
  });

  const payloadJson = (await response.json().catch(() => ({}))) as {
    messages?: Array<{ id?: string }>;
    error?: { message?: string };
  };

  const now = new Date().toISOString();
  const waMessageId = payloadJson.messages?.[0]?.id || null;
  const isSuccess = response.ok && Boolean(waMessageId);
  const errorText = isSuccess
    ? null
    : payloadJson.error?.message ||
      `Meta WhatsApp API returned HTTP ${response.status}`;

  const outboundRecord: WhatsAppMessageRecord = {
    id: crypto.randomUUID(),
    conversation_id: detail.conversation.id,
    lead_id: detail.conversation.lead_id,
    wa_message_id: waMessageId,
    direction: "outbound",
    message_type: "text",
    body: trimmed,
    media_url: null,
    status: isSuccess ? "sent" : "failed",
    error_message: errorText,
    raw_payload_json: JSON.stringify(payloadJson),
    message_timestamp: now,
    created_at: now,
    updated_at: now,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("whatsapp_messages").insert(outboundRecord);
    if (isSuccess) {
      await supabase
        .from("whatsapp_conversations")
        .update({
          last_message_preview: trimmed.slice(0, 240),
          last_message_at: now,
          updated_at: now,
        })
        .eq("id", detail.conversation.id);
    }
  } else {
    const db = getSqliteDb();
    db.prepare(
      `INSERT INTO whatsapp_messages
       (id, conversation_id, lead_id, wa_message_id, direction, message_type, body, media_url, status, error_message, raw_payload_json, message_timestamp, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'outbound', 'text', ?, NULL, ?, ?, ?, ?, ?, ?)`,
    ).run(
      outboundRecord.id,
      outboundRecord.conversation_id,
      outboundRecord.lead_id,
      outboundRecord.wa_message_id,
      outboundRecord.body,
      outboundRecord.status,
      outboundRecord.error_message,
      outboundRecord.raw_payload_json,
      outboundRecord.message_timestamp,
      outboundRecord.created_at,
      outboundRecord.updated_at,
    );

    if (isSuccess) {
      db.prepare(
        `UPDATE whatsapp_conversations
         SET last_message_preview = ?, last_message_at = ?, updated_at = ?
         WHERE id = ?`,
      ).run(trimmed.slice(0, 240), now, now, detail.conversation.id);
    }
  }

  if (isSuccess && detail.conversation.lead_id) {
    await appendLeadActivity({
      leadId: detail.conversation.lead_id,
      actorType: "admin",
      actorId: admin.id,
      actorName: admin.name,
      actionType: "whatsapp_outbound",
      description: `Sent WhatsApp reply via Cloud API: "${trimmed.slice(0, 100)}"`,
    });
  }

  return {
    ok: isSuccess,
    configured: true,
    message: outboundRecord,
    error: errorText || undefined,
  };
}
