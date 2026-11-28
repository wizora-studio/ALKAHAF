-- Al Kahaf Academy CRM, Notifications & Official WhatsApp Cloud API Schema (PostgreSQL / Supabase)
-- Run this migration in Supabase SQL Editor (or via Supabase CLI migrations).
-- Existing tables (online_enrollments, physical_enrollments, contact_inquiries, newsletter) remain completely intact.

create extension if not exists "pgcrypto";

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin')),
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_users_email on public.admin_users (email);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_code text not null unique,
  customer_name text not null,
  phone text not null,
  phone_digits text not null,
  email text,
  country text,
  city text,
  topic text,
  message text,
  source text not null default 'Website' check (source in ('Website', 'Contact Form', 'Admissions', 'WhatsApp', 'Manual')),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Qualified', 'Converted', 'Closed')),
  assigned_admin_id uuid references public.admin_users(id) on delete set null,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_phone_digits on public.leads (phone_digits);
create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_source on public.leads (source);
create index if not exists idx_leads_created_at on public.leads (created_at desc);

create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  author_id uuid references public.admin_users(id) on delete set null,
  author_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_notes_lead_id on public.lead_notes (lead_id, created_at desc);

create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  actor_type text not null default 'system' check (actor_type in ('system', 'admin', 'visitor', 'whatsapp')),
  actor_id text,
  actor_name text not null,
  action_type text not null,
  description text not null,
  metadata_json text,
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_activities_lead_id on public.lead_activities (lead_id, created_at desc);
create index if not exists idx_lead_activities_created_at on public.lead_activities (created_at desc);

create table if not exists public.whatsapp_conversations (
  id uuid primary key default gen_random_uuid(),
  customer_phone text not null,
  phone_digits text not null unique,
  customer_name text,
  lead_id uuid references public.leads(id) on delete set null,
  last_message_preview text,
  last_message_at timestamptz,
  unread_count integer not null default 0,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_wa_conversations_phone_digits on public.whatsapp_conversations (phone_digits);
create index if not exists idx_wa_conversations_lead_id on public.whatsapp_conversations (lead_id);
create index if not exists idx_wa_conversations_last_msg on public.whatsapp_conversations (last_message_at desc);

create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.whatsapp_conversations(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  wa_message_id text unique,
  direction text not null check (direction in ('inbound', 'outbound')),
  message_type text not null default 'text',
  body text not null,
  media_url text,
  status text not null default 'received' check (status in ('received', 'queued', 'sent', 'delivered', 'read', 'failed')),
  error_message text,
  raw_payload_json text,
  message_timestamp timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_wa_messages_conversation_id on public.whatsapp_messages (conversation_id, message_timestamp asc);
create index if not exists idx_wa_messages_wa_id on public.whatsapp_messages (wa_message_id);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('new_lead', 'whatsapp_message', 'system')),
  title text not null,
  message text not null,
  lead_id uuid references public.leads(id) on delete cascade,
  conversation_id uuid references public.whatsapp_conversations(id) on delete cascade,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_unread on public.notifications (is_read, created_at desc);

create table if not exists public.crm_settings (
  id text primary key default 'default',
  business_name text not null default 'Al Kahaf Academy',
  business_whatsapp_number text not null default '923222597066',
  notify_in_app boolean not null default true,
  notify_email boolean not null default false,
  notify_email_address text,
  notify_owner_whatsapp boolean not null default false,
  owner_whatsapp_number text,
  updated_at timestamptz not null default now()
);

insert into public.crm_settings (id, business_name, business_whatsapp_number)
values ('default', 'Al Kahaf Academy', '923222597066')
on conflict (id) do nothing;

-- Lock down direct public client access; server-side Admin Client (service role) bypasses RLS safely.
alter table public.admin_users enable row level security;
alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_activities enable row level security;
alter table public.whatsapp_conversations enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.notifications enable row level security;
alter table public.crm_settings enable row level security;
