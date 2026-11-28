import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  getCrmSettings,
  getIntegrationDiagnostics,
  updateCrmSettings,
} from "@/services/settings.service";

export async function GET() {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const [settings, diagnostics] = await Promise.all([
    getCrmSettings(),
    Promise.resolve(getIntegrationDiagnostics()),
  ]);

  return NextResponse.json({ settings, diagnostics });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  if (!body) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  try {
    const updated = await updateCrmSettings({
      business_name:
        body.business_name !== undefined ? String(body.business_name) : undefined,
      business_whatsapp_number:
        body.business_whatsapp_number !== undefined
          ? String(body.business_whatsapp_number)
          : undefined,
      notify_in_app:
        body.notify_in_app !== undefined ? Boolean(body.notify_in_app) : undefined,
      notify_email:
        body.notify_email !== undefined ? Boolean(body.notify_email) : undefined,
      notify_email_address:
        body.notify_email_address !== undefined
          ? body.notify_email_address
            ? String(body.notify_email_address)
            : null
          : undefined,
      notify_owner_whatsapp:
        body.notify_owner_whatsapp !== undefined
          ? Boolean(body.notify_owner_whatsapp)
          : undefined,
      owner_whatsapp_number:
        body.owner_whatsapp_number !== undefined
          ? body.owner_whatsapp_number
            ? String(body.owner_whatsapp_number)
            : null
          : undefined,
    });

    return NextResponse.json({
      ok: true,
      settings: updated,
      diagnostics: getIntegrationDiagnostics(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed updating settings.",
      },
      { status: 400 },
    );
  }
}
