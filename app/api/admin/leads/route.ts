import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { LEAD_SOURCES, type LeadSource } from "@/lib/crm-types";
import { createLead, listLeads, listLeadTopics } from "@/services/leads.service";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const [leads, topics] = await Promise.all([
      listLeads({
        search: searchParams.get("search") || undefined,
        status: searchParams.get("status") || undefined,
        topic: searchParams.get("topic") || undefined,
        source: searchParams.get("source") || undefined,
        dateFrom: searchParams.get("dateFrom") || undefined,
        dateTo: searchParams.get("dateTo") || undefined,
      }),
      listLeadTopics(),
    ]);

    return NextResponse.json({ leads, topics });
  } catch (err) {
    console.error("GET /api/admin/leads error:", err);
    return NextResponse.json(
      { error: "Failed retrieving leads." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const requestedSource = body.source ? String(body.source) : "Manual";
    const source: LeadSource = LEAD_SOURCES.includes(requestedSource as LeadSource)
      ? (requestedSource as LeadSource)
      : "Manual";

    const created = await createLead({
      customerName: String(body.customerName ?? body.customer_name ?? ""),
      phone: String(body.phone ?? ""),
      topic: body.topic ? String(body.topic) : null,
      message: body.message ? String(body.message) : null,
      email: body.email ? String(body.email) : null,
      country: body.country ? String(body.country) : null,
      city: body.city ? String(body.city) : null,
      source,
    });

    return NextResponse.json({ lead: created.lead }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed creating lead." },
      { status: 400 },
    );
  }
}
