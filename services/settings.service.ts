import type { CrmSettingsRecord } from "@/lib/crm-types";
import { getDbBackendMode, getSupabaseAdmin, isSupabaseServiceConfigured } from "@/lib/db/backend";
import { getSqliteDb } from "@/lib/db/local-sqlite";
import {
  DEFAULT_BUSINESS_WHATSAPP_NUMBER,
  normalizePhoneNumber,
  sanitizeBusinessWhatsAppNumber,
} from "@/lib/phone";

export interface WhatsAppApiEnvStatus {
  hasAccessToken: boolean;
  hasPhoneNumberId: boolean;
  hasBusinessAccountId: boolean;
  hasVerifyToken: boolean;
  hasAppSecret: boolean;
  graphApiVersion: string;
  canSendCloudApi: boolean;
  canReceiveWebhooks: boolean;
  webhookEndpoint: string;
}

export function getWhatsAppApiEnvStatus(): WhatsAppApiEnvStatus {
  const hasAccessToken = Boolean(process.env.WHATSAPP_ACCESS_TOKEN?.trim());
  const hasPhoneNumberId = Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID?.trim());
  const hasBusinessAccountId = Boolean(
    process.env.WHATSAPP_BUSINESS_ACCOUNT_ID?.trim(),
  );
  const hasVerifyToken = Boolean(process.env.WHATSAPP_VERIFY_TOKEN?.trim());
  const hasAppSecret = Boolean(process.env.WHATSAPP_APP_SECRET?.trim());
  const graphApiVersion =
    process.env.WHATSAPP_GRAPH_API_VERSION?.trim() || "v22.0";

  return {
    hasAccessToken,
    hasPhoneNumberId,
    hasBusinessAccountId,
    hasVerifyToken,
    hasAppSecret,
    graphApiVersion,
    canSendCloudApi: hasAccessToken && hasPhoneNumberId,
    canReceiveWebhooks: hasVerifyToken && hasAppSecret,
    webhookEndpoint: "/api/webhooks/whatsapp",
  };
}

function getDefaultSettings(): CrmSettingsRecord {
  const envBusinessNumber = sanitizeBusinessWhatsAppNumber(
    process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP_NUMBER ||
      DEFAULT_BUSINESS_WHATSAPP_NUMBER,
  );
  return {
    id: "default",
    business_name: "Al Kahaf Academy",
    business_whatsapp_number: envBusinessNumber,
    notify_in_app: true,
    notify_email: Boolean(process.env.ADMIN_NOTIFICATION_EMAIL?.trim()),
    notify_email_address: process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || null,
    notify_owner_whatsapp: false,
    owner_whatsapp_number: null,
    updated_at: new Date().toISOString(),
  };
}

export async function getCrmSettings(): Promise<CrmSettingsRecord> {
  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { data, error } = await supabase
      .from("crm_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) {
      return getDefaultSettings();
    }

    return {
      id: String(data.id),
      business_name: String(data.business_name || "Al Kahaf Academy"),
      business_whatsapp_number: sanitizeBusinessWhatsAppNumber(
        data.business_whatsapp_number,
      ),
      notify_in_app: Boolean(data.notify_in_app),
      notify_email: Boolean(data.notify_email),
      notify_email_address: data.notify_email_address
        ? String(data.notify_email_address)
        : null,
      notify_owner_whatsapp: Boolean(data.notify_owner_whatsapp),
      owner_whatsapp_number: data.owner_whatsapp_number
        ? String(data.owner_whatsapp_number)
        : null,
      updated_at: String(data.updated_at),
    };
  }

  const db = getSqliteDb();
  const row = db
    .prepare("SELECT * FROM crm_settings WHERE id = 'default'")
    .get<Record<string, unknown>>();

  if (!row) {
    return getDefaultSettings();
  }

  return {
    id: String(row.id),
    business_name: String(row.business_name || "Al Kahaf Academy"),
    business_whatsapp_number: sanitizeBusinessWhatsAppNumber(
      row.business_whatsapp_number ? String(row.business_whatsapp_number) : undefined,
    ),
    notify_in_app: Boolean(Number(row.notify_in_app)),
    notify_email: Boolean(Number(row.notify_email)),
    notify_email_address: row.notify_email_address
      ? String(row.notify_email_address)
      : null,
    notify_owner_whatsapp: Boolean(Number(row.notify_owner_whatsapp)),
    owner_whatsapp_number: row.owner_whatsapp_number
      ? String(row.owner_whatsapp_number)
      : null,
    updated_at: String(row.updated_at),
  };
}

export async function getPublicBusinessWhatsAppNumber(): Promise<string> {
  try {
    const settings = await getCrmSettings();
    return sanitizeBusinessWhatsAppNumber(settings.business_whatsapp_number);
  } catch {
    return sanitizeBusinessWhatsAppNumber(
      process.env.NEXT_PUBLIC_BUSINESS_WHATSAPP_NUMBER,
    );
  }
}

