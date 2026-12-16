import React from "react";
import VisualBuilderClient from "@/components/admin/VisualBuilderClient";
import { requireAdminPage } from "@/lib/admin-auth";
import { getGlobalCmsPage, listCmsPages } from "@/services/cms.service";

export const dynamic = "force-dynamic";

export default async function VisualBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const [pages, globalPage] = await Promise.all([
    listCmsPages(),
    getGlobalCmsPage(),
  ]);

  return (
    <VisualBuilderClient
      initialPages={pages}
      initialGlobalPage={globalPage}
      initialSlug={params.page || "home"}
    />
  );
}
