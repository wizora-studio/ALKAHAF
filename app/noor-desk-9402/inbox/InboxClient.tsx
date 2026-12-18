"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Send,
  Copy,
  Check,
  Phone,
  ExternalLink,
  MessageSquare,
  ArrowLeft,
  Loader2,
  UserPlus,
} from "lucide-react";
import { FaWhatsapp } from "@/components/ui/social-icons";
import { toast } from "sonner";
import { adminHref } from "@/lib/admin-routes";
import {
  LEAD_STATUSES,
  type LeadRecord,
  type LeadStatus,
  type WhatsAppConversationRecord,
  type WhatsAppMessageRecord,
} from "@/lib/crm-types";
import { buildCustomerWhatsAppUrl } from "@/lib/phone";
import type { WhatsAppApiEnvStatus } from "@/services/settings.service";
import {
  LeadStatusBadge,
  WhatsAppStatusIndicator,
  formatAdminDateTime,
} from "@/components/admin/StatusBadge";

interface ConversationDetail {
  conversation: WhatsAppConversationRecord;
  messages: WhatsAppMessageRecord[];
}

const REPLY_TEMPLATES = [
  {
    label: "Trial Greeting",
    build: (lead: LeadRecord) =>
      `Assalamu Alaikum ${lead.customer_name}! Thank you for reaching out to Al Kahaf Academy regarding ${lead.topic || "online Quran classes"} (${lead.lead_code}). When would you like us to schedule your complimentary 3-day trial session?`,
  },
  {
    label: "Fee Plans",
    build: (lead: LeadRecord) =>
      `Assalamu Alaikum ${lead.customer_name}, our monthly one-on-one Quran class plans start from $30, $40, and $55 depending on weekly days. Would you prefer 3 or 5 classes per week? (Ref: ${lead.lead_code})`,
  },
  {
    label: "Class Schedule",
    build: (lead: LeadRecord) =>
      `Assalamu Alaikum ${lead.customer_name}, we offer flexible 24/7 class slots with male and female qualified teachers. Please share your preferred time zone & timing! (Ref: ${lead.lead_code})`,
  },
];

