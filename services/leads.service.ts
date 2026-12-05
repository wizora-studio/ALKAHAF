import crypto from "node:crypto";
import { cache } from "react";
import {
  LEAD_SOURCES,
  LEAD_STATUSES,
  type DashboardStats,
  type LeadActivityRecord,
  type LeadNoteRecord,
  type LeadRecord,
  type LeadSource,
  type LeadStatus,
  type NotificationRecord,
  type SafeAdminUser,
  type WhatsAppConversationRecord,
  type WhatsAppMessageRecord,
} from "@/lib/crm-types";
import { getDbBackendMode, getSupabaseAdmin } from "@/lib/db/backend";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import {
  buildBusinessWhatsAppUrl,
  normalizePhoneNumber,
} from "@/lib/phone";
import {
  dispatchNewLeadNotifications,
  listNotifications,
  type LeadNotificationDispatchResult,
} from "@/services/notifications.service";
import { getPublicBusinessWhatsAppNumber } from "@/services/settings.service";

const DEFAULT_ACADEMY_TOPICS = [
  "Free Trial Assessment",
  "Online Quran & Tajweed",
  "Kids Hifz / Nazra",
  "Admission & Fee Structure",
  "Islamic Studies & Arabic",
  "Other Inquiry",
];

function generateRandomCodeSuffix(length = 4): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i += 1) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export function generateLeadCodeCandidate(now = new Date()): string {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  return `AKA-${yy}${mm}${dd}-${generateRandomCodeSuffix(4)}`;
}

