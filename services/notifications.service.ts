import crypto from "node:crypto";
import { Resend } from "resend";
import type { LeadRecord, NotificationRecord } from "@/lib/crm-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import { extractPhoneDigits } from "@/lib/phone";
import { getCrmSettings, getWhatsAppApiEnvStatus } from "@/services/settings.service";

export interface CreateNotificationInput {
  type: "new_lead" | "whatsapp_message" | "system";
  title: string;
  message: string;
  leadId?: string | null;
  conversationId?: string | null;
}

function mapSqliteNotification(row: Record<string, unknown>): NotificationRecord {
  return {
    id: String(row.id),
    type:
      row.type === "whatsapp_message" || row.type === "system"
        ? row.type
        : "new_lead",
    title: String(row.title),
    message: String(row.message),
    lead_id: row.lead_id ? String(row.lead_id) : null,
    conversation_id: row.conversation_id ? String(row.conversation_id) : null,
    is_read: Boolean(Number(row.is_read)),
    read_at: row.read_at ? String(row.read_at) : null,
    created_at: String(row.created_at),
  };
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<NotificationRecord> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const record: NotificationRecord = {
    id,
    type: input.type,
    title: input.title,
    message: input.message,
    lead_id: input.leadId || null,
    conversation_id: input.conversationId || null,
    is_read: false,
    read_at: null,
    created_at: now,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.from("notifications").insert(record);
    if (error) {
      throw new Error(`Failed creating notification: ${error.message}`);
    }
    return record;
  }

  const db = getSqliteDb();
  db.prepare(
    `INSERT INTO notifications
     (id, type, title, message, lead_id, conversation_id, is_read, read_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, NULL, ?)`,
  ).run(
    record.id,
    record.type,
    record.title,
    record.message,
    record.lead_id,
    record.conversation_id,
    record.created_at,
  );
  return record;
}

export async function listNotifications(options?: {
  unreadOnly?: boolean;
  limit?: number;
}): Promise<NotificationRecord[]> {
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 200);
  const unreadOnly = Boolean(options?.unreadOnly);

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (unreadOnly) {
      query = query.eq("is_read", false);
    }
    const { data, error } = await query;
    if (error || !data) return [];
    return data.map((row: Record<string, unknown>) => ({
      ...row,
      is_read: Boolean(row.is_read),
    })) as NotificationRecord[];
  }

  const db = getSqliteDb();
  const rows = unreadOnly
    ? db
        .prepare(
          "SELECT * FROM notifications WHERE is_read = 0 ORDER BY created_at DESC LIMIT ?",
        )
        .all<Record<string, unknown>>(limit)
    : db
        .prepare(
          "SELECT * FROM notifications ORDER BY created_at DESC LIMIT ?",
        )
        .all<Record<string, unknown>>(limit);

  return rows.map(mapSqliteNotification);
}

export async function getUnreadNotificationsCount(): Promise<number> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false);
    if (error) return 0;
    return count || 0;
  }

  const db = getSqliteDb();
  const row = db
    .prepare("SELECT COUNT(*) as count FROM notifications WHERE is_read = 0")
    .get<{ count: number }>();
  return Number(row?.count || 0);
}

export async function markNotificationRead(id: string): Promise<void> {
  const now = new Date().toISOString();
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase
      .from("notifications")
      .update({ is_read: true, read_at: now })
      .eq("id", id);
    return;
  }

  const db = getSqliteDb();
  db.prepare("UPDATE notifications SET is_read = 1, read_at = ? WHERE id = ?").run(
    now,
    id,
  );
}

export async function markAllNotificationsRead(): Promise<void> {
  const now = new Date().toISOString();
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase
      .from("notifications")
      .update({ is_read: true, read_at: now })
      .eq("is_read", false);
    return;
  }

  const db = getSqliteDb();
  db.prepare(
    "UPDATE notifications SET is_read = 1, read_at = ? WHERE is_read = 0",
  ).run(now);
}

export interface LeadNotificationDispatchResult {
  inAppCreated: boolean;
  emailStatus: "sent" | "disabled" | "not_configured" | "failed";
  ownerWhatsAppStatus: "sent" | "disabled" | "not_configured" | "failed";
}

export async function dispatchNewLeadNotifications(
  lead: LeadRecord,
): Promise<LeadNotificationDispatchResult> {
  const settings = await getCrmSettings();
  const result: LeadNotificationDispatchResult = {
    inAppCreated: false,
    emailStatus: "disabled",
    ownerWhatsAppStatus: "disabled",
  };

  if (settings.notify_in_app) {
    await createNotification({
      type: "new_lead",
      title: `New Website Lead: ${lead.customer_name}`,
      message: `${lead.lead_code} • ${lead.phone} • ${lead.topic || "General Inquiry"} (${lead.source})`,
      leadId: lead.id,
    });
    result.inAppCreated = true;
  }

  // Optional Email Notification via Resend
  if (settings.notify_email && settings.notify_email_address) {
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (!resendKey) {
      result.emailStatus = "not_configured";
    } else {
      try {
        const resend = new Resend(resendKey);
        await resend.emails.send({
          from: "Al Kahaf Academy CRM <onboarding@resend.dev>",
          to: [settings.notify_email_address],
          subject: `New Lead ${lead.lead_code}: ${lead.customer_name}`,
          html: `
            <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #EAE3D6; border-radius: 12px;">
              <h2 style="color: #2D1C13; margin-top: 0;">New Website Lead Received</h2>
              <p><strong>Lead Reference:</strong> ${lead.lead_code}</p>
              <p><strong>Name:</strong> ${lead.customer_name}</p>
              <p><strong>Phone:</strong> ${lead.phone}</p>
              <p><strong>Topic:</strong> ${lead.topic || "Not specified"}</p>
              <p><strong>Source:</strong> ${lead.source}</p>
              <p><strong>Status:</strong> ${lead.status}</p>
            </div>
          `,
        });
        result.emailStatus = "sent";
      } catch (err) {
        console.error("Failed sending lead email notification:", err);
        result.emailStatus = "failed";
      }
    }
  }

  // Optional Owner WhatsApp Notification via Official Meta Cloud API ONLY
  if (settings.notify_owner_whatsapp && settings.owner_whatsapp_number) {
    const waEnv = getWhatsAppApiEnvStatus();
    if (!waEnv.canSendCloudApi) {
      result.ownerWhatsAppStatus = "not_configured";
    } else {
      try {
        const toDigits = extractPhoneDigits(settings.owner_whatsapp_number);
        const token = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
        const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
        const response = await fetch(
          `https://graph.facebook.com/${waEnv.graphApiVersion}/${phoneNumberId}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              recipient_type: "individual",
              to: toDigits,
              type: "text",
              text: {
                body: `Al Kahaf Academy CRM - New Lead ${lead.lead_code}\nName: ${lead.customer_name}\nPhone: ${lead.phone}\nTopic: ${lead.topic || "General Inquiry"}`,
              },
            }),
          },
        );
        result.ownerWhatsAppStatus = response.ok ? "sent" : "failed";
      } catch (err) {
        console.error("Failed sending owner WhatsApp notification:", err);
        result.ownerWhatsAppStatus = "failed";
      }
    }
  }

  return result;
}
