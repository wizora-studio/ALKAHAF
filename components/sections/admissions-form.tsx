"use client";

import React, { useEffect, useState } from "react";
import { Check, ChevronDown, Monitor, Loader2, Sparkles } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { sendEnrollmentEmail } from "@/app/actions/send-email";
import { toast } from "sonner";
import PhoneInput from "@/components/ui/phone-input";
import CountrySelect from "@/components/ui/country-select";

export default function AdmissionsForm({
  dict,
  lang = "en",
}: {
  dict: any;
  lang?: string;
}) {
  void lang;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState("US");
  const [selectedProgram, setSelectedProgram] = useState("");
  const [submittedData, setSubmittedData] = useState<{
    url: string;
    studentName: string;
    program: string;
    parentName: string;
    phone: string;
  } | null>(null);

  useEffect(() => {
    const programParam = new URLSearchParams(window.location.search)
      .get("program")
      ?.toLowerCase();
    if (
      programParam &&
      ["nazra", "hifz", "tajweed", "arabic", "urdu", "islamic_studies"].includes(
        programParam,
      )
    ) {
      setSelectedProgram(programParam);
    }
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    formData.append("learningMode", "online");
    formData.append("classType", "online");

    const studentName = (formData.get("studentName") as string)?.trim() || "";
    const age = (formData.get("age") as string)?.trim() || "";
    const genderKey = (formData.get("gender") as string)?.trim() || "";
    const parentName = (formData.get("parentName") as string)?.trim() || "";
    const phone = (formData.get("phone") as string)?.trim() || "";
    const country = (formData.get("country") as string)?.trim() || "";
    const city = (formData.get("city") as string)?.trim() || "";
    const programKey = (formData.get("program") as string)?.trim() || "";
    const preferredDaysKey = (formData.get("preferredDays") as string)?.trim() || "";
    const preferredTimeKey = (formData.get("preferredTime") as string)?.trim() || "";
    const message = (formData.get("message") as string)?.trim() || "";

    const genderLabels: Record<string, string> = {
      male: dict?.male || "Male",
      female: dict?.female || "Female",
    };

    const programLabels: Record<string, string> = {
      nazra: dict?.nazra || "Noorani Qaida / Nazra",
      hifz: dict?.hifz || "Quran Memorization (Hifz)",
      tajweed: dict?.tajweed || "Quran with Tajweed",
      arabic: dict?.arabic || "Arabic Language",
      urdu: dict?.urdu || "Urdu Language",
      islamic_studies: dict?.islamicStudies || "Islamic Studies",
    };

    const daysLabels: Record<string, string> = {
      weekdays: dict?.weekdays || "Weekdays (Mon - Fri)",
      weekend: dict?.weekends || "Weekends (Sat - Sun)",
      flexible: dict?.flexible || "Flexible Schedule",
    };

    const timeLabels: Record<string, string> = {
      morning: dict?.morning || "Morning",
      afternoon: dict?.afternoon || "Afternoon",
      evening: dict?.evening || "Evening",
    };

    const genderDisplay = genderLabels[genderKey] || genderKey;
    const programDisplay = programLabels[programKey] || programKey;
    const daysDisplay = daysLabels[preferredDaysKey] || preferredDaysKey;
    const timeDisplay = timeLabels[preferredTimeKey] || preferredTimeKey;
    const locationDisplay = [city, country].filter(Boolean).join(", ");

    const whatsappMessage = `*New Admission Application - Al Kahaf Academy*
━━━━━━━━━━━━━━━━━━━━━━
👤 *Student Information:*
• *Name:* ${studentName}
• *Age:* ${age} years old
• *Gender:* ${genderDisplay}

👨‍👩‍👧 *Contact Details:*
• *Parent / Guardian:* ${parentName}
• *Phone / WhatsApp:* ${phone}
• *Location:* ${locationDisplay || "Not specified"}

📖 *Program & Schedule:*
• *Program:* ${programDisplay}
• *Preferred Days:* ${daysDisplay}
• *Time Slot:* ${timeDisplay}
• *Mode:* Online Classes

${message ? `💬 *Notes / Questions :*\n${message}\n━━━━━━━━━━━━━━━━━━━━━━\n` : "━━━━━━━━━━━━━━━━━━━━━━\n"}Assalamu Alaikum Al Kahaf Academy, I have submitted my admission application. Please schedule my 3-day free trial session.`;

    const waUrl = `https://wa.me/923222597066?text=${encodeURIComponent(whatsappMessage)}`;

    setSubmittedData({
      url: waUrl,
      studentName,
      program: programDisplay,
      parentName,
      phone,
    });

    try {
      if (typeof window !== "undefined") {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    } catch (e) {
      console.error("Popup window error:", e);
    }

    try {
      const result = await sendEnrollmentEmail(formData);
      if (result.success) {
        toast.success("Application submitted! Opening WhatsApp...");
        formElement.reset();
        setSelectedProgram("");
      } else {
        toast.info("Application ready! Please send the message on WhatsApp.");
      }
    } catch {
      toast.info("Application ready! Please send the message on WhatsApp.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      className="py-20 sm:py-24 bg-gradient-to-b from-[#FCFBF8] to-[#F9F6EE] border-b border-[#E6DFCE] relative overflow-hidden"
      id="admission-form"
    >
      {/* Background Decor */}
      <div
        aria-hidden="true"
        className="absolute top-0 right-1/4 w-96 h-96 bg-[#0B362A]/[0.06] rounded-full blur-[110px] -translate-y-1/2 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#C69E4B]/[0.12] rounded-full blur-[110px] translate-y-1/2 pointer-events-none"
      />

      <div className="max-w-4xl mx-auto px-5 sm:px-10 relative z-10">
        <div className="text-center mb-12 space-y-3">
          <span className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-[#0B362A] text-[#E7C675] text-[11px] sm:text-xs font-bold border border-[#C69E4B]/55 tracking-[0.16em] uppercase shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Free 3-Day Trial Application</span>
          </span>

          <h2 className="text-3xl md:text-5xl font-bold font-serif text-[#0B362A] tracking-tight pt-1">
            {dict.title}
          </h2>

          <div className="flex items-center justify-center gap-2.5 py-1">
            <span className="w-10 h-[1.5px] bg-gradient-to-r from-transparent to-[#C69E4B]/60 rounded-full" />
            <span className="w-2 h-2 rotate-45 border border-[#C69E4B] bg-[#F9F6EE]" />
            <span className="w-10 h-[1.5px] bg-gradient-to-l from-transparent to-[#C69E4B]/60 rounded-full" />
          </div>

          <p className="text-[#354B43] text-base sm:text-lg max-w-2xl mx-auto">
            {dict.description}
          </p>
        </div>

        <div className="bg-white rounded-[28px] shadow-[0_22px_54px_rgba(11,54,42,0.09)] border border-[#C69E4B]/45 overflow-hidden">
          {/* Deep Emerald Form Header */}
          <div className="bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] px-6 py-5 border-b border-[#C69E4B]/45 flex flex-col sm:flex-row items-center justify-center gap-3 text-white">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#E7C675] to-[#C69E4B] text-[#07241B] shadow-md">
              <Monitor className="w-5 h-5" />
            </div>
            <div className="text-center sm:text-left">
              <span className="block font-serif text-lg font-bold text-white">
                {dict.online || "Online Classes"}
              </span>
              <span className="text-xs text-[#E7C675] font-medium">
                {dict.onlineDesc || "Live 1-on-1 Interactive Online Classes"}
              </span>
            </div>
          </div>

          {submittedData ? (
            <div className="p-8 sm:p-14 text-center space-y-6">
              <div className="w-20 h-20 bg-[#0B362A] text-[#E7C675] border-2 border-[#C69E4B]/60 rounded-full flex items-center justify-center mx-auto shadow-md">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl sm:text-3xl font-bold font-serif text-[#0B362A]">
                  Application Submitted Successfully!
                </h3>
                <p className="text-[#354B43] max-w-lg mx-auto text-base">
                  Thank you! Admission details for {submittedData.studentName} have been prepared for WhatsApp.
                </p>
              </div>

              {/* Admission summary card */}
              <div className="max-w-md mx-auto p-5 rounded-2xl bg-[#F9F6EE] border border-[#E6DFCE] text-left text-sm space-y-2.5 shadow-xs">
                <div className="flex justify-between items-center py-1 border-b border-[#E6DFCE]">
                  <span className="text-[#5C726A]">Student:</span>
                  <span className="font-bold text-[#0B362A]">{submittedData.studentName}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-[#E6DFCE]">
                  <span className="text-[#5C726A]">Program:</span>
                  <span className="font-bold text-[#0B362A]">{submittedData.program}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-[#E6DFCE]">
                  <span className="text-[#5C726A]">Parent / Contact:</span>
                  <span className="font-semibold text-[#0B362A]">{submittedData.parentName}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-[#5C726A]">Phone:</span>
                  <span className="font-semibold text-[#0B362A]">{submittedData.phone}</span>
                </div>
              </div>

              {/* WhatsApp Action */}
              <div className="pt-2 max-w-md mx-auto space-y-3">
                <a
                  href={submittedData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 px-6 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold rounded-xl shadow-lg shadow-[#25D366]/30 transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 text-base sm:text-lg cursor-pointer"
                >
                  <FaWhatsapp className="w-6 h-6" />
                  <span>Send Details on WhatsApp</span>
                </a>
                <p className="text-xs text-[#5C726A]">
                  If WhatsApp did not open automatically, click the button above to send your details to +92 322 2597066.
                </p>
              </div>

              <div className="pt-6 border-t border-[#E6DFCE]">
                <button
                  type="button"
                  onClick={() => setSubmittedData(null)}
                  className="text-sm font-semibold text-[#0B362A] hover:text-[#9F7A38] hover:underline cursor-pointer"
                >
                  ← Submit another application
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 sm:p-12 space-y-8">
              {/* Personal Information */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold font-serif text-[#0B362A] flex items-center gap-3">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/50 text-sm font-bold shrink-0">
                    1
                  </span>
                  <span>{dict.studentInfo || "Student Information"}</span>
                </h3>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="studentName"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.fullName || "Full Name"}
                    </label>
                    <input
                      type="text"
                      id="studentName"
                      name="studentName"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] text-[#0B362A] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all placeholder:text-[#7D9089]"
                      placeholder={dict.fullNamePlaceholder || "Enter student's full name"}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="age"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.age || "Age"}
                    </label>
                    <input
                      type="number"
                      id="age"
                      name="age"
                      min="3"
                      max="100"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] text-[#0B362A] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all placeholder:text-[#7D9089]"
                      placeholder={dict.agePlaceholder || "Enter student's age"}
                    />
                  </div>
                  <div className="space-y-2">
                    <label
                      htmlFor="gender"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.gender || "Gender"}
                    </label>
                    <div className="relative">
                      <select
                        id="gender"
                        name="gender"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all appearance-none text-[#0B362A]"
                      >
                        <option value="">{dict.genderLabel || "Select Gender"}</option>
                        <option value="male">{dict.male || "Male"}</option>
                        <option value="female">{dict.female || "Female"}</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B362A] pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Parent / Contact Information */}
              <div className="space-y-6 pt-2 border-t border-[#E6DFCE]/80">
                <h3 className="text-xl font-bold font-serif text-[#0B362A] flex items-center gap-3 pt-4">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/50 text-sm font-bold shrink-0">
                    2
                  </span>
                  <span>{dict.parentInfo || "Contact Information"}</span>
                </h3>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="parentName"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.parentName || "Parent / Guardian / Contact Name"}
                    </label>
                    <input
                      type="text"
                      id="parentName"
                      name="parentName"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] text-[#0B362A] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all placeholder:text-[#7D9089]"
                      placeholder={dict.parentNamePlaceholder || "Enter contact name"}
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="phone"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.phone || "Phone / WhatsApp Number"}
                    </label>
                    <PhoneInput
                      id="phone"
                      name="phone"
                      required
                      selectedCountryCode={selectedCountryCode}
                      onCountryChange={(c) => setSelectedCountryCode(c.code)}
                      placeholder={dict.phonePlaceholder}
                      searchPlaceholder={dict.searchCountryPlaceholder || "Search country or code..."}
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="country"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.country || "Country"}
                    </label>
                    <CountrySelect
                      id="country"
                      name="country"
                      required
                      value={selectedCountryCode}
                      onCountryChange={(c) => setSelectedCountryCode(c.code)}
                      placeholder={dict.countryPlaceholder || "Select Country"}
                      searchPlaceholder={dict.searchCountryPlaceholder || "Search country..."}
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="city"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.city || "City"}
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      required
                      className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] text-[#0B362A] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all placeholder:text-[#7D9089]"
                      placeholder={dict.cityPlaceholder || "Enter your city"}
                    />
                  </div>
                </div>
              </div>

              {/* Course Information */}
              <div className="space-y-6 pt-2 border-t border-[#E6DFCE]/80">
                <h3 className="text-xl font-bold font-serif text-[#0B362A] flex items-center gap-3 pt-4">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0B362A] text-[#E7C675] border border-[#C69E4B]/50 text-sm font-bold shrink-0">
                    3
                  </span>
                  <span>
                    {dict.courseInfo || dict.programSelection || "Program & Schedule"} ({dict.online || "Online Classes"})
                  </span>
                </h3>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2 sm:col-span-2">
                    <label
                      htmlFor="program"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.selectProgram || dict.program || "Select Program"}
                    </label>
                    <div className="relative">
                      <select
                        id="program"
                        name="program"
                        required
                        value={selectedProgram}
                        onChange={(e) => setSelectedProgram(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all appearance-none text-[#0B362A]"
                      >
                        <option value="">{dict.chooseProgram || "Choose a Program"}</option>
                        <option value="nazra">{dict.nazra || "Noorani Qaida / Nazra"}</option>
                        <option value="hifz">{dict.hifz || "Quran Memorization (Hifz)"}</option>
                        <option value="tajweed">{dict.tajweed || "Quran with Tajweed"}</option>
                        <option value="urdu">{dict.urdu || "Urdu Language"}</option>
                        <option value="arabic">{dict.arabic || "Arabic Language"}</option>
                        <option value="islamic_studies">
                          {dict.islamicStudies || "Islamic Studies"}
                        </option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B362A] pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="preferredDays"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.preferredDays || "Preferred Days"}
                    </label>
                    <div className="relative">
                      <select
                        id="preferredDays"
                        name="preferredDays"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all appearance-none text-[#0B362A]"
                      >
                        <option value="weekdays">{dict.weekdays || "Weekdays (Mon - Fri)"}</option>
                        <option value="weekend">{dict.weekends || "Weekends (Sat - Sun)"}</option>
                        <option value="flexible">{dict.flexible || "Flexible Schedule"}</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B362A] pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="preferredTime"
                      className="text-sm font-semibold text-[#0B362A]"
                    >
                      {dict.preferredTime || "Preferred Time Slot"}
                    </label>
                    <div className="relative">
                      <select
                        id="preferredTime"
                        name="preferredTime"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all appearance-none text-[#0B362A]"
                      >
                        <option value="morning">{dict.morning || "Morning"}</option>
                        <option value="afternoon">{dict.afternoon || "Afternoon"}</option>
                        <option value="evening">{dict.evening || "Evening"}</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#0B362A] pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="text-sm font-semibold text-[#0B362A]"
                >
                  {dict.notes || dict.message || "Questions or Special Notes (Optional)"}
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-[#E6DFCE] bg-[#F9F6EE] text-[#0B362A] focus:ring-2 focus:ring-[#C69E4B]/25 focus:border-[#0B362A] outline-none transition-all placeholder:text-[#7D9089] resize-none"
                  placeholder={dict.notesPlaceholder || dict.messagePlaceholder || "Tell us about your learning goals..."}
                ></textarea>
              </div>

              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-8 bg-gradient-to-r from-[#0F4536] via-[#0B362A] to-[#08291F] hover:from-[#135442] hover:to-[#0B362A] text-white border border-[#C69E4B]/55 font-bold rounded-xl shadow-[0_14px_30px_rgba(11,54,42,0.24)] transition-all transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-[#E7C675]" />
                      <span>{dict?.sending || dict?.submitting || "Processing Application..."}</span>
                    </>
                  ) : (
                    <>
                      <span>{dict?.submit || "Submit Admission Application"}</span>
                      <Check className="w-5 h-5 text-[#E7C675]" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs sm:text-sm text-[#4A5E57] flex items-center justify-center gap-2 font-medium">
                  <FaWhatsapp className="w-4 h-4 text-[#25D366] shrink-0" />
                  <span>
                    Upon submission, your details will be sent to WhatsApp to schedule your 3-day free trial.
                  </span>
                </p>
              </div>

              <p className="text-center text-xs text-[#6B7F77]">
                {dict?.confMsg || "Your information is protected. We will never share your details."}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