function mapSqliteLead(row: Record<string, unknown>): LeadRecord {
  const source = LEAD_SOURCES.includes(row.source as LeadSource)
    ? (row.source as LeadSource)
    : "Website";
  const status = LEAD_STATUSES.includes(row.status as LeadStatus)
    ? (row.status as LeadStatus)
    : "New";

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
    source,
    status,
    assigned_admin_id: row.assigned_admin_id ? String(row.assigned_admin_id) : null,
    last_contacted_at: row.last_contacted_at ? String(row.last_contacted_at) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapSqliteNote(row: Record<string, unknown>): LeadNoteRecord {
  return {
    id: String(row.id),
    lead_id: String(row.lead_id),
    author_id: row.author_id ? String(row.author_id) : null,
    author_name: String(row.author_name),
    content: String(row.content),
    created_at: String(row.created_at),
  };
}

function mapSqliteActivity(row: Record<string, unknown>): LeadActivityRecord {
  const actorType = row.actor_type;
  return {
    id: String(row.id),
    lead_id: String(row.lead_id),
    actor_type:
      actorType === "admin" || actorType === "visitor" || actorType === "whatsapp"
        ? actorType
        : "system",
    actor_id: row.actor_id ? String(row.actor_id) : null,
    actor_name: String(row.actor_name),
    action_type: String(row.action_type),
    description: String(row.description),
    metadata_json: row.metadata_json ? String(row.metadata_json) : null,
    created_at: String(row.created_at),
  };
}

export interface CreateLeadInput {
  customerName: string;
  phone: string;
  topic?: string | null;
  message?: string | null;
  email?: string | null;
  country?: string | null;
  city?: string | null;
  source?: LeadSource;
}

export interface CreateLeadResult {
  lead: LeadRecord;
  whatsappUrl: string;
  businessWhatsAppNumber: string;
  notifications: LeadNotificationDispatchResult;
}

export async function appendLeadActivity(params: {
  leadId: string;
  actorType: "system" | "admin" | "visitor" | "whatsapp";
  actorId?: string | null;
  actorName: string;
  actionType: string;
  description: string;
  metadata?: Record<string, unknown>;
}): Promise<LeadActivityRecord> {
  const record: LeadActivityRecord = {
    id: crypto.randomUUID(),
    lead_id: params.leadId,
    actor_type: params.actorType,
    actor_id: params.actorId || null,
    actor_name: params.actorName,
    action_type: params.actionType,
    description: params.description,
    metadata_json: params.metadata ? JSON.stringify(params.metadata) : null,
    created_at: new Date().toISOString(),
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase.from("lead_activities").insert(record);
    return record;
  }

  const db = getSqliteDb();
  db.prepare(
    `INSERT INTO lead_activities
     (id, lead_id, actor_type, actor_id, actor_name, action_type, description, metadata_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    record.id,
    record.lead_id,
    record.actor_type,
    record.actor_id,
    record.actor_name,
    record.action_type,
    record.description,
    record.metadata_json,
    record.created_at,
  );
  return record;
}

async function generateUniqueLeadCode(): Promise<string> {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = generateLeadCodeCandidate();
    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const { data } = await supabase
        .from("leads")
        .select("id")
        .eq("lead_code", candidate)
        .maybeSingle();
      if (!data) return candidate;
    } else {
      const db = getSqliteDb();
      const existing = db
        .prepare("SELECT id FROM leads WHERE lead_code = ?")
        .get(candidate);
      if (!existing) return candidate;
    }
  }
  return `AKA-${Date.now().toString(36).toUpperCase()}`;
}

async function linkExistingWhatsAppConversationsToLead(
  phoneDigits: string,
  leadId: string,
): Promise<void> {
  if (!phoneDigits) return;
  const now = new Date().toISOString();

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    await supabase
      .from("whatsapp_conversations")
      .update({ lead_id: leadId, updated_at: now })
      .eq("phone_digits", phoneDigits)
      .is("lead_id", null);
    return;
  }

  const db = getSqliteDb();
  const conv = db
    .prepare(
      "SELECT id FROM whatsapp_conversations WHERE phone_digits = ? AND lead_id IS NULL",
    )
    .get<{ id: string }>(phoneDigits);
  if (conv) {
    db.prepare(
      "UPDATE whatsapp_conversations SET lead_id = ?, updated_at = ? WHERE id = ?",
    ).run(leadId, now, conv.id);
    db.prepare(
      "UPDATE whatsapp_messages SET lead_id = ?, updated_at = ? WHERE conversation_id = ? AND lead_id IS NULL",
    ).run(leadId, now, conv.id);
  }
}

export async function createLead(
  input: CreateLeadInput,
): Promise<CreateLeadResult> {
  const customerName = String(input.customerName || "").trim();
  if (customerName.length < 2 || customerName.length > 120) {
    throw new Error("Please enter a valid full name (at least 2 characters).");
  }

  const normalizedPhone = normalizePhoneNumber(input.phone);
  if (!normalizedPhone.valid) {
    throw new Error(normalizedPhone.error || "Please enter a valid phone number.");
  }

  const topic = input.topic?.trim() ? input.topic.trim().slice(0, 140) : null;
  const message = input.message?.trim() ? input.message.trim().slice(0, 2000) : null;
  const email = input.email?.trim() ? input.email.trim().slice(0, 160) : null;
  const country = input.country?.trim() ? input.country.trim().slice(0, 100) : null;
  const city = input.city?.trim() ? input.city.trim().slice(0, 100) : null;
  const source: LeadSource =
    input.source && LEAD_SOURCES.includes(input.source)
      ? input.source
      : "Website";

  const leadCode = await generateUniqueLeadCode();
  const now = new Date().toISOString();
  const lead: LeadRecord = {
    id: crypto.randomUUID(),
    lead_code: leadCode,
    customer_name: customerName,
    phone: normalizedPhone.e164,
    phone_digits: normalizedPhone.digits,
    email,
    country,
    city,
    topic,
    message,
    source,
    status: "New",
    assigned_admin_id: null,
    last_contacted_at: null,
    created_at: now,
    updated_at: now,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.from("leads").insert(lead);
    if (error) {
      throw new Error(`Failed saving lead: ${error.message}`);
    }
  } else {
    const db = getSqliteDb();
    db.prepare(
      `INSERT INTO leads
       (id, lead_code, customer_name, phone, phone_digits, email, country, city, topic, message, source, status, assigned_admin_id, last_contacted_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', NULL, NULL, ?, ?)`,
    ).run(
      lead.id,
      lead.lead_code,
      lead.customer_name,
      lead.phone,
      lead.phone_digits,
      lead.email,
      lead.country,
      lead.city,
      lead.topic,
      lead.message,
      lead.source,
      lead.created_at,
      lead.updated_at,
    );
  }

  await linkExistingWhatsAppConversationsToLead(lead.phone_digits, lead.id);

  await appendLeadActivity({
    leadId: lead.id,
    actorType: source === "Manual" ? "admin" : "visitor",
    actorName: lead.customer_name,
    actionType: "lead_created",
    description: `Lead ${lead.lead_code} submitted via ${lead.source}${lead.topic ? ` (${lead.topic})` : ""}.`,
  });

  const notifications = await dispatchNewLeadNotifications(lead);
  const businessWhatsAppNumber = await getPublicBusinessWhatsAppNumber();
  const whatsappUrl = buildBusinessWhatsAppUrl({
    businessWhatsAppNumber,
    customerName: lead.customer_name,
    customerPhone: lead.phone,
    topic: lead.topic,
    leadCode: lead.lead_code,
  });

  return {
    lead,
    whatsappUrl,
    businessWhatsAppNumber,
    notifications,
  };
}

export interface LeadFilterOptions {
  search?: string;
  status?: string;
  topic?: string;
  source?: string;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  includeMessage?: boolean;
}

const LEAD_LIST_COLUMNS =
  "id, lead_code, customer_name, phone, phone_digits, email, country, city, topic, source, status, assigned_admin_id, last_contacted_at, created_at, updated_at";

export function extractLeadTopicsFromRows(rows: Pick<LeadRecord, "topic">[]): string[] {
  const topicSet = new Set<string>(DEFAULT_ACADEMY_TOPICS);
  for (const row of rows) {
    if (row.topic && String(row.topic).trim()) {
      topicSet.add(String(row.topic).trim());
    }
  }
  return Array.from(topicSet);
}

export async function listLeads(
  filters: LeadFilterOptions = {},
): Promise<LeadRecord[]> {
  const limit = Math.min(Math.max(filters.limit ?? 200, 1), 500);
  const selectColumns = filters.includeMessage === false ? LEAD_LIST_COLUMNS : "*";
  const search = filters.search?.trim() || "";
  const status =
    filters.status &&
    filters.status !== "all" &&
    LEAD_STATUSES.includes(filters.status as LeadStatus)
      ? (filters.status as LeadStatus)
      : undefined;
  const topic =
    filters.topic && filters.topic !== "all" ? filters.topic.trim() : undefined;
  const source =
    filters.source &&
    filters.source !== "all" &&
    LEAD_SOURCES.includes(filters.source as LeadSource)
      ? (filters.source as LeadSource)
      : undefined;
  const dateFrom = filters.dateFrom?.trim() || undefined;
  const dateTo = filters.dateTo?.trim() || undefined;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    let query = supabase
      .from("leads")
      .select(selectColumns)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (status) query = query.eq("status", status);
    if (topic) query = query.eq("topic", topic);
    if (source) query = query.eq("source", source);
    if (dateFrom) query = query.gte("created_at", `${dateFrom}T00:00:00.000Z`);
    if (dateTo) query = query.lte("created_at", `${dateTo}T23:59:59.999Z`);
    if (search) {
      const safe = search.replace(/[,%()]/g, "");
      query = query.or(
        `customer_name.ilike.%${safe}%,phone.ilike.%${safe}%,phone_digits.ilike.%${safe}%,lead_code.ilike.%${safe}%,topic.ilike.%${safe}%`,
      );
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return (data as unknown as Record<string, unknown>[]).map((row) => ({
      ...(row as unknown as LeadRecord),
      message: row.message ? String(row.message) : null,
    }));
  }

  const db = getSqliteDb();
  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (status) {
    clauses.push("status = ?");
    params.push(status);
  }
  if (topic) {
    clauses.push("topic = ?");
    params.push(topic);
  }
  if (source) {
    clauses.push("source = ?");
    params.push(source);
  }
  if (dateFrom) {
    clauses.push("created_at >= ?");
    params.push(`${dateFrom}T00:00:00.000Z`);
  }
  if (dateTo) {
    clauses.push("created_at <= ?");
    params.push(`${dateTo}T23:59:59.999Z`);
  }
  if (search) {
    const pattern = `%${search}%`;
    clauses.push(
      "(customer_name LIKE ? OR phone LIKE ? OR phone_digits LIKE ? OR lead_code LIKE ? OR COALESCE(topic, '') LIKE ?)",
    );
    params.push(pattern, pattern, pattern, pattern, pattern);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT ${selectColumns} FROM leads ${whereSql} ORDER BY created_at DESC LIMIT ?`,
    )
    .all<Record<string, unknown>>(...params, limit);

  return rows.map(mapSqliteLead);
}

export async function listLeadTopics(): Promise<string[]> {
  const topicSet = new Set<string>(DEFAULT_ACADEMY_TOPICS);

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data } = await supabase
      .from("leads")
      .select("topic")
      .not("topic", "is", null)
      .limit(300);
    for (const row of data || []) {
      if (row.topic && String(row.topic).trim()) {
        topicSet.add(String(row.topic).trim());
      }
    }
    return Array.from(topicSet);
  }

  const db = getSqliteDb();
  const rows = db
    .prepare(
      "SELECT DISTINCT topic FROM leads WHERE topic IS NOT NULL AND TRIM(topic) != '' ORDER BY topic ASC",
    )
    .all<{ topic: string }>();
  for (const row of rows) {
    topicSet.add(String(row.topic).trim());
  }
  return Array.from(topicSet);
}

export interface LeadDetailsBundle {
  lead: LeadRecord;
  notes: LeadNoteRecord[];
  activities: LeadActivityRecord[];
  conversation: WhatsAppConversationRecord | null;
  recentMessages: WhatsAppMessageRecord[];
}

export async function getLeadById(id: string): Promise<LeadRecord | null> {
  if (!id) return null;
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) return null;
    return data as LeadRecord;
  }

  const db = getSqliteDb();
  const row = db
    .prepare("SELECT * FROM leads WHERE id = ?")
    .get<Record<string, unknown>>(id);
  return row ? mapSqliteLead(row) : null;
}

export async function getLeadDetails(
  id: string,
): Promise<LeadDetailsBundle | null> {
  const lead = await getLeadById(id);
  if (!lead) return null;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const [notesRes, activitiesRes, convRes] = await Promise.all([
      supabase
        .from("lead_notes")
        .select("*")
        .eq("lead_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("lead_activities")
        .select("*")
        .eq("lead_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("whatsapp_conversations")
        .select("*")
        .or(`lead_id.eq.${id},phone_digits.eq.${lead.phone_digits}`)
        .limit(1)
        .maybeSingle(),
    ]);

    let recentMessages: WhatsAppMessageRecord[] = [];
    const conversation = convRes.data
      ? (convRes.data as WhatsAppConversationRecord)
      : null;

    if (conversation) {
      const msgRes = await supabase
        .from("whatsapp_messages")
        .select("*")
        .eq("conversation_id", conversation.id)
        .order("message_timestamp", { ascending: true })
        .limit(30);
      recentMessages = (msgRes.data || []) as WhatsAppMessageRecord[];
    }

    return {
      lead,
      notes: (notesRes.data || []) as LeadNoteRecord[],
      activities: (activitiesRes.data || []) as LeadActivityRecord[],
      conversation,
      recentMessages,
    };
  }

  const db = getSqliteDb();
  const notes = db
    .prepare("SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC")
    .all<Record<string, unknown>>(id)
    .map(mapSqliteNote);

  const activities = db
    .prepare(
      "SELECT * FROM lead_activities WHERE lead_id = ? ORDER BY created_at DESC",
    )
    .all<Record<string, unknown>>(id)
    .map(mapSqliteActivity);

  const convRow = db
    .prepare(
      "SELECT * FROM whatsapp_conversations WHERE lead_id = ? OR phone_digits = ? LIMIT 1",
    )
    .get<Record<string, unknown>>(id, lead.phone_digits);

  let conversation: WhatsAppConversationRecord | null = null;
  let recentMessages: WhatsAppMessageRecord[] = [];

  if (convRow) {
    conversation = {
      id: String(convRow.id),
      customer_phone: String(convRow.customer_phone),
      phone_digits: String(convRow.phone_digits),
      customer_name: convRow.customer_name ? String(convRow.customer_name) : null,
      lead_id: convRow.lead_id ? String(convRow.lead_id) : null,
      last_message_preview: convRow.last_message_preview
        ? String(convRow.last_message_preview)
        : null,
      last_message_at: convRow.last_message_at
        ? String(convRow.last_message_at)
        : null,
      unread_count: Number(convRow.unread_count || 0),
      status: convRow.status === "resolved" ? "resolved" : "open",
      created_at: String(convRow.created_at),
      updated_at: String(convRow.updated_at),
    };

    const msgRows = db
      .prepare(
        "SELECT * FROM whatsapp_messages WHERE conversation_id = ? ORDER BY message_timestamp ASC LIMIT 30",
      )
      .all<Record<string, unknown>>(conversation.id);

    recentMessages = msgRows.map((m) => ({
      id: String(m.id),
      conversation_id: String(m.conversation_id),
      lead_id: m.lead_id ? String(m.lead_id) : null,
      wa_message_id: m.wa_message_id ? String(m.wa_message_id) : null,
      direction: m.direction === "outbound" ? "outbound" : "inbound",
      message_type: String(m.message_type || "text"),
      body: String(m.body),
      media_url: m.media_url ? String(m.media_url) : null,
      status: String(m.status) as WhatsAppMessageRecord["status"],
      error_message: m.error_message ? String(m.error_message) : null,
      raw_payload_json: m.raw_payload_json ? String(m.raw_payload_json) : null,
      message_timestamp: String(m.message_timestamp),
      created_at: String(m.created_at),
      updated_at: String(m.updated_at),
    }));
  }

  return {
    lead,
    notes,
    activities,
    conversation,
    recentMessages,
  };
}

export async function updateLeadStatus(
  leadId: string,
  nextStatus: LeadStatus,
  admin: SafeAdminUser,
): Promise<LeadRecord> {
  if (!LEAD_STATUSES.includes(nextStatus)) {
    throw new Error(`Invalid status "${nextStatus}".`);
  }

  const existing = await getLeadById(leadId);
  if (!existing) {
    throw new Error("Lead not found.");
  }

  const now = new Date().toISOString();
  const markContacted =
    nextStatus === "Contacted" ||
    nextStatus === "Qualified" ||
    nextStatus === "Converted";
  const nextLastContacted =
    markContacted && !existing.last_contacted_at
      ? now
      : existing.last_contacted_at;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("leads")
      .update({
        status: nextStatus,
        last_contacted_at: nextLastContacted,
        updated_at: now,
      })
      .eq("id", leadId)
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed updating lead status.");
    }

    if (existing.status !== nextStatus) {
      await appendLeadActivity({
        leadId,
        actorType: "admin",
        actorId: admin.id,
        actorName: admin.name,
        actionType: "status_changed",
        description: `Status updated from ${existing.status} to ${nextStatus}.`,
      });
    }
    return data as LeadRecord;
  }

  const db = getSqliteDb();
  db.prepare(
    "UPDATE leads SET status = ?, last_contacted_at = ?, updated_at = ? WHERE id = ?",
  ).run(nextStatus, nextLastContacted, now, leadId);

  if (existing.status !== nextStatus) {
    await appendLeadActivity({
      leadId,
      actorType: "admin",
      actorId: admin.id,
      actorName: admin.name,
      actionType: "status_changed",
      description: `Status updated from ${existing.status} to ${nextStatus}.`,
    });
  }

  return (await getLeadById(leadId))!;
}

export async function addLeadNote(
  leadId: string,
  content: string,
  admin: SafeAdminUser,
): Promise<LeadNoteRecord> {
  const trimmed = String(content || "").trim();
  if (!trimmed) {
    throw new Error("Note content cannot be empty.");
  }

  const existing = await getLeadById(leadId);
  if (!existing) {
    throw new Error("Lead not found.");
  }

  const authorIdForFk =
    admin.authProvider === "local" ? admin.id : null;
  const note: LeadNoteRecord = {
    id: crypto.randomUUID(),
    lead_id: leadId,
    author_id: authorIdForFk,
    author_name: admin.name,
    content: trimmed.slice(0, 4000),
    created_at: new Date().toISOString(),
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.from("lead_notes").insert(note);
    if (error) {
      throw new Error(`Failed saving note: ${error.message}`);
    }
  } else {
    const db = getSqliteDb();
    db.prepare(
      `INSERT INTO lead_notes (id, lead_id, author_id, author_name, content, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      note.id,
      note.lead_id,
      note.author_id,
      note.author_name,
      note.content,
      note.created_at,
    );
  }

  await appendLeadActivity({
    leadId,
    actorType: "admin",
    actorId: admin.id,
    actorName: admin.name,
    actionType: "note_added",
    description: `Added private note: "${trimmed.slice(0, 90)}${trimmed.length > 90 ? "..." : ""}"`,
  });

  return note;
}

export async function deleteLead(
  leadId: string,
): Promise<{ id: string; lead_code: string }> {
  const existing = await getLeadById(leadId);
  if (!existing) {
    throw new Error("Lead not found.");
  }

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.from("leads").delete().eq("id", leadId);
    if (error) {
      throw new Error(`Failed deleting lead: ${error.message}`);
    }
    return { id: existing.id, lead_code: existing.lead_code };
  }

  const db = getSqliteDb();
  const result = db.prepare("DELETE FROM leads WHERE id = ?").run(leadId);
  if (!result.changes) {
    throw new Error("Lead not found.");
  }
  return { id: existing.id, lead_code: existing.lead_code };
}

