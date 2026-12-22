"use client";
import React, { useState } from "react";
import { Phone, Clock, Send, Loader2, Globe } from "lucide-react";
import { FaWhatsapp } from "@/components/ui/social-icons";
import { sendContactEmail } from "@/app/actions/send-email";
import { toast } from "@/lib/lazy-toast";
import PhoneInput from "@/components/ui/phone-input";
import { cmsText } from "@/lib/cms-sections";

export default function ContactForm({
  dict,
  cmsSections,
}: {
  dict: any;
  cmsSections?: Record<string, string> | null;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<{
    url: string;
    name: string;
    phone: string;
    message: string;
  } | null>(null);

  const info = dict.info || {};
  const hours = dict.hours || {};
  const form = dict.form || dict;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);

    const name = (formData.get("name") as string)?.trim() || "";
    const phone = (formData.get("phone") as string)?.trim() || "";
    const message = (formData.get("message") as string)?.trim() || "";

    try {
      const leadRes = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone,
          topic: "Contact Page Inquiry",
          message: message || null,
          source: "Contact Form",
        }),
      });

      const leadData = (await leadRes.json().catch(() => ({}))) as {
        error?: string;
        lead?: { lead_code: string; phone: string };
        businessWhatsAppNumber?: string;
      };

      if (!leadRes.ok || !leadData.lead) {
        toast.error(
          leadData.error || "Please check your name and phone number.",
        );
        return;
      }

      const businessDigits =
        leadData.businessWhatsAppNumber || "923222597066";
      const leadRef = leadData.lead.lead_code;
      const savedCustomerPhone = leadData.lead.phone || phone;

      const whatsappMessage = `*New Contact Message - Al Kahaf Academy*
━━━━━━━━━━━━━━━━━━━━━━
🔖 *Lead Reference:* ${leadRef}
👤 *Full Name:* ${name}
📞 *Customer Phone:* ${savedCustomerPhone}
💬 *Message:*
${message}
━━━━━━━━━━━━━━━━━━━━━━
Assalamu Alaikum Al Kahaf Academy, I have sent an inquiry from the website. Please assist me.`;

      const waUrl = `https://wa.me/${businessDigits}?text=${encodeURIComponent(whatsappMessage)}`;

      setSubmittedData({
        url: waUrl,
        name,
        phone: savedCustomerPhone,
        message,
      });

      toast.success(`Inquiry saved (${leadRef})! Connecting to WhatsApp...`);

      // Open Al Kahaf's business WhatsApp only AFTER saving lead in database
      try {
        if (typeof window !== "undefined") {
          window.open(waUrl, "_blank", "noopener,noreferrer");
        }
      } catch (e) {
        console.error("Popup window error:", e);
      }

      // Background sync to legacy contact_inquiries / Resend if configured
      try {
        await sendContactEmail(formData);
      } catch (err) {
        console.warn("Background notification notice:", err);
      }
    } catch {
      toast.error("Unable to save your inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="py-20 sm:py-28 bg-[#F9F6EE] border-b border-[#E6DFCE] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute -top-24 right-0 w-96 h-96 bg-[#0B362A]/[0.05] rounded-full blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-96 h-96 bg-[#C69E4B]/[0.1] rounded-full blur-[110px] pointer-events-none"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-14 items-start">
          {/* Contact Info Side */}
          <div className="space-y-7">
            <div>
              <span className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-white text-[#0B362A] text-[11px] font-bold border border-[#C69E4B]/50 tracking-[0.16em] uppercase shadow-2xs mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C69E4B]" />
                <span data-cms="contact.badge">
                  {cmsText(cmsSections, "contact.badge", "24/7 Student Support")}
                </span>
              </span>

              <h2
                data-cms="contact.title"
                className="text-3xl sm:text-4xl font-serif font-bold text-[#0B362A] mb-3 tracking-tight"
              >
                {cmsText(cmsSections, "contact.title", info.title || "Get in Touch")}
              </h2>

              <div className="flex items-center gap-2.5 my-3.5">
                <span className="w-10 h-[2px] bg-[#C69E4B] rounded-full" />
                <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
                <span className="w-10 h-[1.5px] bg-gradient-to-r from-[#C69E4B]/60 to-transparent rounded-full" />
              </div>

              <p
                data-cms="contact.description"
                className="text-[#354B43] leading-relaxed text-base sm:text-lg font-sans"
              >
                {cmsText(
                  cmsSections,
                  "contact.description",
                  info.description ||
                    "Have questions about our programs? Reach out to us directly.",
                )}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-[#E6DFCE] shadow-[0_6px_22px_rgba(11,54,42,0.04)]">
                <div className="w-12 h-12 bg-[#0B362A] border border-[#C69E4B]/45 rounded-xl flex items-center justify-center text-[#E7C675] shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    data-cms="contact.visitCampus"
                    className="font-bold text-lg font-serif text-[#0B362A] mb-1"
                  >
                    {cmsText(
                      cmsSections,
                      "contact.visitCampus",
                      info.visitCampus || "Global Online Academy",
                    )}
                  </h3>
                  <p className="text-sm text-[#4A5E57] leading-relaxed">
                    <span data-cms="contact.visitLine1">
                      {cmsText(cmsSections, "contact.visitLine1", "Live Online Classes")}
                    </span>
                    <br />
                    <span data-cms="contact.visitLine2">
                      {cmsText(
                        cmsSections,
                        "contact.visitLine2",
                        "Worldwide Access across all Time Zones",
                      )}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 rounded-2xl bg-white border border-[#E6DFCE] shadow-[0_6px_22px_rgba(11,54,42,0.04)]">
                <div className="w-12 h-12 bg-[#0B362A] border border-[#C69E4B]/45 rounded-xl flex items-center justify-center text-[#E7C675] shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    data-cms="contact.callWhatsapp"
                    className="font-bold text-lg font-serif text-[#0B362A] mb-1"
                  >
                    {cmsText(
                      cmsSections,
                      "contact.callWhatsapp",
                      info.callWhatsapp || "Call / WhatsApp",
                    )}
                  </h3>
                  <p className="text-sm text-[#0B362A]">
                    <a
                      href={`https://wa.me/923222597066?text=${encodeURIComponent(
                        info.whatsappMessage ||
                          "Assalamu Alaikum, I am contacting you from the website.",
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#9F7A38] transition-colors font-bold underline decoration-[#C69E4B]/60 underline-offset-4"
                    >
                      +92 322 2597066
                    </a>
                  </p>
                  <p
                    data-cms="contact.availableTime"
                    className="text-xs text-[#5C726A] mt-1 font-medium"
                  >
                    {cmsText(
                      cmsSections,
                      "contact.availableTime",
                      info.availableTime || "WhatsApp Support Available 7 Days a Week",
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Emerald Online Class Availability Card */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#0F4536] via-[#0B362A] to-[#062119] text-white p-6 sm:p-7 rounded-[24px] border border-[#C69E4B]/60 shadow-[0_18px_42px_rgba(11,54,42,0.2)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-[18px] border border-[#C69E4B]/22"
              />
              <h3 className="relative z-10 font-bold text-lg text-white font-serif mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#E7C675]" />{" "}
                <span data-cms="contact.hoursTitle">
                  {cmsText(
                    cmsSections,
                    "contact.hoursTitle",
                    hours.title || "Online Class Availability",
                  )}
                </span>
              </h3>
              <ul className="relative z-10 space-y-3 text-sm text-[#D9E5DF]">
                <li className="flex justify-between items-center py-1.5 border-b border-[#C69E4B]/20 gap-3">
                  <span data-cms="contact.liveClasses" className="font-medium">
                    {cmsText(
                      cmsSections,
                      "contact.liveClasses",
                      hours.liveClasses || "Live Online Classes",
                    )}
                  </span>
                  <span
                    data-cms="contact.liveClassesVal"
                    className="font-bold text-[#E7C675] text-right"
                  >
                    {cmsText(
                      cmsSections,
                      "contact.liveClassesVal",
                      hours.liveClassesVal || "7 Days a Week",
                    )}
                  </span>
                </li>
                <li className="flex justify-between items-center py-1.5 border-b border-[#C69E4B]/20 gap-3">
                  <span data-cms="contact.timings" className="font-medium">
                    {cmsText(cmsSections, "contact.timings", hours.timings || "Class Timings")}
                  </span>
                  <span data-cms="contact.timingsVal" className="font-bold text-white text-right">
                    {cmsText(
                      cmsSections,
                      "contact.timingsVal",
                      hours.timingsVal || "Flexible 24/7 Slots",
                    )}
                  </span>
                </li>
                <li className="flex justify-between items-center py-1.5 gap-3">
                  <span data-cms="contact.timezones" className="font-medium">
                    {cmsText(cmsSections, "contact.timezones", hours.timezones || "Time Zones")}
                  </span>
                  <span
                    data-cms="contact.timezonesVal"
                    className="font-bold text-white text-right"
                  >
                    {cmsText(
                      cmsSections,
                      "contact.timezonesVal",
                      hours.timezonesVal || "UK, USA, Canada, Australia & Worldwide",
                    )}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Form Side */}
          <div className="bg-white p-7 sm:p-10 rounded-[28px] shadow-[0_18px_46px_rgba(11,54,42,0.08)] border border-[#E6DFCE] relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-10 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-[#C69E4B]/70 to-transparent"
            />

            <h3
              data-cms="contact.formTitle"
              className="text-2xl font-bold font-serif text-[#0B362A] mb-6"
            >
              {cmsText(cmsSections, "contact.formTitle", form.title || "Send a Message")}
            </h3>

            {submittedData ? (
              <div className="bg-[#F9F6EE] border-2 border-[#C69E4B]/50 rounded-2xl p-6 sm:p-8 text-center space-y-6">
                <div className="w-16 h-16 bg-[#25D366]/15 text-[#25D366] rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <FaWhatsapp className="w-8 h-8" />
                </div>

                <div>
                  <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#0B362A]">
                    Message Ready!
                  </h4>
                  <p className="text-sm text-[#354B43] mt-2 max-w-md mx-auto">
                    Your inquiry has been prepared. Click below to continue
                    directly on WhatsApp:
                  </p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-[#E6DFCE] text-left text-xs sm:text-sm text-[#0B362A] space-y-1.5 max-w-md mx-auto shadow-sm">
                  <div>
                    <span className="font-bold text-[#5C726A]">Name:</span>{" "}
                    {submittedData.name}
                  </div>
                  <div>
                    <span className="font-bold text-[#5C726A]">Phone:</span>{" "}
                    {submittedData.phone}
                  </div>
                  {submittedData.message && (
                    <div>
                      <span className="font-bold text-[#5C726A]">Message:</span>{" "}
                      {submittedData.message}
                    </div>
                  )}
                </div>

                <div className="space-y-3 max-w-md mx-auto">
                  <a
                    href={submittedData.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-4 bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold rounded-xl shadow-[0_4px_14px_rgba(37,211,102,0.35)] flex items-center justify-center gap-2.5 transition active:scale-95 text-base"
                  >
                    <FaWhatsapp className="w-5 h-5" />
                    <span>Open in WhatsApp (+92 322 2597066)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="w-full py-2 text-xs text-[#5C726A] hover:text-[#0B362A] font-semibold transition cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="name"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {form.fullName || "Full Name"}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all bg-[#F9F6EE] text-[#0B362A] placeholder:text-[#7D9089]"
                      placeholder={
                        form.fullNamePlaceholder || "Your full name"
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="phone"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {form.phone || "Phone / WhatsApp"}
                    </label>
                    <PhoneInput
                      id="phone"
                      name="phone"
                      required
                      placeholder={form.phonePlaceholder || "Phone number"}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="message"
                    className="text-sm font-semibold text-[#0B362A]"
                  >
                    {form.message || "Message"}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all bg-[#F9F6EE] text-[#0B362A] placeholder:text-[#7D9089] resize-none"
                    placeholder={
                      form.messagePlaceholder || "How can we help you?"
                    }
                  ></textarea>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] hover:from-[#135442] hover:to-[#0B362A] text-white border border-[#C69E4B]/55 font-bold rounded-xl transition-all shadow-[0_12px_28px_rgba(11,54,42,0.24)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-base cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#E7C675]" />
                      <span>{form.sending || "Connecting..."}</span>
                    </>
                  ) : (
                    <>
                      <span data-cms="contact.submitLabel">
                        {cmsText(cmsSections, "contact.submitLabel", form.submit || "Send Message")}
                      </span>{" "}
                      <Send className="w-4 h-4 text-[#E7C675]" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
