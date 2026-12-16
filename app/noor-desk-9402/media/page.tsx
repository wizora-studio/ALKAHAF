import React from "react";
import { requireAdminPage } from "@/lib/admin-auth";
import MediaLibraryWorkspace from "@/components/admin/MediaLibraryWorkspace";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await requireAdminPage();
  return <MediaLibraryWorkspace />;
}