export interface RecentActivityItem extends LeadActivityRecord {
  lead_code?: string;
  customer_name?: string;
}

export interface DashboardOverviewData {
  stats: DashboardStats;
  recentLeads: LeadRecord[];
  latestConversations: WhatsAppConversationRecord[];
  recentActivities: RecentActivityItem[];
  recentNotifications: NotificationRecord[];
  academyStats: {
    totalEnrollments: number;
    pendingContacts: number;
    newsletterSubscribers: number;
  };
}

export interface SidebarBadgesCount {
  newLeads: number;
  unreadMessages: number;
  unreadNotifications: number;
}

export const getSidebarBadges = cache(
  async (): Promise<SidebarBadgesCount> => {
    if (getDbBackendMode() === "supabase") {
      const supabase = await getSupabaseAdmin();
      const [newRes, unreadNotifsRes, unreadWaRes] = await Promise.all([
        supabase
          .from("leads")
          .select("id", { count: "exact", head: true })
          .eq("status", "New"),
        supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("is_read", false),
        supabase
          .from("whatsapp_conversations")
          .select("unread_count")
          .gt("unread_count", 0),
      ]);

      const unreadMessages = (unreadWaRes.data || []).reduce(
        (sum: number, item: { unread_count?: number | null }) =>
          sum + Number(item.unread_count || 0),
        0,
      );

      return {
        newLeads: newRes.count || 0,
        unreadMessages,
        unreadNotifications: unreadNotifsRes.count || 0,
      };
    }

    const db = getSqliteDb();
    const row = db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM leads WHERE status = 'New') AS new_leads,
           (SELECT COUNT(*) FROM notifications WHERE is_read = 0) AS unread_notifications,
           (SELECT COALESCE(SUM(unread_count), 0) FROM whatsapp_conversations) AS unread_messages`,
      )
      .get<Record<string, number | null>>();

    return {
      newLeads: Number(row?.new_leads || 0),
      unreadMessages: Number(row?.unread_messages || 0),
      unreadNotifications: Number(row?.unread_notifications || 0),
    };
  },
);

export const getDashboardStats = cache(async (): Promise<DashboardStats> => {
  const todayStartIso = `${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`;

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const [leadRowsRes, unreadNotifsRes, unreadWaRes] = await Promise.all([
      supabase.from("leads").select("status, created_at").limit(5000),
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false),
      supabase
        .from("whatsapp_conversations")
        .select("unread_count")
        .gt("unread_count", 0),
    ]);

    let newLeads = 0;
    let leadsToday = 0;
    let contactedLeads = 0;
    let qualifiedLeads = 0;
    let convertedLeads = 0;
    let closedLeads = 0;
    const rows = (leadRowsRes.data || []) as Array<{
      status?: string | null;
      created_at?: string | null;
    }>;

    for (const row of rows) {
      if (row.created_at && row.created_at >= todayStartIso) {
        leadsToday += 1;
      }
      switch (row.status) {
        case "New":
          newLeads += 1;
          break;
        case "Contacted":
          contactedLeads += 1;
          break;
        case "Qualified":
          qualifiedLeads += 1;
          break;
        case "Converted":
          convertedLeads += 1;
          break;
        case "Closed":
          closedLeads += 1;
          break;
      }
    }

    const unreadWhatsAppMessages = (unreadWaRes.data || []).reduce(
      (sum: number, item: { unread_count?: number | null }) =>
        sum + Number(item.unread_count || 0),
      0,
    );

    return {
      totalLeads: rows.length,
      newLeads,
      leadsToday,
      contactedLeads,
      qualifiedLeads,
      convertedLeads,
      closedLeads,
      unreadNotifications: unreadNotifsRes.count || 0,
      unreadWhatsAppMessages,
    };
  }

  const db = getSqliteDb();
  const leadCounts = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN status = 'New' THEN 1 ELSE 0 END) AS new_count,
         SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS today_count,
         SUM(CASE WHEN status = 'Contacted' THEN 1 ELSE 0 END) AS contacted_count,
         SUM(CASE WHEN status = 'Qualified' THEN 1 ELSE 0 END) AS qualified_count,
         SUM(CASE WHEN status = 'Converted' THEN 1 ELSE 0 END) AS converted_count,
         SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) AS closed_count
       FROM leads`,
    )
    .get<Record<string, number | null>>(todayStartIso);

  const notifRow = db
    .prepare("SELECT COUNT(*) AS count FROM notifications WHERE is_read = 0")
    .get<{ count: number }>();

  const waRow = db
    .prepare("SELECT COALESCE(SUM(unread_count), 0) AS total FROM whatsapp_conversations")
    .get<{ total: number }>();

  return {
    totalLeads: Number(leadCounts?.total || 0),
    newLeads: Number(leadCounts?.new_count || 0),
    leadsToday: Number(leadCounts?.today_count || 0),
    contactedLeads: Number(leadCounts?.contacted_count || 0),
    qualifiedLeads: Number(leadCounts?.qualified_count || 0),
    convertedLeads: Number(leadCounts?.converted_count || 0),
    closedLeads: Number(leadCounts?.closed_count || 0),
    unreadNotifications: Number(notifRow?.count || 0),
    unreadWhatsAppMessages: Number(waRow?.total || 0),
  };
});

