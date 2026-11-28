export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Converted",
  "Closed",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  "Website",
  "Contact Form",
  "Admissions",
  "WhatsApp",
  "Manual",
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: "super_admin" | "admin";
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SafeAdminUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "admin";
  authProvider: "local" | "supabase";
}

export interface LeadRecord {
  id: string;
  lead_code: string;
  customer_name: string;
  phone: string;
  phone_digits: string;
  email: string | null;
  country: string | null;
  city: string | null;
  topic: string | null;
  message: string | null;
  source: LeadSource;
  status: LeadStatus;
  assigned_admin_id: string | null;
  last_contacted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadNoteRecord {
  id: string;
  lead_id: string;
  author_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
}

export interface LeadActivityRecord {
  id: string;
  lead_id: string;
  actor_type: "system" | "admin" | "visitor" | "whatsapp";
  actor_id: string | null;
  actor_name: string;
  action_type: string;
  description: string;
  metadata_json: string | null;
  created_at: string;
}

export interface WhatsAppConversationRecord {
  id: string;
  customer_phone: string;
  phone_digits: string;
  customer_name: string | null;
  lead_id: string | null;
  last_message_preview: string | null;
  last_message_at: string | null;
  unread_count: number;
  status: "open" | "resolved";
  created_at: string;
  updated_at: string;
  linked_lead?: Pick<LeadRecord, "id" | "lead_code" | "customer_name" | "status" | "topic"> | null;
}

export type WhatsAppMessageStatus =
  | "received"
  | "queued"
  | "sent"
  | "delivered"
  | "read"
  | "failed";

export interface WhatsAppMessageRecord {
  id: string;
  conversation_id: string;
  lead_id: string | null;
  wa_message_id: string | null;
  direction: "inbound" | "outbound";
  message_type: string;
  body: string;
  media_url: string | null;
  status: WhatsAppMessageStatus;
  error_message: string | null;
  raw_payload_json: string | null;
  message_timestamp: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationRecord {
  id: string;
  type: "new_lead" | "whatsapp_message" | "system";
  title: string;
  message: string;
  lead_id: string | null;
  conversation_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface CrmSettingsRecord {
  id: string;
  business_name: string;
  business_whatsapp_number: string;
  notify_in_app: boolean;
  notify_email: boolean;
  notify_email_address: string | null;
  notify_owner_whatsapp: boolean;
  owner_whatsapp_number: string | null;
  updated_at: string;
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  leadsToday: number;
  contactedLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  closedLeads: number;
  unreadNotifications: number;
  unreadWhatsAppMessages: number;
}
