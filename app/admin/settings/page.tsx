import { requireAdminPage } from "@/lib/admin-auth";
import {
  getCrmSettings,
  getIntegrationDiagnostics,
} from "@/services/settings.service";
import SettingsClient from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdminPage();
  const [settings, diagnostics] = await Promise.all([
    getCrmSettings(),
    Promise.resolve(getIntegrationDiagnostics()),
  ]);

  return (
    <SettingsClient
      admin={admin}
      initialSettings={settings}
      diagnostics={diagnostics}
    />
  );
}
