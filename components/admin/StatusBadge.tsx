import { Check, CheckCheck, AlertCircle, Clock } from "lucide-react";
import type { LeadStatus, WhatsAppMessageStatus } from "@/lib/crm-types";

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: "bg-amber-50 text-amber-800 border-amber-200",
  Contacted: "bg-sky-50 text-sky-800 border-sky-200",
  Qualified: "bg-purple-50 text-purple-800 border-purple-200",
  Converted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Closed: "bg-stone-100 text-stone-600 border-stone-200",
};

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_STYLES[status] || STATUS_STYLES.New}`}
    >
      {status}
    </span>
  );
}

export function WhatsAppStatusIndicator({
  status,
}: {
  status: WhatsAppMessageStatus;
}) {
  if (status === "read") {
    return (
      <span title="Read" className="inline-flex items-center text-sky-400">
        <CheckCheck className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (status === "delivered") {
    return (
      <span title="Delivered" className="inline-flex items-center text-stone-300">
        <CheckCheck className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (status === "sent") {
    return (
      <span title="Sent" className="inline-flex items-center text-stone-300">
        <Check className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span title="Failed to deliver" className="inline-flex items-center text-red-400">
        <AlertCircle className="w-3.5 h-3.5" />
      </span>
    );
  }
  if (status === "queued") {
    return (
      <span title="Queued" className="inline-flex items-center text-stone-300">
        <Clock className="w-3.5 h-3.5" />
      </span>
    );
  }
  return null;
}

export function formatAdminDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
