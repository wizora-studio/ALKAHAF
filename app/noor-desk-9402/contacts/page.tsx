import { requireAdminPage } from "@/lib/admin-auth";
import { isSupabaseServiceConfigured } from "@/lib/db/backend";
import { createAdminClient } from "@/utils/supabase/admin";
import ContactsClient from "./ContactsClient";
export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  await requireAdminPage();

  if (!isSupabaseServiceConfigured()) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-2xl font-bold text-[#2D1C13]">
          Legacy Contact Forms
        </h1>
        <p className="text-sm text-[#6B5E55]">
          Configure Supabase environment credentials (`NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`) to view legacy contact records. New website & contact form inquiries are stored directly in Leads CRM.
        </p>
      </div>
    );
  }

  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("contact_inquiries")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#2D1C13]">
          Contact Inquiries
        </h1>
        <p className="text-[#6B5E55] text-sm mt-1">
          View and manage all contact form submissions.
        </p>
      </div>
      <ContactsClient data={data || []} />
    </div>
  );
}