export interface UpdateCrmSettingsInput {
  business_name?: string;
  business_whatsapp_number?: string;
  notify_in_app?: boolean;
  notify_email?: boolean;
  notify_email_address?: string | null;
  notify_owner_whatsapp?: boolean;
  owner_whatsapp_number?: string | null;
}

export async function updateCrmSettings(
  input: UpdateCrmSettingsInput,
): Promise<CrmSettingsRecord> {
  const existing = await getCrmSettings();
  const now = new Date().toISOString();

  const businessName =
    input.business_name?.trim() || existing.business_name || "Al Kahaf Academy";

  let businessWhatsApp = existing.business_whatsapp_number;
  if (input.business_whatsapp_number !== undefined) {
    const normalized = normalizePhoneNumber(input.business_whatsapp_number);
    if (!normalized.valid) {
      throw new Error(
        normalized.error || "Invalid Business WhatsApp phone number.",
      );
    }
    businessWhatsApp = normalized.digits;
  }

  const notifyEmail =
    input.notify_email !== undefined
      ? Boolean(input.notify_email)
      : existing.notify_email;
  const notifyEmailAddress =
    input.notify_email_address !== undefined
      ? input.notify_email_address?.trim() || null
      : existing.notify_email_address;

  if (notifyEmail && notifyEmailAddress && !notifyEmailAddress.includes("@")) {
    throw new Error("Please enter a valid notification email address.");
  }

  const notifyOwnerWhatsApp =
    input.notify_owner_whatsapp !== undefined
      ? Boolean(input.notify_owner_whatsapp)
      : existing.notify_owner_whatsapp;

  let ownerWhatsAppNumber = existing.owner_whatsapp_number;
  if (input.owner_whatsapp_number !== undefined) {
    const rawOwner = input.owner_whatsapp_number?.trim() || "";
    if (!rawOwner) {
      ownerWhatsAppNumber = null;
    } else {
      const normalized = normalizePhoneNumber(rawOwner);
      if (!normalized.valid) {
        throw new Error(
          normalized.error || "Invalid Owner WhatsApp phone number.",
        );
      }
      ownerWhatsAppNumber = normalized.e164;
    }
  }

  const nextSettings: CrmSettingsRecord = {
    id: "default",
    business_name: businessName,
    business_whatsapp_number: businessWhatsApp,
    notify_in_app:
      input.notify_in_app !== undefined
        ? Boolean(input.notify_in_app)
        : existing.notify_in_app,
    notify_email: notifyEmail,
    notify_email_address: notifyEmailAddress,
    notify_owner_whatsapp: notifyOwnerWhatsApp,
    owner_whatsapp_number: ownerWhatsAppNumber,
    updated_at: now,
  };

  if (getDbBackendMode() === "supabase") {
    const supabase = await getSupabaseAdmin();
    const { error } = await supabase.from("crm_settings").upsert(nextSettings);
    if (error) {
      throw new Error(`Failed saving settings: ${error.message}`);
    }
    return nextSettings;
  }

  const db = getSqliteDb();
  db.prepare(
    `INSERT INTO crm_settings
     (id, business_name, business_whatsapp_number, notify_in_app, notify_email, notify_email_address, notify_owner_whatsapp, owner_whatsapp_number, updated_at)
     VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       business_name = excluded.business_name,
       business_whatsapp_number = excluded.business_whatsapp_number,
       notify_in_app = excluded.notify_in_app,
       notify_email = excluded.notify_email,
       notify_email_address = excluded.notify_email_address,
       notify_owner_whatsapp = excluded.notify_owner_whatsapp,
       owner_whatsapp_number = excluded.owner_whatsapp_number,
       updated_at = excluded.updated_at`,
  ).run(
    nextSettings.business_name,
    nextSettings.business_whatsapp_number,
    nextSettings.notify_in_app ? 1 : 0,
    nextSettings.notify_email ? 1 : 0,
    nextSettings.notify_email_address,
    nextSettings.notify_owner_whatsapp ? 1 : 0,
    nextSettings.owner_whatsapp_number,
    nextSettings.updated_at,
  );

  return nextSettings;
}

export function getIntegrationDiagnostics() {
  const waEnv = getWhatsAppApiEnvStatus();
  return {
    databaseMode: getDbBackendMode(),
    supabaseConfigured: isSupabaseServiceConfigured(),
    resendConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    sessionSecretConfigured: Boolean(
      process.env.SESSION_SECRET?.trim() ||
        process.env.ADMIN_SESSION_SECRET?.trim(),
    ),
    whatsapp: waEnv,
  };
}
