import { NextResponse } from "next/server";
import { getCrmSettings } from "@/services/settings.service";

export async function GET() {
  try {
    const settings = await getCrmSettings();
    return NextResponse.json({
      businessName: settings.business_name,
      businessWhatsAppNumber: settings.business_whatsapp_number,
    });
  } catch {
    return NextResponse.json({
      businessName: "Al Kahaf Academy",
      businessWhatsAppNumber: "923222597066",
    });
  }
}
