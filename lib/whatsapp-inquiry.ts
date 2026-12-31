import { DEFAULT_BUSINESS_WHATSAPP_NUMBER } from "@/lib/phone";

type WebsiteLead = {
  customerName: string;
  phone: string;
  topic: string;
  message: string | null;
  source: "Website" | "Contact Form";
  country?: string | null;
  city?: string | null;
  enrollment?: { age: string; gender: string; program: string; notes: string };
};

async function saveLead(lead: WebsiteLead) {
  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      keepalive: true,
    });
    if (!response.ok) console.error("Lead save failed", response.status);
  } catch (error) {
    console.error("Lead save failed", error);
  }
}

export function submitWhatsAppInquiry(lead: WebsiteLead, message: string) {
  // Keep the navigation in the submit gesture, even if saving fails.
  void saveLead(lead);

  const phone = DEFAULT_BUSINESS_WHATSAPP_NUMBER;
  const text = encodeURIComponent(message);
  if (window.innerWidth > 768 && !navigator.maxTouchPoints) {
    const waUrl = `https://web.whatsapp.com/send?phone=${phone}&text=${text}`;
    const tab = window.open(waUrl, "_blank");
    if (tab) {
      tab.opener = null;
    } else {
      window.location.href = waUrl;
    }
  } else {
    window.location.href = `https://wa.me/${phone}?text=${text}`;
  }
}
