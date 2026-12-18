"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Copy,
  Check,
  Phone,
  Eye,
  Plus,
  X,
  RotateCcw,
  Loader2,
  Users,
  Trash2,
} from "lucide-react";
import { FaWhatsapp } from "@/components/ui/social-icons";
import { toast } from "sonner";
import { adminHref } from "@/lib/admin-routes";
import {
  LEAD_STATUSES,
  type LeadRecord,
  type LeadStatus,
} from "@/lib/crm-types";
import { buildCustomerWhatsAppUrl } from "@/lib/phone";
import {
  LeadStatusBadge,
  formatAdminDateTime,
} from "@/components/admin/StatusBadge";

interface LeadsClientProps {
  initialLeads: LeadRecord[];
  topics: string[];
  initialFilters: {
    search: string;
    status: string;
    topic: string;
    dateFrom: string;
    dateTo: string;
  };
}

export default function LeadsClient({
  initialLeads,
  topics,
  initialFilters,
}: LeadsClientProps) {
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [search, setSearch] = useState(initialFilters.search);
  const [statusFilter, setStatusFilter] = useState(initialFilters.status);
  const [topicFilter, setTopicFilter] = useState(initialFilters.topic);
  const [dateFrom, setDateFrom] = useState(initialFilters.dateFrom);
  const [dateTo, setDateTo] = useState(initialFilters.dateTo);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteLead, setConfirmDeleteLead] = useState<LeadRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Add Manual Lead modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newTopic, setNewTopic] = useState(topics[0] || "Online Quran & Tajweed");
  const [newMessage, setNewMessage] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchFilteredLeads = async (overrides?: {
    search?: string;
    status?: string;
    topic?: string;
    dateFrom?: string;
    dateTo?: string;
  }) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      const s = overrides?.search ?? search;
      const st = overrides?.status ?? statusFilter;
      const tp = overrides?.topic ?? topicFilter;
      const df = overrides?.dateFrom ?? dateFrom;
      const dt = overrides?.dateTo ?? dateTo;

      if (s.trim()) qs.set("search", s.trim());
      if (st && st !== "all") qs.set("status", st);
      if (tp && tp !== "all") qs.set("topic", tp);
      if (df) qs.set("dateFrom", df);
      if (dt) qs.set("dateTo", dt);

      const res = await fetch(`/api/admin/leads?${qs.toString()}`);
      const data = (await res.json()) as { leads?: LeadRecord[]; error?: string };
      if (!res.ok) {
        toast.error(data.error || "Failed loading leads.");
        return;
      }
      setLeads(data.leads || []);
    } catch {
      toast.error("Network error while filtering leads.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setUpdatingId(leadId);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        toast.error(data.error || "Failed updating status.");
        return;
      }
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? data.lead! : item)),
      );
      toast.success(`Status updated to ${nextStatus}`);
    } catch {
      toast.error("Failed updating lead status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyPhone = async (lead: LeadRecord) => {
    try {
      await navigator.clipboard.writeText(lead.phone);
      setCopiedId(lead.id);
      toast.success(`Copied ${lead.phone}`);
      setTimeout(() => setCopiedId((prev) => (prev === lead.id ? null : prev)), 2000);
    } catch {
      toast.error("Unable to copy phone number.");
    }
  };

  const handleDeleteLead = async (lead: LeadRecord) => {
    setDeletingId(lead.id);
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "Failed deleting lead.");
        return;
      }
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      setConfirmDeleteLead(null);
      toast.success(`Lead ${lead.lead_code} deleted`);
    } catch {
      toast.error("Network error deleting lead.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setTopicFilter("all");
    setDateFrom("");
    setDateTo("");
    void fetchFilteredLeads({
      search: "",
      status: "all",
      topic: "all",
      dateFrom: "",
      dateTo: "",
    });
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: newName,
          phone: newPhone,
          topic: newTopic || null,
          message: newMessage || null,
          source: "Manual",
        }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        toast.error(data.error || "Failed creating lead.");
        return;
      }

      toast.success(`Lead ${data.lead.lead_code} added`);
      setShowAddModal(false);
      setNewName("");
      setNewPhone("");
      setNewMessage("");
      void fetchFilteredLeads();
    } catch {
      toast.error("Network error adding lead.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C5A059]">
            Inquiry Pipeline
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1C13] mt-0.5">
            Leads Management
          </h1>
          <p className="text-sm text-[#6B5E55] mt-1">
            Track website inquiries, update follow-up statuses, and reach prospective students directly.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D1C13] hover:bg-[#1a0a05] text-[#FCFBF8] text-xs font-semibold shadow-sm transition-colors cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4 text-[#C5A059]" />
          <span>Add Manual Lead</span>
        </button>
      </div>

      {/* Filters Card */}
      <div className="rounded-2xl bg-white border border-[#EAE3D6] p-4 sm:p-5 shadow-[0_4px_20px_rgba(45,28,19,0.03)] space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchFilteredLeads();
          }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#9D8D7F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, or lead ID..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm text-[#2D1C13] placeholder:text-[#9D8D7F] focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          {/* Topic Filter */}
          <select
            value={topicFilter}
            onChange={(e) => {
              const val = e.target.value;
              setTopicFilter(val);
              void fetchFilteredLeads({ topic: val });
            }}
            aria-label="Filter by topic"
            className="px-3 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm text-[#2D1C13] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Topics</option>
            {topics.map((tp) => (
              <option key={tp} value={tp}>
                {tp}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              const val = e.target.value;
              setStatusFilter(val);
              void fetchFilteredLeads({ status: val });
            }}
            aria-label="Filter by status"
            className="px-3 py-2.5 rounded-xl border border-[#EAE3D6] bg-[#FCFBF8] text-sm text-[#2D1C13] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">All Statuses</option>
            {LEAD_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#b58e44] text-[#1a0a05] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Filter className="w-4 h-4" />
            )}
            <span>Apply</span>
          </button>
        </form>

        {/* Date Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0E9DC] text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-semibold text-[#6B5E55]">Date Range:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                const val = e.target.value;
                setDateFrom(val);
                void fetchFilteredLeads({ dateFrom: val });
              }}
              aria-label="From date"
              className="px-2.5 py-1.5 rounded-lg border border-[#EAE3D6] bg-[#FCFBF8] text-[#2D1C13]"
            />
            <span className="text-[#9D8D7F]">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                const val = e.target.value;
                setDateTo(val);
                void fetchFilteredLeads({ dateTo: val });
              }}
              aria-label="To date"
              className="px-2.5 py-1.5 rounded-lg border border-[#EAE3D6] bg-[#FCFBF8] text-[#2D1C13]"
            />
            <button
              type="button"
              onClick={() => {
                const today = new Date().toISOString().slice(0, 10);
                setDateFrom(today);
                setDateTo(today);
                void fetchFilteredLeads({ dateFrom: today, dateTo: today });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[#EAE3D6] bg-[#FAF7F2] hover:bg-[#F3ECE0] text-[#2D1C13] font-medium cursor-pointer"
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#6B5E55] font-medium">
              {leads.length} lead{leads.length === 1 ? "" : "s"} shown
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-[#532c1b] hover:underline font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Leads List / Table */}
      <div className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
        {loading && leads.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#6B5E55] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#C5A059]" />
            <span>Loading leads...</span>
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users className="w-8 h-8 mx-auto text-[#C5A059]" />
            <p className="font-serif text-lg font-semibold text-[#2D1C13]">
              No matching leads found
            </p>
            <p className="text-xs text-[#6B5E55]">
              Adjust your search filters or wait for new website inquiries to arrive.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF7F2] border-b border-[#EAE3D6] text-[11px] font-bold uppercase tracking-wider text-[#6B5E55]">
                    <th className="py-3.5 px-3 xl:px-4">Customer Name</th>
                    <th className="py-3.5 px-3 xl:px-4">Phone Number</th>
                    <th className="py-3.5 px-3 xl:px-4">Topic</th>
                    <th className="py-3.5 px-3 xl:px-4">Source</th>
                    <th className="py-3.5 px-3 xl:px-4">Status</th>
                    <th className="py-3.5 px-3 xl:px-4">Date</th>
                    <th className="py-3.5 px-3 xl:px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E9DC] text-sm">
                  {leads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-[#FCFBF8] transition-colors"
                    >
                      <td className="py-3.5 px-3 xl:px-4">
                        <Link
                          href={adminHref(`/leads/${lead.id}`)}
                          className="font-semibold text-[#2D1C13] hover:text-[#532c1b] hover:underline block"
                        >
                          {lead.customer_name}
                        </Link>
                        <span className="font-mono text-[11px] text-[#8C7B6E]">
                          {lead.lead_code}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 xl:px-4 font-mono text-xs text-[#2D1C13] whitespace-nowrap">
                        {lead.phone}
                      </td>
                      <td className="py-3.5 px-3 xl:px-4 text-xs text-[#5C4A3E] max-w-[180px] truncate">
                        {lead.topic || "General Inquiry"}
                      </td>
                      <td className="py-3.5 px-3 xl:px-4">
                        <span className="inline-flex px-2 py-0.5 rounded-md bg-[#FAF7F2] border border-[#EAE3D6] text-[11px] font-medium text-[#5C4A3E] whitespace-nowrap">
                          {lead.source}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 xl:px-4">
                        <div className="flex items-center gap-2">
                          <select
                            value={lead.status}
                            disabled={updatingId === lead.id}
                            onChange={(e) =>
                              void handleStatusChange(
                                lead.id,
                                e.target.value as LeadStatus,
                              )
                            }
                            aria-label={`Update status for ${lead.customer_name}`}
                            className="px-2 py-1 rounded-lg border border-[#EAE3D6] bg-white text-xs font-semibold text-[#2D1C13] focus:outline-none focus:border-[#C5A059] cursor-pointer disabled:opacity-50"
                          >
                            {LEAD_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 xl:px-4 text-xs text-[#6B5E55] whitespace-nowrap">
                        {formatAdminDateTime(lead.created_at)}
                      </td>
                      <td className="py-3.5 px-3 xl:px-4">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={adminHref(`/leads/${lead.id}`)}
                            title="Open lead details"
                            className="p-1.5 rounded-lg border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-[#2D1C13]"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => void handleCopyPhone(lead)}
                            title="Copy phone number"
                            className="p-1.5 rounded-lg border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-[#2D1C13] cursor-pointer"
                          >
                            {copiedId === lead.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <a
                            href={`tel:${lead.phone}`}
                            title="Call customer"
                            className="p-1.5 rounded-lg border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-[#2D1C13]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={buildCustomerWhatsAppUrl(lead.phone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open WhatsApp chat with customer"
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                          >
                            <FaWhatsapp className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteLead(lead)}
                            disabled={deletingId === lead.id}
                            title="Delete lead"
                            aria-label={`Delete lead ${lead.customer_name}`}
                            className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-[#F0E9DC]">
              {leads.map((lead) => (
                <div key={lead.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={adminHref(`/leads/${lead.id}`)}
                        className="font-semibold text-sm text-[#2D1C13] hover:underline"
                      >
                        {lead.customer_name}
                      </Link>
                      <p className="font-mono text-xs text-[#6B5E55]">
                        {lead.lead_code} • {lead.phone}
                      </p>
                    </div>
                    <LeadStatusBadge status={lead.status} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5E55]">
                    <span>{lead.topic || "General Inquiry"}</span>
                    <span>{formatAdminDateTime(lead.created_at)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <select
                      value={lead.status}
                      disabled={updatingId === lead.id}
                      onChange={(e) =>
                        void handleStatusChange(
                          lead.id,
                          e.target.value as LeadStatus,
                        )
                      }
                      aria-label={`Mobile status for ${lead.customer_name}`}
                      className="px-2.5 py-1.5 rounded-lg border border-[#EAE3D6] bg-[#FCFBF8] text-xs font-semibold text-[#2D1C13]"
                    >
                      {LEAD_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <Link
                      href={adminHref(`/leads/${lead.id}`)}
                      className="px-3 py-1.5 rounded-lg bg-[#2D1C13] text-white text-xs font-semibold"
                    >
                      Details
                    </Link>

                    <button
                      type="button"
                      onClick={() => void handleCopyPhone(lead)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#EAE3D6] text-xs font-medium"
                    >
                      {copiedId === lead.id ? "Copied" : "Copy"}
                    </button>

                    <a
                      href={`tel:${lead.phone}`}
                      className="px-2.5 py-1.5 rounded-lg border border-[#EAE3D6] text-xs font-medium"
                    >
                      Call
                    </a>

                    <a
                      href={buildCustomerWhatsAppUrl(lead.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <FaWhatsapp className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setConfirmDeleteLead(lead)}
                      disabled={deletingId === lead.id}
                      className="px-2.5 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Add Manual Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#FCFBF8] border border-[#EAE3D6] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#1a0a05] text-[#FCFBF8] flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold">Add Manual Lead</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2D1C13]">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Muhammad Ahmed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2D1C13]">
                  Phone Number (International format) *
                </label>
                <input
                  type="tel"
                  required
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2D1C13]">
                  Topic / Course Interest
                </label>
                <input
                  type="text"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  placeholder="Online Quran & Tajweed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2D1C13]">
                  Initial Notes
                </label>
                <textarea
                  rows={3}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EAE3D6] bg-white text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#EAE3D6] text-xs font-semibold text-[#6B5E55]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 rounded-xl bg-[#2D1C13] text-[#FCFBF8] text-xs font-semibold hover:bg-[#1a0a05] disabled:opacity-60"
                >
                  {creating ? "Saving..." : "Save Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#FCFBF8] border border-[#EAE3D6] shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-[#1a0a05] text-[#FCFBF8] flex items-center justify-between">
              <h2 className="font-serif text-base font-bold">Delete Lead</h2>
              <button
                type="button"
                onClick={() => setConfirmDeleteLead(null)}
                disabled={deletingId === confirmDeleteLead.id}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#2D1C13]">
                Are you sure you want to remove{" "}
                <strong className="font-semibold">{confirmDeleteLead.customer_name}</strong>{" "}
                <span className="font-mono text-xs text-[#6B5E55]">
                  ({confirmDeleteLead.lead_code})
                </span>
                ? This will also remove its notes and activity history.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteLead(null)}
                  disabled={deletingId === confirmDeleteLead.id}
                  className="px-4 py-2 rounded-xl border border-[#EAE3D6] text-xs font-semibold text-[#6B5E55] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteLead(confirmDeleteLead)}
                  disabled={deletingId === confirmDeleteLead.id}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {deletingId === confirmDeleteLead.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {deletingId === confirmDeleteLead.id ? "Deleting..." : "Delete Lead"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
