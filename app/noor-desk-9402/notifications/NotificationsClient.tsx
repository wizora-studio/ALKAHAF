"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Check, Sparkles, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { adminHref } from "@/lib/admin-routes";
import type { NotificationRecord } from "@/lib/crm-types";
import { formatAdminDateTime } from "@/components/admin/StatusBadge";

export default function NotificationsClient({
  initialNotifications,
  initialUnreadCount,
}: {
  initialNotifications: NotificationRecord[];
  initialUnreadCount: number;
}) {
  const [notifications, setNotifications] =
    useState<NotificationRecord[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [updating, setUpdating] = useState(false);

  const visibleList =
    filter === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications;

  const handleMarkRead = async (id: string) => {
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await res.json()) as { unreadCount?: number };
      if (!res.ok) return;

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, is_read: true, read_at: new Date().toISOString() }
            : item,
        ),
      );
      if (typeof data.unreadCount === "number") {
        setUnreadCount(data.unreadCount);
      }
    } catch {
      toast.error("Failed marking notification read.");
    }
  };

  const handleMarkAllRead = async () => {
    setUpdating(true);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "mark_all_read" }),
      });
      if (!res.ok) {
        toast.error("Failed updating notifications.");
        return;
      }
      const now = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((item) => ({ ...item, is_read: true, read_at: now })),
      );
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed updating notifications.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C5A059]">
            Activity Alerts
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1C13] mt-0.5">
            Notifications
          </h1>
          <p className="text-sm text-[#6B5E55] mt-1">
            {unreadCount} unread notification{unreadCount === 1 ? "" : "s"} across website inquiries and WhatsApp messages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#EAE3D6] bg-white p-1">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                filter === "all"
                  ? "bg-[#2D1C13] text-white"
                  : "text-[#6B5E55] hover:text-[#2D1C13]"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                filter === "unread"
                  ? "bg-[#2D1C13] text-white"
                  : "text-[#6B5E55] hover:text-[#2D1C13]"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={updating}
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C5A059] hover:bg-[#b58e44] text-[#1a0a05] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
        {visibleList.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Bell className="w-8 h-8 mx-auto text-[#C5A059]" />
            <p className="font-serif text-lg font-semibold text-[#2D1C13]">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </p>
            <p className="text-xs text-[#6B5E55]">
              New website leads and WhatsApp messages automatically create alerts here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0E9DC]">
            {visibleList.map((notif) => (
              <div
                key={notif.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  notif.is_read ? "bg-white" : "bg-[#FCF8EE]"
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl border shrink-0 ${
                      notif.type === "whatsapp_message"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                        : "bg-[#F8F1E1] border-[#EAE3D6] text-[#2D1C13]"
                    }`}
                  >
                    {notif.type === "whatsapp_message" ? (
                      <MessageSquare className="w-4 h-4" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-[#C5A059]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!notif.is_read && (
                        <span className="w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
                      )}
                      <p className="text-sm font-bold text-[#2D1C13]">
                        {notif.title}
                      </p>
                    </div>
                    <p className="text-xs text-[#5C4A3E] mt-1">{notif.message}</p>
                    <p className="text-[11px] text-[#8C7B6E] mt-1">
                      {formatAdminDateTime(notif.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {notif.lead_id && (
                    <Link
                      href={adminHref(`/leads/${notif.lead_id}`)}
                      className="px-3 py-1.5 rounded-lg border border-[#EAE3D6] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#2D1C13]"
                    >
                      Open Lead
                    </Link>
                  )}
                  {notif.conversation_id && (
                    <Link
                      href={adminHref(`/inbox?conversation=${notif.conversation_id}`)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800"
                    >
                      Open Chat
                    </Link>
                  )}
                  {!notif.is_read && (
                    <button
                      type="button"
                      onClick={() => void handleMarkRead(notif.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2D1C13] text-white text-xs font-medium cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Read</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
