"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  Copy,
  Check,
  Calendar,
  Tag,
  Globe,
  StickyNote,
  Activity,
  MessageSquare,
  Send,
  Loader2,
  Mail,
  MapPin,
  Trash2,
} from "lucide-react";
import { FaWhatsapp } from "@/components/ui/social-icons";
import { toast } from "sonner";
import { adminHref } from "@/lib/admin-routes";
import {
  LEAD_STATUSES,
  type LeadActivityRecord,
  type LeadNoteRecord,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/crm-types";
import { buildCustomerWhatsAppUrl } from "@/lib/phone";
import type { LeadDetailsBundle } from "@/services/leads.service";
import {
  LeadStatusBadge,
  formatAdminDateTime,
} from "@/components/admin/StatusBadge";

export default function LeadDetailClient({
  initialDetails,
}: {
  initialDetails: LeadDetailsBundle;
}) {
  const router = useRouter();
  const [lead, setLead] = useState<LeadRecord>(initialDetails.lead);
  const [notes, setNotes] = useState<LeadNoteRecord[]>(initialDetails.notes);
  const [activities, setActivities] = useState<LeadActivityRecord[]>(
    initialDetails.activities,
  );
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const refreshDetails = async () => {
    const res = await fetch(`/api/admin/leads/${lead.id}`);
    if (res.ok) {
      const fresh = (await res.json()) as LeadDetailsBundle;
      setLead(fresh.lead);
      setNotes(fresh.notes);
      setActivities(fresh.activities);
    }
  };

  const handleStatusUpdate = async (nextStatus: LeadStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        toast.error(data.error || "Failed updating status.");
        return;
      }
      setLead(data.lead);
      toast.success(`Lead moved to ${nextStatus}`);
      await refreshDetails();
    } catch {
      toast.error("Network error updating status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = noteInput.trim();
    if (!content) return;
    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = (await res.json()) as {
        note?: LeadNoteRecord;
        error?: string;
      };
      if (!res.ok || !data.note) {
        toast.error(data.error || "Failed saving note.");
        return;
      }
      setNotes((prev) => [data.note!, ...prev]);
      setNoteInput("");
      toast.success("Private note added");
      await refreshDetails();
    } catch {
      toast.error("Network error adding note.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lead.phone);
      setCopied(true);
      toast.success(`Copied ${lead.phone}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy phone number.");
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete lead ${lead.customer_name} (${lead.lead_code})?`)) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Failed deleting lead.");
        return;
      }
      toast.success(`Lead ${lead.lead_code} deleted`);
      router.push(adminHref("/leads"));
      router.refresh();
    } catch {
      toast.error("Network error deleting lead.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href={adminHref("/leads")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#532c1b] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Leads</span>
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1C13]">
              {lead.customer_name}
            </h1>
            <LeadStatusBadge status={lead.status} />
            <span className="font-mono text-xs bg-[#FAF7F2] px-2.5 py-1 rounded-lg border border-[#EAE3D6] text-[#6B5E55]">
              {lead.lead_code}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13] cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? "Copied Phone" : "Copy Phone"}</span>
          </button>

          <a
            href={`tel:${lead.phone}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13]"
          >
            <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Call</span>
          </a>

          <a
            href={buildCustomerWhatsAppUrl(
              lead.phone,
              `Assalamu Alaikum ${lead.customer_name}, thank you for contacting Al Kahaf Academy regarding ${lead.topic || "Quran classes"} (${lead.lead_code}).`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold shadow-sm"
          >
            <FaWhatsapp className="w-4 h-4" />
            <span>WhatsApp Customer</span>
          </a>

          <button
            type="button"
            onClick={() => void handleDelete()}
            disabled={deleting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {deleting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>{deleting ? "Deleting..." : "Delete"}</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Core Lead Profile + Status Control */}
        <div className="space-y-6">
          <section className="rounded-2xl bg-white border border-[#EAE3D6] p-5 shadow-[0_4px_20px_rgba(45,28,19,0.03)] space-y-4">
            <h2 className="font-serif text-base font-bold text-[#2D1C13] border-b border-[#F0E9DC] pb-3">
              Lead Information
            </h2>

            <dl className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-2">
                <dt className="text-xs font-medium text-[#6B5E55] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Phone</span>
                </dt>
                <dd className="font-mono text-xs font-semibold text-[#2D1C13]">
                  {lead.phone}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-2">
                <dt className="text-xs font-medium text-[#6B5E55] flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Selected Topic</span>
                </dt>
                <dd className="text-xs font-semibold text-[#2D1C13] text-right">
                  {lead.topic || "General Inquiry"}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-2">
                <dt className="text-xs font-medium text-[#6B5E55] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Source</span>
                </dt>
                <dd className="text-xs font-semibold text-[#2D1C13]">
                  {lead.source}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-2">
                <dt className="text-xs font-medium text-[#6B5E55] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Submitted</span>
                </dt>
                <dd className="text-xs text-[#2D1C13] text-right">
                  {formatAdminDateTime(lead.created_at)}
                </dd>
              </div>

              {lead.email && (
                <div className="flex items-start justify-between gap-2">
                  <dt className="text-xs font-medium text-[#6B5E55] flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Email</span>
                  </dt>
                  <dd className="text-xs text-[#2D1C13] truncate max-w-[190px]">
                    {lead.email}
                  </dd>
                </div>
              )}

              {(lead.country || lead.city) && (
                <div className="flex items-start justify-between gap-2">
                  <dt className="text-xs font-medium text-[#6B5E55] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Location</span>
                  </dt>
                  <dd className="text-xs text-[#2D1C13] text-right">
                    {[lead.city, lead.country].filter(Boolean).join(", ")}
                  </dd>
                </div>
              )}
            </dl>

            {lead.message && (
              <div className="pt-3 border-t border-[#F0E9DC] space-y-1">
                <p className="text-xs font-semibold text-[#6B5E55]">
                  Visitor Message
                </p>
                <p className="text-xs text-[#2D1C13] bg-[#FAF7F2] rounded-xl p-3 border border-[#EAE3D6] whitespace-pre-wrap">
                  {lead.message}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-[#F0E9DC] space-y-2">
              <label
                htmlFor="lead-detail-status"
                className="block text-xs font-bold text-[#2D1C13]"
              >
                Update Lead Status
              </label>
              <select
                id="lead-detail-status"
                value={lead.status}
                disabled={updatingStatus}
                onChange={(e) =>
                  void handleStatusUpdate(e.target.value as LeadStatus)
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm font-semibold text-[#2D1C13] focus:outline-none focus:border-[#C5A059]"
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Linked WhatsApp Conversation */}
          <section className="rounded-2xl bg-white border border-[#EAE3D6] p-5 shadow-[0_4px_20px_rgba(45,28,19,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-base font-bold text-[#2D1C13] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp Inbox Link</span>
              </h2>
              {initialDetails.conversation && (
                <Link
                  href={adminHref(`/inbox?conversation=${initialDetails.conversation.id}`)}
                  className="text-xs font-semibold text-[#532c1b] hover:underline"
                >
                  Open Chat →
                </Link>
              )}
            </div>

            {!initialDetails.conversation ? (
              <p className="text-xs text-[#6B5E55]">
                No Cloud API conversation linked yet for {lead.phone}. Incoming messages from this customer number will automatically link here.
              </p>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-[#6B5E55]">
                  {initialDetails.recentMessages.length} synced message(s) • Last preview:{" "}
                  <span className="font-medium text-[#2D1C13]">
                    {initialDetails.conversation.last_message_preview || "—"}
                  </span>
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right 2 Columns: Notes + Activity History */}
        <div className="lg:col-span-2 space-y-6">
          {/* Private Admin Notes */}
          <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2] flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-[#C5A059]" />
              <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                Private Admin Notes
              </h2>
            </div>

            <div className="p-5 space-y-5">
              <form onSubmit={handleAddNote} className="space-y-3">
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Write private follow-up notes (e.g., preferred class timing, trial scheduled, parent preferences)..."
                  className="w-full px-4 py-3 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm text-[#2D1C13] placeholder:text-[#9D8D7F] focus:outline-none focus:border-[#C5A059]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingNote || !noteInput.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2D1C13] hover:bg-[#1a0a05] text-[#FCFBF8] text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {savingNote ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5 text-[#C5A059]" />
                    )}
                    <span>Add Private Note</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {notes.length === 0 ? (
                  <p className="text-xs text-[#6B5E55] text-center py-4">
                    No private notes added yet.
                  </p>
                ) : (
                  notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs text-[#6B5E55]">
                        <span className="font-semibold text-[#2D1C13]">
                          {note.author_name}
                        </span>
                        <span>{formatAdminDateTime(note.created_at)}</span>
                      </div>
                      <p className="text-sm text-[#2D1C13] whitespace-pre-wrap">
                        {note.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Activity History */}
          <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2] flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C5A059]" />
              <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                Activity History
              </h2>
            </div>

            <div className="divide-y divide-[#F0E9DC]">
              {activities.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6B5E55]">
                  No activity logged yet.
                </div>
              ) : (
                activities.map((act) => (
                  <div key={act.id} className="px-5 py-3.5 flex items-start gap-3">
                    <span className="mt-1.5 w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#2D1C13]">
                        <span className="font-semibold">{act.actor_name}:</span>{" "}
                        {act.description}
                      </p>
                      <p className="text-[11px] text-[#8C7B6E] mt-0.5">
                        {formatAdminDateTime(act.created_at)} • {act.action_type}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
