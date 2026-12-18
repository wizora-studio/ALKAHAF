import Link from "next/link";
import {
  Users,
  Sparkles,
  CalendarCheck,
  PhoneCall,
  UserCheck,
  Award,
  MessageSquare,
  Bell,
  Activity,
  ArrowRight,
  Clock,
} from "lucide-react";
import { requireAdminPage } from "@/lib/admin-auth";
import { adminHref } from "@/lib/admin-routes";
import { getDashboardOverview } from "@/services/leads.service";
import {
  LeadStatusBadge,
  formatAdminDateTime,
} from "@/components/admin/StatusBadge";
import { buildCustomerWhatsAppUrl } from "@/lib/phone";
import { FaWhatsapp } from "@/components/ui/social-icons";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage();
  const overview = await getDashboardOverview({ includeAcademyStats: false });
  const { stats } = overview;

  const kpiCards = [
    {
      label: "Total Leads",
      value: stats.totalLeads,
      icon: Users,
      accent: "bg-[#F8F1E1] text-[#2D1C13] border-[#EAE3D6]",
      href: adminHref("/leads"),
    },
    {
      label: "New Leads",
      value: stats.newLeads,
      icon: Sparkles,
      accent: "bg-amber-50 text-amber-800 border-amber-200",
      href: adminHref("/leads?status=New"),
    },
    {
      label: "Leads Received Today",
      value: stats.leadsToday,
      icon: CalendarCheck,
      accent: "bg-[#FAF7F2] text-[#532c1b] border-[#EAE3D6]",
      href: adminHref("/leads"),
    },
    {
      label: "Contacted Leads",
      value: stats.contactedLeads,
      icon: PhoneCall,
      accent: "bg-sky-50 text-sky-800 border-sky-200",
      href: adminHref("/leads?status=Contacted"),
    },
    {
      label: "Qualified Leads",
      value: stats.qualifiedLeads,
      icon: UserCheck,
      accent: "bg-purple-50 text-purple-800 border-purple-200",
      href: adminHref("/leads?status=Qualified"),
    },
    {
      label: "Converted Leads",
      value: stats.convertedLeads,
      icon: Award,
      accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
      href: adminHref("/leads?status=Converted"),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C5A059]">
            Al Kahaf Academy CRM
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D1C13] mt-0.5">
            Assalamu Alaikum, {admin.name}
          </h1>
          <p className="text-sm text-[#6B5E55] mt-1">
            Real-time overview of website inquiries, lead pipeline progress, and WhatsApp follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={adminHref("/builder")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#b28b42] text-[#1a0a05] text-xs font-bold hover:brightness-105 transition-all shadow-sm"
          >
            <span>Visual Page Builder</span>
          </Link>
          <Link
            href={adminHref("/blogs")}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE3D6] text-[#2D1C13] text-xs font-semibold hover:border-[#C5A059] transition-colors"
          >
            <span>Blog Management</span>
          </Link>
          <Link
            href={adminHref("/media")}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE3D6] text-[#2D1C13] text-xs font-semibold hover:border-[#C5A059] transition-colors"
          >
            <span>Media Library</span>
          </Link>
          <Link
            href={adminHref("/seo")}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#EAE3D6] text-[#2D1C13] text-xs font-semibold hover:border-[#C5A059] transition-colors"
          >
            <span>Technical SEO</span>
          </Link>
          <Link
            href={adminHref("/leads")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2D1C13] text-[#FCFBF8] text-xs font-semibold hover:bg-[#1a0a05] transition-colors shadow-sm"
          >
            <Users className="w-4 h-4 text-[#C5A059]" />
            <span>Manage Leads</span>
          </Link>
          <Link
            href={adminHref("/inbox")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EAE3D6] text-[#2D1C13] text-xs font-semibold hover:bg-[#FAF7F2] transition-colors shadow-sm"
          >
            <MessageSquare className="w-4 h-4 text-[#25D366]" />
            <span>WhatsApp Chats</span>
            {stats.unreadWhatsAppMessages > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {stats.unreadWhatsAppMessages}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* New Lead Notification Alert */}
      {(stats.unreadNotifications > 0 || stats.newLeads > 0) && (
        <div className="rounded-2xl border border-[#C5A059]/45 bg-gradient-to-r from-[#F8F1E1] to-[#FAF7F2] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#2D1C13] text-[#C5A059] shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#2D1C13]">
                {stats.newLeads > 0
                  ? `${stats.newLeads} New Lead${stats.newLeads === 1 ? "" : "s"} Awaiting Follow-up`
                  : `${stats.unreadNotifications} Unread Notification${stats.unreadNotifications === 1 ? "" : "s"}`}
              </p>
              <p className="text-xs text-[#6B5E55]">
                {stats.unreadNotifications} unread alert{stats.unreadNotifications === 1 ? "" : "s"} across website forms and WhatsApp activity.
              </p>
            </div>
          </div>
          <Link
            href={adminHref("/notifications")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D1C13] hover:text-[#532c1b] bg-white px-3.5 py-2 rounded-xl border border-[#EAE3D6] shrink-0 self-start sm:self-center"
          >
            <span>Open Notifications</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
          </Link>
        </div>
      )}

      {/* 6 Required Real-DB Lead KPI Cards */}
      <section aria-label="Lead statistics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-2xl bg-white border border-[#EAE3D6] p-5 shadow-[0_4px_20px_rgba(45,28,19,0.03)] hover:border-[#C5A059] transition-all flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6B5E55]">
                    {card.label}
                  </p>
                  <p className="text-3xl font-bold text-[#2D1C13] mt-2 font-serif">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`p-3 rounded-xl border ${card.accent} group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Inquiries */}
        <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#C5A059]" />
              <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                Recent Inquiries
              </h2>
            </div>
            <Link
              href={adminHref("/leads")}
              className="text-xs font-semibold text-[#532c1b] hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E9DC]">
            {overview.recentLeads.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#6B5E55]">
                No website inquiries captured yet. New form submissions will appear here immediately.
              </div>
            ) : (
              overview.recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={adminHref(`/leads/${lead.id}`)}
                  className="block px-5 py-3.5 hover:bg-[#FCFBF8] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-[#2D1C13] truncate">
                          {lead.customer_name}
                        </span>
                        <span className="font-mono text-[11px] text-[#6B5E55] bg-[#FAF7F2] px-1.5 py-0.5 rounded border border-[#EAE3D6]">
                          {lead.lead_code}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B5E55] mt-1 truncate">
                        {lead.phone} • {lead.topic || "General Inquiry"} ({lead.source})
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <LeadStatusBadge status={lead.status} />
                      <p className="text-[11px] text-[#8C7B6E]">
                        {formatAdminDateTime(lead.created_at)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* Latest WhatsApp Quick Chats */}
        <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#25D366]" />
              <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                WhatsApp Follow-Ups
              </h2>
            </div>
            <Link
              href={adminHref("/inbox")}
              className="text-xs font-semibold text-[#532c1b] hover:underline flex items-center gap-1"
            >
              <span>Open WhatsApp Chats</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E9DC]">
            {overview.latestConversations.length > 0 ? (
              overview.latestConversations.map((conv) => (
                <Link
                  key={conv.id}
                  href={adminHref(`/inbox?conversation=${conv.id}`)}
                  className="block px-5 py-3.5 hover:bg-[#FCFBF8] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#2D1C13] truncate">
                          {conv.customer_name || conv.customer_phone}
                        </span>
                        {conv.linked_lead && (
                          <span className="text-[10px] font-mono bg-[#F8F1E1] text-[#2D1C13] px-1.5 py-0.5 rounded border border-[#EAE3D6]">
                            {conv.linked_lead.lead_code}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6B5E55] mt-1 truncate">
                        {conv.last_message_preview || conv.customer_phone}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      {conv.unread_count > 0 && (
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                          {conv.unread_count} unread
                        </span>
                      )}
                      <p className="text-[11px] text-[#8C7B6E]">
                        {formatAdminDateTime(conv.last_message_at || conv.created_at)}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            ) : overview.recentLeads.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#6B5E55]">
                When visitors enter their name &amp; phone in the website WhatsApp widget, their number and 1-click chat link will appear here.
              </div>
            ) : (
              overview.recentLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="px-5 py-3.5 hover:bg-[#FCFBF8] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Link
                      href={adminHref(`/leads/${lead.id}`)}
                      className="font-semibold text-sm text-[#2D1C13] hover:underline truncate block"
                    >
                      {lead.customer_name}
                    </Link>
                    <p className="text-xs text-[#6B5E55] mt-0.5 truncate">
                      {lead.phone} • {lead.topic || "General Inquiry"}
                    </p>
                  </div>
                  <a
                    href={buildCustomerWhatsAppUrl(
                      lead.phone,
                      `Assalamu Alaikum ${lead.customer_name}, thank you for contacting Al Kahaf Academy regarding ${lead.topic || "Quran classes"} (${lead.lead_code}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold shrink-0 shadow-sm"
                  >
                    <FaWhatsapp className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </a>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#C5A059]" />
              <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                Recent Activity
              </h2>
            </div>
          </div>

          <div className="divide-y divide-[#F0E9DC]">
            {overview.recentActivities.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#6B5E55]">
                No lead or WhatsApp activity recorded yet.
              </div>
            ) : (
              overview.recentActivities.map((act) => (
                <div key={act.id} className="px-5 py-3 flex items-start gap-3">
                  <div className="mt-1 w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#2D1C13] leading-relaxed">
                      <span className="font-semibold">{act.actor_name}:</span>{" "}
                      {act.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-[#8C7B6E]">
                      <Clock className="w-3 h-3" />
                      <span>{formatAdminDateTime(act.created_at)}</span>
                      {act.lead_id && (
                        <Link
                          href={adminHref(`/leads/${act.lead_id}`)}
                          className="text-[#532c1b] font-medium hover:underline"
                        >
                          {act.lead_code || "View Lead"}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* New Lead Notifications */}
        <section className="rounded-2xl bg-white border border-[#EAE3D6] shadow-[0_4px_20px_rgba(45,28,19,0.03)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#EAE3D6] bg-[#FAF7F2] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#C5A059]" />
              <h2 className="font-serif text-base font-bold text-[#2D1C13]">
                New Lead Notifications
              </h2>
            </div>
            <Link
              href={adminHref("/notifications")}
              className="text-xs font-semibold text-[#532c1b] hover:underline flex items-center gap-1"
            >
              <span>Manage alerts</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="divide-y divide-[#F0E9DC]">
            {overview.recentNotifications.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-[#6B5E55]">
                You are all caught up — no notifications right now.
              </div>
            ) : (
              overview.recentNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`px-5 py-3.5 ${
                    notif.is_read ? "bg-white" : "bg-[#FCF8EE]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#2D1C13] flex items-center gap-2">
                        {!notif.is_read && (
                          <span className="w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
                        )}
                        <span className="truncate">{notif.title}</span>
                      </p>
                      <p className="text-xs text-[#6B5E55] mt-1">
                        {notif.message}
                      </p>
                    </div>
                    <span className="text-[11px] text-[#8C7B6E] shrink-0">
                      {formatAdminDateTime(notif.created_at)}
                    </span>
                  </div>
                  {(notif.lead_id || notif.conversation_id) && (
                    <div className="mt-2">
                      <Link
                        href={
                          notif.conversation_id
                            ? adminHref(`/inbox?conversation=${notif.conversation_id}`)
                            : adminHref(`/leads/${notif.lead_id}`)
                        }
                        className="text-[11px] font-semibold text-[#532c1b] hover:underline"
                      >
                        {notif.conversation_id
                          ? "Open WhatsApp thread →"
                          : "Open lead details →"}
                      </Link>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
