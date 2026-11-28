import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { addLeadNote } from "@/services/leads.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as {
    content?: string;
  } | null;

  try {
    const note = await addLeadNote(id, String(body?.content || ""), auth.admin);
    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed adding note.";
    return NextResponse.json(
      { error: msg },
      { status: msg.includes("not found") ? 404 : 400 },
    );
  }
}
