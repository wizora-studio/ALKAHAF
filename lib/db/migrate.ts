import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";

const FALLBACK_SQL = `
CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  lead_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  phone_digits TEXT NOT NULL,
  email TEXT,
  country TEXT,
  city TEXT,
  topic TEXT,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'Website' CHECK (source IN ('Website', 'Contact Form', 'Admissions', 'WhatsApp', 'Manual')),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Qualified', 'Converted', 'Closed')),
  assigned_admin_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  last_contacted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS lead_notes (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS lead_activities (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL DEFAULT 'system' CHECK (actor_type IN ('system', 'admin', 'visitor', 'whatsapp')),
  actor_id TEXT,
  actor_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  description TEXT NOT NULL,
  metadata_json TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS whatsapp_conversations (
  id TEXT PRIMARY KEY,
  customer_phone TEXT NOT NULL,
  phone_digits TEXT NOT NULL UNIQUE,
  customer_name TEXT,
  lead_id TEXT REFERENCES leads(id) ON DELETE SET NULL,
  last_message_preview TEXT,
  last_message_at TEXT,
  unread_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
  lead_id TEXT REFERENCES leads(id) ON DELETE SET NULL,
  wa_message_id TEXT UNIQUE,
  direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  message_type TEXT NOT NULL DEFAULT 'text',
  body TEXT NOT NULL,
  media_url TEXT,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'queued', 'sent', 'delivered', 'read', 'failed')),
  error_message TEXT,
  raw_payload_json TEXT,
  message_timestamp TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('new_lead', 'whatsapp_message', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  lead_id TEXT REFERENCES leads(id) ON DELETE CASCADE,
  conversation_id TEXT REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
  is_read INTEGER NOT NULL DEFAULT 0,
  read_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS crm_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  business_name TEXT NOT NULL DEFAULT 'Al Kahaf Academy',
  business_whatsapp_number TEXT NOT NULL DEFAULT '923222597066',
  notify_in_app INTEGER NOT NULL DEFAULT 1,
  notify_email INTEGER NOT NULL DEFAULT 0,
  notify_email_address TEXT,
  notify_owner_whatsapp INTEGER NOT NULL DEFAULT 0,
  owner_whatsapp_number TEXT,
  updated_at TEXT NOT NULL
);
`;

export function runSqliteMigrations(db: DatabaseSync): void {
  const migrationPath = path.join(
    process.cwd(),
    "db",
    "migrations",
    "001_crm_and_whatsapp.sql",
  );

  const sql = fs.existsSync(migrationPath)
    ? fs.readFileSync(migrationPath, "utf8")
    : FALLBACK_SQL;

  db.exec(sql);

  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO crm_settings
     (id, business_name, business_whatsapp_number, notify_in_app, notify_email, notify_owner_whatsapp, updated_at)
     VALUES ('default', 'Al Kahaf Academy', '923222597066', 1, 0, 0, ?)`,
  ).run(now);
}
