"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  User,
  Phone,
  Calendar,
  BookOpen,
  CreditCard,
  Clock,
  GraduationCap,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

export default function LiveChatWidget({
  // Props retained for layout compatibility
  lang: _lang = "en",
  dict: _dict,
}: {
  lang?: string;
  dict?: Record<string, unknown>;
}) {
  void _lang;
  void _dict;
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedLead, setSubmittedLead] = useState<{
    leadCode: string;
    customerName: string;
    customerPhone: string;
    topic: string | null;
    whatsappUrl: string;
  } | null>(null);

  const quickTopics = [
    {
      label: "Book a free trial class",
      text: "Book a free trial class",
      icon: Calendar,
    },
    {
      label: "Online Quran & Tajweed",
      text: "Online Quran & Tajweed",
      icon: BookOpen,
    },
    {
      label: "Kids Hifz / Nazra program",
      text: "Kids Hifz / Nazra program",
      icon: GraduationCap,
    },
    {
      label: "Course fee plans",
      text: "Course fee plans",
      icon: CreditCard,
    },
    {
      label: "Class schedule & timings",
      text: "Class schedule & timings",
      icon: Clock,
    },
  ];

  const handleStartChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    const studentName = name.trim();
    const rawPhone = phone.trim();
    const digitsOnly = rawPhone.replace(/\D/g, "");

    if (studentName.length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setFormError("Please enter a valid phone / WhatsApp number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: studentName,
          phone: rawPhone,
          topic: selectedTopic || null,
          source: "Website",
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        lead?: {
          lead_code: string;
          customer_name: string;
          phone: string;
          topic: string | null;
        };
        whatsappUrl?: string;
      };

      if (!response.ok || !data.lead || !data.whatsappUrl) {
        setFormError(
          data.error || "Unable to save your inquiry right now. Please try again.",
        );
        return;
      }

      setSubmittedLead({
        leadCode: data.lead.lead_code,
        customerName: data.lead.customer_name,
        customerPhone: data.lead.phone,
        topic: data.lead.topic,
        whatsappUrl: data.whatsappUrl,
      });

      if (typeof window !== "undefined") {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setFormError(
        "Network error while saving your inquiry. Please check your connection and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating WhatsApp Trigger Button */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center">
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-[#25D366] text-white rounded-full shadow-[0_8px_25px_rgba(37,211,102,0.45)] transition-all duration-300 border-2 border-white focus:outline-none cursor-pointer"
          aria-label="Chat on WhatsApp"
        >
          <span className="absolute -inset-1 rounded-full bg-[#25D366] animate-ping opacity-25" />
          <span className="absolute top-0 right-0 w-4 h-4 bg-emerald-400 border-2 border-white rounded-full z-20 shadow-sm" />

          {isOpen ? (
            <X className="w-7 h-7 relative z-10" />
          ) : (
            <FaWhatsapp className="w-8 h-8 relative z-10" />
          )}
        </motion.button>
      </div>

      {/* WhatsApp Direct Inquiry Modal (Works 100% without WhatsApp API) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.94 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[370px] max-h-[calc(100vh-7.5rem)] bg-white rounded-[1.75rem] shadow-[0_20px_60px_rgba(45,28,19,0.22)] border border-[#EAE3D6] overflow-hidden flex flex-col font-sans"
          >
            {/* Header */}
            <div className="relative bg-[#25D366] text-white px-5 py-4 shadow-sm shrink-0">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <FaWhatsapp className="w-4 h-4 text-white" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-50">
                    WhatsApp Live Support
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <h3 className="text-lg font-serif font-bold leading-snug">
                Chat directly with Al Kahaf Academy
              </h3>
              <p className="text-xs text-white/95 mt-0.5 font-medium">
                Enter your name &amp; phone number to start chat on WhatsApp:
              </p>
            </div>

            {/* Scrollable Form Body */}
            <form
              onSubmit={handleStartChat}
              className="p-5 space-y-3.5 bg-[#FCFBF8] overflow-y-auto"
            >
              {formError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              {submittedLead && (
                <div
                  role="status"
                  className="rounded-2xl border border-[#25D366]/45 bg-emerald-50/95 px-3.5 py-3 text-xs text-[#2D1C13] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-emerald-800">
                      Inquiry Saved — Opening WhatsApp
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#2D1C13] border border-[#EAE3D6]">
                      {submittedLead.leadCode}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5c4a3e] leading-relaxed">
                    Your details have been received by Al Kahaf Academy. Click below if WhatsApp did not open automatically.
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <a
                      href={submittedLead.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#20bd5a] transition-colors"
                    >
                      <FaWhatsapp className="w-3.5 h-3.5" />
                      <span>Open WhatsApp Chat</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedLead(null);
                        setName("");
                        setPhone("");
                        setSelectedTopic("");
                      }}
                      className="text-[11px] font-semibold text-[#6B5E55] hover:text-[#2D1C13] px-2 py-1 cursor-pointer"
                    >
                      New Inquiry
                    </button>
                  </div>
                </div>
              )}

              {/* Your Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D1C13] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Your name</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Ali Khan"
                  className="w-full px-4 py-2.5 rounded-2xl text-sm bg-white border border-[#EAE3D6] focus:outline-none focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20 transition-all text-[#2D1C13] placeholder:text-[#9D8D7F] shadow-sm font-medium"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2D1C13] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span>Phone number</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Enter your phone / WhatsApp number"
                  className="w-full px-4 py-2.5 rounded-2xl text-sm bg-white border border-[#EAE3D6] focus:outline-none focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20 transition-all text-[#2D1C13] placeholder:text-[#9D8D7F] shadow-sm font-medium"
                />
              </div>

              {/* Topic (Optional) */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-[11px] font-bold text-[#6B5E55] uppercase tracking-wider">
                  Topic (Optional)
                </label>
                <div className="flex flex-col gap-1.5">
                  {quickTopics.map((topic) => {
                    const TopicIcon = topic.icon;
                    const active = selectedTopic === topic.text;
                    return (
                      <button
                        key={topic.label}
                        type="button"
                        onClick={() =>
                          setSelectedTopic(active ? "" : topic.text)
                        }
                        className={`px-3.5 py-2.5 rounded-2xl text-xs text-left font-medium transition-all flex items-center justify-between border cursor-pointer ${
                          active
                            ? "bg-[#FAF5EC] border-[#C5A059] text-[#2D1C13] shadow-sm font-semibold"
                            : "bg-white border-[#EAE3D6] text-[#2D1C13] hover:bg-[#FAF7F2]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <TopicIcon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? "text-[#C5A059]" : "text-[#8C7B6E]"
                            }`}
                          />
                          <span>{topic.label}</span>
                        </span>
                        {active && (
                          <span className="text-[#C5A059] text-xs font-bold">
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Start Chat on WhatsApp Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-[0_4px_15px_rgba(37,211,102,0.35)] transition-all flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer mt-2"
              >
                <FaWhatsapp className="w-5 h-5" />
                <span>
                  {isSubmitting
                    ? "Opening WhatsApp..."
                    : "Start chat on WhatsApp"}
                </span>
                <Send className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
