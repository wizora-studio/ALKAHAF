"use client";

import { useEffect, useState } from "react";
import {
  Save,
  ShieldCheck,
  Database,
  CheckCircle2,
  Copy,
  Check,
  Terminal,
  Loader2,
} from "lucide-react";
import { FaWhatsapp } from "@/components/ui/social-icons";
import { toast } from "sonner";
import type { CrmSettingsRecord, SafeAdminUser } from "@/lib/crm-types";
import type { WhatsAppApiEnvStatus } from "@/services/settings.service";

interface IntegrationDiagnostics {
  databaseMode: "supabase" | "sqlite";
  supabaseConfigured: boolean;
  resendConfigured: boolean;
  sessionSecretConfigured: boolean;
  whatsapp: WhatsAppApiEnvStatus;
}

export default function SettingsClient({
  admin,
  initialSettings,
  diagnostics,
}: {
  admin: SafeAdminUser;
  initialSettings: CrmSettingsRecord;
  diagnostics: IntegrationDiagnostics;
}) {
  const [businessName, setBusinessName] = useState(initialSettings.business_name);
  const [businessWa, setBusinessWa] = useState(
    initialSettings.business_whatsapp_number,
  );
  const [notifyInApp, setNotifyInApp] = useState(initialSettings.notify_in_app);
  const [notifyEmail, setNotifyEmail] = useState(initialSettings.notify_email);
  const [notifyEmailAddress, setNotifyEmailAddress] = useState(
    initialSettings.notify_email_address || "",
  );
  const [notifyOwnerWa, setNotifyOwnerWa] = useState(
    initialSettings.notify_owner_whatsapp,
  );
  const [ownerWaNumber, setOwnerWaNumber] = useState(
    initialSettings.owner_whatsapp_number || "",
  );
  const [saving, setSaving] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("/api/webhooks/whatsapp");

  useEffect(() => {
    setWebhookUrl(`${window.location.origin}/api/webhooks/whatsapp`);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          business_whatsapp_number: businessWa,
          notify_in_app: notifyInApp,
          notify_email: notifyEmail,
          notify_email_address: notifyEmailAddress || null,
          notify_owner_whatsapp: notifyOwnerWa,
          owner_whatsapp_number: ownerWaNumber || null,
        }),
      });
      const data = (await res.json()) as {
        settings?: CrmSettingsRecord;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        toast.error(data.error || "Failed saving settings.");
        return;
      }
      setBusinessWa(data.settings.business_whatsapp_number);
      setOwnerWaNumber(data.settings.owner_whatsapp_number || "");
      toast.success("Al Kahaf Academy CRM settings saved");
    } catch {
      toast.error("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      toast.success("Webhook callback URL copied");
      setTimeout(() => setCopiedWebhook(false), 2000);
    } catch {
      toast.error("Unable to copy URL.");
    }
  };

  const waEnvChecks = [
    {
      name: "WHATSAPP_ACCESS_TOKEN",
      ok: diagnostics.whatsapp.hasAccessToken,
      desc: "Required to send replies via Meta Cloud API",
    },
    {
      name: "WHATSAPP_PHONE_NUMBER_ID",
      ok: diagnostics.whatsapp.hasPhoneNumberId,
      desc: "Identifies Al Kahaf's official Business phone ID",
    },
    {
      name: "WHATSAPP_VERIFY_TOKEN",
      ok: diagnostics.whatsapp.hasVerifyToken,
      desc: "Required for GET webhook challenge handshake",
    },
    {
      name: "WHATSAPP_APP_SECRET",
      ok: diagnostics.whatsapp.hasAppSecret,
      desc: "Verifies X-Hub-Signature-256 HMAC on incoming webhooks",
    },
    {
      name: "WHATSAPP_BUSINESS_ACCOUNT_ID",
      ok: diagnostics.whatsapp.hasBusinessAccountId,
      desc: "Optional WABA ID for account diagnostics",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C5A059]">
          Configuration & Integrations
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1C13] mt-0.5">
          CRM & WhatsApp Settings
        </h1>
        <p className="text-sm text-[#6B5E55] mt-1">
          Configure Al Kahaf Academy lead notifications, official WhatsApp number, and Meta Cloud API readiness.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General & Notification Settings Form */}
        <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2]">
            <h2 className="font-serif text-base font-bold text-[#2D1C13]">
              Academy Business & Alert Preferences
            </h2>
          </div>

          <form onSubmit={handleSave} className="p-5 space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#2D1C13]">
                Academy Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm text-[#2D1C13]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#2D1C13]">
                Official Business WhatsApp Number (Destination for website visitors)
              </label>
              <input
                type="text"
                required
                value={businessWa}
                onChange={(e) => setBusinessWa(e.target.value)}
                placeholder="923222597066"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm font-mono text-[#2D1C13]"
              />
              <p className="text-[11px] text-[#6B5E55]">
                Website inquiry forms open WhatsApp chats directed strictly to this number.
              </p>
            </div>

            <div className="pt-2 border-t border-[#F0E9DC] space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B5E55]">
                Lead Notification Channels
              </p>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyInApp}
                  onChange={(e) => setNotifyInApp(e.target.checked)}
                  className="mt-0.5 rounded border-[#C5A059]"
                />
                <div>
                  <p className="text-xs font-bold text-[#2D1C13]">
                    In-App Admin Notifications (Active)
                  </p>
                  <p className="text-[11px] text-[#6B5E55]">
                    Shows unread badges and dashboard alerts whenever a new lead arrives.
                  </p>
                </div>
              </label>

              <div className="p-3 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] space-y-2.5">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.checked)}
                    className="mt-0.5 rounded border-[#C5A059]"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#2D1C13]">
                      Optional Email Lead Alert (via Resend)
                    </p>
                    <p className="text-[11px] text-[#6B5E55]">
                      {diagnostics.resendConfigured
                        ? "RESEND_API_KEY is configured."
                        : "Requires RESEND_API_KEY in server environment variables."}
                    </p>
                  </div>
                </label>
                {notifyEmail && (
                  <input
                    type="email"
                    value={notifyEmailAddress}
                    onChange={(e) => setNotifyEmailAddress(e.target.value)}
                    placeholder="admissions@alkahafacademy.com"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3D6] bg-white text-xs"
                  />
                )}
              </div>

              <div className="p-3 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] space-y-2.5">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyOwnerWa}
                    onChange={(e) => setNotifyOwnerWa(e.target.checked)}
                    className="mt-0.5 rounded border-[#C5A059]"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#2D1C13]">
                      Optional Owner WhatsApp Alert (Official Meta Cloud API)
                    </p>
                    <p className="text-[11px] text-[#6B5E55]">
                      {diagnostics.whatsapp.canSendCloudApi
                        ? "Cloud API credentials detected — live delivery depends on an active 24h Meta session or approved template."
                        : "Inactive until WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID are configured."}
                    </p>
                  </div>
                </label>
                {notifyOwnerWa && (
                  <input
                    type="text"
                    value={ownerWaNumber}
                    onChange={(e) => setOwnerWaNumber(e.target.value)}
                    placeholder="+923222597066"
                    className="w-full px-3 py-2 rounded-lg border border-[#EAE3D6] bg-white text-xs font-mono"
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-[#2D1C13] hover:bg-[#1a0a05] text-[#FCFBF8] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
              ) : (
                <Save className="w-4 h-4 text-[#C5A059]" />
              )}
              <span>Save Settings</span>
            </button>
          </form>
        </section>

        {/* System Diagnostics & Optional API Webhooks */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] p-5 space-y-4">
            <h2 className="font-serif text-base font-bold text-[#2D1C13] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
              <span>Security &amp; Database Status</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6]">
                <p className="text-[#6B5E55] flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Active Database</span>
                </p>
                <p className="font-bold text-[#2D1C13] mt-1 uppercase">
                  {diagnostics.databaseMode === "supabase"
                    ? "Supabase PostgreSQL"
                    : "Local SQLite (data/alkahaf-crm.db)"}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE3D6]">
                <p className="text-[#6B5E55]">Signed-in Admin</p>
                <p className="font-bold text-[#2D1C13] mt-1 truncate">
                  {admin.email} ({admin.authProvider})
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 px-3.5 py-3 text-xs text-emerald-950 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Direct WhatsApp Link Mode Active</p>
                <p className="mt-0.5 text-emerald-900 leading-relaxed">
                  Your website saves every visitor&apos;s name, phone number, and topic in the database automatically and opens WhatsApp directly (<code className="font-mono font-semibold">wa.me/{businessWa}</code>) with zero WhatsApp API fees required.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#1a0a05] text-[#F5EFE6] p-3.5 text-xs space-y-1.5">
              <p className="font-semibold text-[#C5A059] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" />
                <span>Manage Admin Accounts (No Public Signup)</span>
              </p>
              <code className="block font-mono text-[11px] text-[#E5DCD2]">
                npm run admin:create -- --email admin@alkahafacademy.com --name &quot;Al Kahaf Admin&quot; --password &quot;StrongPass123!&quot;
              </code>
            </div>
          </section>

          <details className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
            <summary className="px-5 py-4 bg-[#FAF7F2] cursor-pointer flex items-center justify-between gap-2 list-none">
              <span className="font-serif text-sm font-bold text-[#2D1C13] flex items-center gap-2">
                <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                <span>Optional: Meta Cloud API Webhook (Not Required)</span>
              </span>
              <span className="text-[11px] font-medium text-[#6B5E55]">
                Expand
              </span>
            </summary>

            <div className="p-5 space-y-4 border-t border-[#EAE3D6]">
              <p className="text-xs text-[#6B5E55] leading-relaxed">
                Optional only if you ever connect an official Meta Business API webhook later. For normal website inquiries and direct WhatsApp chats, no Meta API keys are needed.
              </p>

              {/* Webhook URL Box */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#2D1C13]">
                  Webhook Callback URL
                </p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#EAE3D6] text-xs font-mono text-[#2D1C13] truncate">
                    {webhookUrl}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyWebhook}
                    className="p-2 rounded-lg border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] cursor-pointer"
                    title="Copy webhook URL"
                  >
                    {copiedWebhook ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#2D1C13]" />
                    )}
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#F0E9DC] border border-[#EAE3D6] rounded-xl overflow-hidden">
                {waEnvChecks.map((item) => (
                  <div
                    key={item.name}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#2D1C13]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#6B5E55]">{item.desc}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        item.ok
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-stone-100 text-stone-600 border border-stone-200"
                      }`}
                    >
                      {item.ok ? "Set" : "Optional"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
