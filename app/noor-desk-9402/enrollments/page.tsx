import { requireAdminPage } from "@/lib/admin-auth";
import { isSupabaseServiceConfigured } from "@/lib/db/backend";
import { createAdminClient } from "@/utils/supabase/admin";
import EnrollmentsClient from "./EnrollmentsClient";
export const dynamic = "force-dynamic";

export default async function EnrollmentsPage() {
  await requireAdminPage();

  if (!isSupabaseServiceConfigured()) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#2D1C13]">
            Legacy Enrollments
          </h1>
          <p className="text-sm text-[#6B5E55] mt-1">
            Configure Supabase environment credentials (`NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`) to view legacy enrollment tables. All new website leads appear in the main Leads CRM.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createAdminClient();

  const [{ data: online }, { data: physical }] = await Promise.all([
    supabase
      .from("online_enrollments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("physical_enrollments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#2D1C13]">
          Enrollments
        </h1>
        <p className="text-[#6B5E55] text-sm mt-1">
          Manage all student enrollment applications.
        </p>
      </div>
      <EnrollmentsClient
        onlineData={online || []}
        physicalData={physical || []}
      />
    </div>
  );
}
