import { after, NextResponse } from "next/server";
import { sendContactEmail, sendEnrollmentEmail } from "@/app/actions/send-email";
import { LEAD_SOURCES, type LeadSource } from "@/lib/crm-types";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { createLead } from "@/services/leads.service";

export async function POST(request: Request) {
  try {
    const ip = getClientIpFromHeaders(request.headers);
    const rate = checkRateLimit(`public:leads:${ip}`, 15, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many submissions from this connection. Please wait ${rate.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 },
      );
    }

    const customerName = String(
      body.customerName ?? body.customer_name ?? body.name ?? "",
    ).trim();
    const phone = String(body.phone ?? body.customerPhone ?? "").trim();
    const topic = body.topic ? String(body.topic).trim() : null;
    const message = body.message ? String(body.message).trim() : null;
    const email = body.email ? String(body.email).trim() : null;
    const country = body.country ? String(body.country).trim() : null;
    const city = body.city ? String(body.city).trim() : null;

    // Public endpoints only accept customer-originated sources (never admin-only Manual).
    const requestedSource = body.source ? String(body.source) : "Website";
    const source: LeadSource =
      requestedSource !== "Manual" &&
      LEAD_SOURCES.includes(requestedSource as LeadSource)
        ? (requestedSource as LeadSource)
        : "Website";

    const created = await createLead({
      customerName,
      phone,
      topic,
      message,
      email,
      country,
      city,
      source,
    });

    // Finish the existing form notifications on the server. A second browser
    // request could be cancelled by the immediate navigation to WhatsApp.
    if (source === "Contact Form") {
      const form = new FormData();
      form.set("name", customerName);
      form.set("phone", phone);
      form.set("message", message || "");
      after(async () => {
        await sendContactEmail(form);
      });
    } else if (source === "Website" && body.enrollment && typeof body.enrollment === "object") {
      const enrollment = body.enrollment as Record<string, unknown>;
      const form = new FormData();
      form.set("studentName", customerName);
      form.set("phone", phone);
      form.set("country", country || "");
      form.set("city", city || "");
      form.set("learningMode", "online");
      form.set("age", String(enrollment.age ?? ""));
      form.set("gender", String(enrollment.gender ?? ""));
      form.set("program", String(enrollment.program ?? ""));
      form.set("message", String(enrollment.notes ?? ""));
      after(async () => {
        await sendEnrollmentEmail(form);
      });
    }

    return NextResponse.json(
      {
        ok: true,
        lead: {
          id: created.lead.id,
          lead_code: created.lead.lead_code,
          customer_name: created.lead.customer_name,
          phone: created.lead.phone,
          topic: created.lead.topic,
          source: created.lead.source,
          status: created.lead.status,
          created_at: created.lead.created_at,
        },
        whatsappUrl: created.whatsappUrl,
        businessWhatsAppNumber: created.businessWhatsAppNumber,
      },
      { status: 201 },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save your inquiry.";
    const isValidationError =
      message.includes("valid") ||
      message.includes("required") ||
      message.includes("Phone");

    return NextResponse.json(
      { error: message },
      { status: isValidationError ? 400 : 500 },
    );
  }
}
