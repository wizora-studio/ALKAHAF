import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getIsDbAvailable } from "@/lib/db/backend";
import {
  getDashboardOverview,
  type DashboardOverviewData,
} from "@/services/leads.service";

const EMPTY_OVERVIEW: DashboardOverviewData = {
  stats: {
    totalLeads: 0,
    newLeads: 0,
    leadsToday: 0,
    contactedLeads: 0,
    qualifiedLeads: 0,
    convertedLeads: 0,
    closedLeads: 0,
    unreadNotifications: 0,
    unreadWhatsAppMessages: 0,
  },
  recentLeads: [],
  latestConversations: [],
  recentActivities: [],
  recentNotifications: [],
  academyStats: {
    totalEnrollments: 0,
    pendingContacts: 0,
    newsletterSubscribers: 0,
  },
};

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  if (!getIsDbAvailable()) {
    return NextResponse.json(EMPTY_OVERVIEW);
  }

  try {
    const overview = await getDashboardOverview();
    return NextResponse.json(overview);
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json(
      { error: "Failed loading dashboard statistics." },
      { status: 500 },
    );
  }
}
