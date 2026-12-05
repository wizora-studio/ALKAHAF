import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/crm-types";
import {
  deleteLead,
  getLeadDetails,
  updateLeadStatus,
} from "@/services/leads.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const details = await getLeadDetails(id);
  if (!details) {
    return NextResponse.json({ error: "Lead not found." }, { status: 404 });
  }
  return NextResponse.json(details);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    status?: string;
  } | null;

  const status = String(body?.status || "");
  if (!LEAD_STATUSES.includes(status as LeadStatus)) {
    return NextResponse.json(
      { error: `Invalid lead status "${status}".` },
      { status: 400 },
    );
  }

  try {
    const updated = await updateLeadStatus(id, status as LeadStatus, auth.admin);
    return NextResponse.json({ lead: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed updating lead.";
    return NextResponse.json(
      { error: msg },
      { status: msg.includes("not found") ? 404 : 400 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  try {
    const deleted = await deleteLead(id);
    return NextResponse.json({ deleted });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed deleting lead.";
    return NextResponse.json(
      { error: msg },
      { status: msg.includes("not found") ? 404 : 400 },
    );
  }
}
