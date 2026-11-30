import { requireAdminPage } from "@/lib/admin-auth";
import { isSupabaseServiceConfigured } from "@/lib/db/backend";
import { createAdminClient } from "@/utils/supabase/admin";
import NewsletterClient from "./NewsletterClient";
export const dynamic = "force-dynamic";

export default async function NewsletterPage() {
  await requireAdminPage();

  if (!isSupabaseServiceConfigured()) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-2xl font-bold text-[#2D1C13]">
          Newsletter Subscribers
        </h1>
        <p className="text-sm text-[#6B5E55]">
          Configure Supabase environment credentials (`NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`) to view legacy newsletter subscribers.
        </p>
      </div>
    );
  }

  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("newsletter")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#2D1C13]">
          Newsletter Subscribers
        </h1>
        <p className="text-[#6B5E55] text-sm mt-1">
          Manage your newsletter subscribers list.
        </p>
      </div>
      <NewsletterClient data={data || []} />
    </div>
  );
}