export default function InboxClient({
  initialLeads,
  initialSelectedLeadId,
  initialConversations,
  initialDetail,
  envStatus,
}: {
  initialLeads: LeadRecord[];
  initialSelectedLeadId: string | null;
  initialConversations: WhatsAppConversationRecord[];
  initialDetail: ConversationDetail | null;
  envStatus: WhatsAppApiEnvStatus;
}) {
  const hasCloudThreads = initialConversations.length > 0;
  const [mode, setMode] = useState<"leads" | "api">(
    initialDetail ? "api" : "leads",
  );
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(
    initialSelectedLeadId,
  );
  const [search, setSearch] = useState("");
  const [draftMessage, setDraftMessage] = useState<string>(() => {
    const first =
      initialLeads.find((l) => l.id === initialSelectedLeadId) ||
      initialLeads[0];
    return first ? REPLY_TEMPLATES[0].build(first) : "";
  });
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(
    Boolean(initialSelectedLeadId || initialDetail),
  );

  // Optional Meta Cloud API threads state (only shown if conversations exist)
  const [conversations, setConversations] = useState<
    WhatsAppConversationRecord[]
  >(initialConversations);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(
    initialDetail?.conversation.id || initialConversations[0]?.id || null,
  );
  const [activeDetail, setActiveDetail] = useState<ConversationDetail | null>(
    initialDetail,
  );
  const [replyText, setReplyText] = useState("");
  const [sendingApi, setSendingApi] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);

  const filteredLeads = leads.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.customer_name.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.phone_digits.includes(q) ||
      l.lead_code.toLowerCase().includes(q) ||
      (l.topic || "").toLowerCase().includes(q)
    );
  });

  const selectedLead =
    leads.find((l) => l.id === selectedLeadId) || filteredLeads[0] || null;

  const handleSelectLead = (lead: LeadRecord) => {
    setSelectedLeadId(lead.id);
    setDraftMessage(REPLY_TEMPLATES[0].build(lead));
    setMobileShowDetail(true);
  };

  const handleUpdateLeadStatus = async (
    leadId: string,
    nextStatus: LeadStatus,
  ) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        toast.error(data.error || "Failed updating lead status.");
        return;
      }
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? data.lead! : item)),
      );
      toast.success(`Lead updated to ${nextStatus}`);
    } catch {
      toast.error("Failed updating lead status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      toast.success(`Copied ${phone}`);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      toast.error("Unable to copy phone number.");
    }
  };

  const handleOpenCustomerWhatsApp = async (lead: LeadRecord) => {
    const url = buildCustomerWhatsAppUrl(lead.phone, draftMessage);
    if (typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    if (lead.status === "New") {
      await handleUpdateLeadStatus(lead.id, "Contacted");
    }
  };

  const openApiConversation = async (id: string) => {
    setSelectedConvId(id);
    setMobileShowDetail(true);
    setLoadingThread(true);
    try {
      const res = await fetch(`/api/admin/inbox/${id}?markRead=true`);
      if (!res.ok) return;
      const data = (await res.json()) as ConversationDetail;
      setActiveDetail(data);
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, unread_count: 0 } : c)),
      );
    } finally {
      setLoadingThread(false);
    }
  };

  const handleSendCloudReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetail || !replyText.trim()) return;
    setSendingApi(true);
    try {
      const res = await fetch(
        `/api/admin/inbox/${activeDetail.conversation.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: WhatsAppMessageRecord;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Unable to send reply via Cloud API.");
        return;
      }
      setReplyText("");
      toast.success("Sent via Meta Cloud API");
      if (data.message) {
        setActiveDetail((prev) =>
          prev
            ? { ...prev, messages: [...prev.messages, data.message!] }
            : prev,
        );
      }
    } finally {
      setSendingApi(false);
    }
  };

  const handleCreateLeadFromConversation = async (
    conv: WhatsAppConversationRecord,
  ) => {
    const res = await fetch("/api/admin/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: conv.customer_name || conv.customer_phone,
        phone: conv.customer_phone,
        topic: "WhatsApp Direct Inquiry",
        message: conv.last_message_preview || null,
        source: "WhatsApp",
      }),
    });
    const data = (await res.json()) as { lead?: LeadRecord; error?: string };
    if (!res.ok || !data.lead) {
      toast.error(data.error || "Failed saving lead.");
      return;
    }
    setLeads((prev) => [data.lead!, ...prev]);
    toast.success(`Saved lead ${data.lead.lead_code}`);
    await openApiConversation(conv.id);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C5A059]">
            Direct Customer Messaging
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1C13] mt-0.5">
            WhatsApp Chats
          </h1>
          <p className="text-sm text-[#6B5E55] mt-1">
            Message prospective students &amp; parents directly on WhatsApp — no external API setup required.
          </p>
        </div>

        {hasCloudThreads && (
          <div className="inline-flex rounded-xl border border-[#EAE3D6] bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => setMode("leads")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === "leads"
                  ? "bg-[#2D1C13] text-white"
                  : "text-[#6B5E55] hover:text-[#2D1C13]"
              }`}
            >
              Website Leads ({leads.length})
            </button>
            <button
              type="button"
              onClick={() => setMode("api")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === "api"
                  ? "bg-[#2D1C13] text-white"
                  : "text-[#6B5E55] hover:text-[#2D1C13]"
              }`}
            >
              Webhook Threads ({conversations.length})
            </button>
          </div>
        )}
      </div>

      {/* Main Split Workspace */}
      {mode === "leads" ? (
        <div className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_24px_rgba(45,28,19,0.04)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
          {/* Left: Website Leads List */}
          <div
            className={`lg:col-span-4 border-r border-[#EAE3D6] flex flex-col bg-[#FAF7F2] ${
              mobileShowDetail ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="p-3.5 border-b border-[#EAE3D6]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9D8D7F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, phone, or topic..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#EAE3D6] bg-white text-xs text-[#2D1C13] placeholder:text-[#9D8D7F] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#EAE3D6]">
              {filteredLeads.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <MessageSquare className="w-7 h-7 mx-auto text-[#C5A059]" />
                  <p className="text-sm font-semibold text-[#2D1C13]">
                    No WhatsApp leads yet
                  </p>
                  <p className="text-xs text-[#6B5E55]">
                    When visitors fill their name &amp; number in the website WhatsApp button, they appear here ready for 1-click chat.
                  </p>
                </div>
              ) : (
                filteredLeads.map((lead) => {
                  const active = selectedLead?.id === lead.id;
                  return (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => handleSelectLead(lead)}
                      className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                        active
                          ? "bg-white border-l-4 border-l-[#25D366]"
                          : "hover:bg-white/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold text-sm text-[#2D1C13] truncate">
                          {lead.customer_name}
                        </span>
                        <LeadStatusBadge status={lead.status} />
                      </div>
                      <p className="font-mono text-[11px] text-[#6B5E55] mt-0.5">
                        {lead.phone}
                      </p>
                      <p className="text-xs text-[#5C4A3E] truncate mt-1">
                        {lead.topic || "General Inquiry"}
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1.5 text-[10px] text-[#8C7B6E]">
                        <span className="font-mono">{lead.lead_code}</span>
                        <span>{formatAdminDateTime(lead.created_at)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Direct WhatsApp Chat Composer */}
          <div
            className={`lg:col-span-8 flex flex-col bg-[#FCFBF8] ${
              mobileShowDetail ? "flex" : "hidden lg:flex"
            }`}
          >
            {!selectedLead ? (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-[#F8F1E1] border border-[#EAE3D6] flex items-center justify-center">
                  <FaWhatsapp className="w-7 h-7 text-[#25D366]" />
                </div>
                <p className="font-serif text-lg font-bold text-[#2D1C13]">
                  Select a Customer to Chat on WhatsApp
                </p>
                <p className="text-xs text-[#6B5E55] max-w-sm">
                  All visitors who submit their name and phone number on the website are saved here so you can reply directly from WhatsApp with one click.
                </p>
              </div>
            ) : (
              <>
                <div className="px-5 py-4 bg-white border-b border-[#EAE3D6] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="lg:hidden p-1.5 rounded-lg border border-[#EAE3D6]"
                      aria-label="Back to lead list"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-serif text-lg font-bold text-[#2D1C13]">
                          {selectedLead.customer_name}
                        </h2>
                        <span className="font-mono text-xs bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#EAE3D6] text-[#6B5E55]">
                          {selectedLead.lead_code}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-[#6B5E55]">
                        {selectedLead.phone} • {selectedLead.source}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedLead.status}
                      disabled={updatingStatus}
                      onChange={(e) =>
                        void handleUpdateLeadStatus(
                          selectedLead.id,
                          e.target.value as LeadStatus,
                        )
                      }
                      aria-label="Update lead status"
                      className="px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-semibold text-[#2D1C13]"
                    >
                      {LEAD_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => void handleCopyPhone(selectedLead.phone)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13] cursor-pointer"
                    >
                      {copiedPhone ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy</span>
                    </button>

                    <a
                      href={`tel:${selectedLead.phone}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
                      <span>Call</span>
                    </a>

                    <Link
                      href={adminHref(`/leads/${selectedLead.id}`)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#2D1C13] text-white text-xs font-semibold hover:bg-[#1a0a05]"
                    >
                      <span>Lead Profile</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                {/* Inquiry Summary & Direct WhatsApp Message Builder */}
                <div className="p-5 sm:p-6 space-y-5 flex-1 overflow-y-auto">
                  <div className="rounded-2xl border border-[#EAE3D6] bg-white p-4 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5E55]">
                      Customer Inquiry Details
                    </p>
                    <p className="text-sm font-semibold text-[#2D1C13]">
                      Topic: {selectedLead.topic || "General Inquiry"}
                    </p>
                    {selectedLead.message && (
                      <p className="text-xs text-[#5C4A3E] bg-[#FAF7F2] p-3 rounded-xl border border-[#EAE3D6] whitespace-pre-wrap">
                        {selectedLead.message}
                      </p>
                    )}
                    <p className="text-[11px] text-[#8C7B6E]">
                      Submitted: {formatAdminDateTime(selectedLead.created_at)}
                    </p>
                  </div>

                  {/* Quick Templates */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#2D1C13]">
                      Quick Reply Templates
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {REPLY_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.label}
                          type="button"
                          onClick={() => setDraftMessage(tpl.build(selectedLead))}
                          className="px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-white hover:border-[#C5A059] hover:bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13] cursor-pointer"
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Message Composer */}
                  <div className="space-y-2">
                    <label
                      htmlFor="direct-wa-reply"
                      className="block text-xs font-bold text-[#2D1C13]"
                    >
                      WhatsApp Message to {selectedLead.customer_name} ({selectedLead.phone})
                    </label>
                    <textarea
                      id="direct-wa-reply"
                      rows={5}
                      value={draftMessage}
                      onChange={(e) => setDraftMessage(e.target.value)}
                      className="w-full p-4 rounded-2xl border border-[#EAE3D6] bg-white text-sm text-[#2D1C13] focus:outline-none focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/15"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <p className="text-xs text-[#6B5E55]">
                      Clicking &ldquo;Open Chat on WhatsApp&rdquo; opens WhatsApp directly with this message and marks New leads as Contacted.
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleOpenCustomerWhatsApp(selectedLead)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-sm font-bold shadow-md cursor-pointer"
                    >
                      <FaWhatsapp className="w-4 h-4" />
                      <span>Open Chat on WhatsApp</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Optional Meta Webhook Threads view (only reachable if webhook conversations exist) */
        <div className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_24px_rgba(45,28,19,0.04)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px] max-h-[75vh]">
          <div className="lg:col-span-4 border-r border-[#EAE3D6] overflow-y-auto divide-y divide-[#EAE3D6] bg-[#FAF7F2]">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => void openApiConversation(conv.id)}
                className={`w-full text-left px-4 py-3.5 cursor-pointer ${
                  conv.id === selectedConvId
                    ? "bg-white border-l-4 border-l-[#C5A059]"
                    : "hover:bg-white/70"
                }`}
              >
                <div className="flex justify-between gap-2">
                  <span className="font-semibold text-sm text-[#2D1C13]">
                    {conv.customer_name || conv.customer_phone}
                  </span>
                  {conv.unread_count > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#25D366] text-white text-[10px] font-bold">
                      {conv.unread_count}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6B5E55] truncate mt-1">
                  {conv.last_message_preview}
                </p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 flex flex-col bg-[#FCFBF8]">
            {!activeDetail ? (
              <div className="flex-1 flex items-center justify-center text-xs text-[#6B5E55]">
                Select a conversation
              </div>
            ) : (
              <>
                <div className="px-5 py-3.5 bg-white border-b border-[#EAE3D6] flex items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                      {activeDetail.conversation.customer_name ||
                        activeDetail.conversation.customer_phone}
                    </h2>
                    <p className="font-mono text-xs text-[#6B5E55]">
                      {activeDetail.conversation.customer_phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!activeDetail.conversation.linked_lead && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleCreateLeadFromConversation(
                            activeDetail.conversation,
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#2D1C13] text-white text-xs font-semibold cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Save as Lead</span>
                      </button>
                    )}
                    <a
                      href={buildCustomerWhatsAppUrl(
                        activeDetail.conversation.customer_phone,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold"
                    >
                      <FaWhatsapp className="w-3.5 h-3.5" />
                      <span>Open WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F6F1E7]/50">
                  {loadingThread ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
                    </div>
                  ) : (
                    activeDetail.messages.map((msg) => {
                      const isOutbound = msg.direction === "outbound";
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${
                            isOutbound ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                              isOutbound
                                ? "bg-[#2D1C13] text-[#FCFBF8]"
                                : "bg-white text-[#2D1C13] border border-[#EAE3D6]"
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{msg.body}</p>
                            <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-75">
                              <span>
                                {formatAdminDateTime(msg.message_timestamp)}
                              </span>
                              {isOutbound && (
                                <WhatsAppStatusIndicator status={msg.status} />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {envStatus.canSendCloudApi && (
                  <form
                    onSubmit={handleSendCloudReply}
                    className="p-3.5 bg-white border-t border-[#EAE3D6] flex gap-2"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Reply via Meta Cloud API..."
                      className="flex-1 px-3.5 py-2 rounded-xl border border-[#EAE3D6] text-sm"
                    />
                    <button
                      type="submit"
                      disabled={sendingApi || !replyText.trim()}
                      className="px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold cursor-pointer"
                    >
                      Send
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