export async function getDashboardOverview(options?: {
  includeAcademyStats?: boolean;
}): Promise<DashboardOverviewData> {
  const includeAcademyStats = options?.includeAcademyStats ?? true;
  let latestConversations: WhatsAppConversationRecord[] = [];
  let recentActivities: RecentActivityItem[] = [];
  const academyStats = {
    totalEnrollments: 0,
    pendingContacts: 0,
    newsletterSubscribers: 0,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const corePromises = [
      getDashboardStats(),
      listLeads({ limit: 6, includeMessage: false }),
      listNotifications({ limit: 8 }),
      supabase
        .from("whatsapp_conversations")
        .select("*")
        .order("last_message_at", { ascending: false, nullsFirst: false })
        .limit(5),
      supabase
        .from("lead_activities")
        .select("*, leads(lead_code, customer_name)")
        .order("created_at", { ascending: false })
        .limit(10),
    ] as const;

    const academyPromises = includeAcademyStats
      ? ([
          supabase
            .from("online_enrollments")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("physical_enrollments")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("contact_inquiries")
            .select("id", { count: "exact", head: true })
            .eq("status", "new"),
          supabase
            .from("newsletter")
            .select("id", { count: "exact", head: true }),
        ] as const)
      : null;

    const [
      [stats, recentLeads, recentNotifications, convRes, actRes],
      academyResults,
    ] = await Promise.all([
      Promise.all(corePromises),
      academyPromises ? Promise.all(academyPromises) : Promise.resolve(null),
    ]);

    latestConversations = (convRes.data || []) as WhatsAppConversationRecord[];
    recentActivities = (actRes.data || []).map(
      (row: Record<string, unknown>) => {
        const leadJoin = row.leads as
          | { lead_code?: string; customer_name?: string }
          | null;
        return {
          ...(row as unknown as LeadActivityRecord),
          lead_code: leadJoin?.lead_code,
          customer_name: leadJoin?.customer_name,
        };
      },
    );

    if (academyResults) {
      const [onlineCount, physicalCount, contactCount, newsCount] =
        academyResults;
      academyStats.totalEnrollments =
        (onlineCount.count || 0) + (physicalCount.count || 0);
      academyStats.pendingContacts = contactCount.count || 0;
      academyStats.newsletterSubscribers = newsCount.count || 0;
    }

    return {
      stats,
      recentLeads,
      latestConversations,
      recentActivities,
      recentNotifications,
      academyStats,
    };
  }

  const [stats, recentLeads, recentNotifications] = await Promise.all([
    getDashboardStats(),
    listLeads({ limit: 6, includeMessage: false }),
    listNotifications({ limit: 8 }),
  ]);
    const db = getSqliteDb();
    const convRows = db
      .prepare(
        `SELECT wc.*, l.lead_code AS linked_lead_code, l.customer_name AS linked_customer_name, l.status AS linked_status, l.topic AS linked_topic
         FROM whatsapp_conversations wc
         LEFT JOIN leads l ON wc.lead_id = l.id
         ORDER BY COALESCE(wc.last_message_at, wc.created_at) DESC
         LIMIT 5`,
      )
      .all<Record<string, unknown>>();

    latestConversations = convRows.map((row) => ({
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
      linked_lead: row.linked_lead_code
        ? {
            id: String(row.lead_id),
            lead_code: String(row.linked_lead_code),
            customer_name: String(row.linked_customer_name),
            status: row.linked_status as LeadStatus,
            topic: row.linked_topic ? String(row.linked_topic) : null,
          }
        : null,
    }));

    const actRows = db
      .prepare(
        `SELECT la.*, l.lead_code, l.customer_name
         FROM lead_activities la
         LEFT JOIN leads l ON la.lead_id = l.id
         ORDER BY la.created_at DESC
         LIMIT 10`,
      )
      .all<Record<string, unknown>>();

    recentActivities = actRows.map((row) => ({
      ...mapSqliteActivity(row),
      lead_code: row.lead_code ? String(row.lead_code) : undefined,
      customer_name: row.customer_name ? String(row.customer_name) : undefined,
    }));

  return {
    stats,
    recentLeads,
    latestConversations,
    recentActivities,
    recentNotifications,
    academyStats,
  };
}
