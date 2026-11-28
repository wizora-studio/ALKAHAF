export const DEFAULT_BUSINESS_WHATSAPP_NUMBER = "923222597066";

export interface NormalizedPhoneResult {
  valid: boolean;
  e164: string;
  digits: string;
  display: string;
  error?: string;
}

/**
 * Extracts only numeric digits from any phone string.
 */
export function extractPhoneDigits(input: string): string {
  return String(input || "").replace(/\D/g, "");
}

/**
 * Normalizes a phone number into strict E.164 (`+<digits>`) + digits-only key.
 * Rejects numbers outside ITU-T E.164 length bounds (7 to 15 digits).
 */
export function normalizePhoneNumber(
  input: string,
  defaultCountryDialCode = "92",
): NormalizedPhoneResult {
  const raw = String(input || "").trim();
  if (!raw) {
    return {
      valid: false,
      e164: "",
      digits: "",
      display: "",
      error: "Phone number is required.",
    };
  }

  let cleaned = raw.replace(/[\s().-]/g, "");
  if (cleaned.startsWith("00")) {
    cleaned = `+${cleaned.slice(2)}`;
  }

  if (cleaned.startsWith("+")) {
    const digits = extractPhoneDigits(cleaned.slice(1)).replace(/^0+/, "");
    if (digits.length < 7 || digits.length > 15) {
      return {
        valid: false,
        e164: "",
        digits: "",
        display: "",
        error: "Please enter a valid international phone number (7–15 digits).",
      };
    }
    return {
      valid: true,
      e164: `+${digits}`,
      digits,
      display: `+${digits}`,
    };
  }

  let digits = extractPhoneDigits(cleaned);
  if (!digits) {
    return {
      valid: false,
      e164: "",
      digits: "",
      display: "",
      error: "Please enter a valid phone number with country code.",
    };
  }

  // Handle common local format like 03001234567 when no '+' prefix was supplied.
  if (digits.startsWith("0")) {
    digits = `${extractPhoneDigits(defaultCountryDialCode)}${digits.replace(/^0+/, "")}`;
  } else if (digits.length === 10 && digits.startsWith("3")) {
    digits = `${extractPhoneDigits(defaultCountryDialCode)}${digits}`;
  }

  if (digits.length < 7 || digits.length > 15) {
    return {
      valid: false,
      e164: "",
      digits: "",
      display: "",
      error: "Please enter a valid phone number including your country code (e.g. +92 300 1234567).",
    };
  }

  return {
    valid: true,
    e164: `+${digits}`,
    digits,
    display: `+${digits}`,
  };
}

export function sanitizeBusinessWhatsAppNumber(input?: string | null): string {
  const digits = extractPhoneDigits(input || "");
  if (digits.length >= 7 && digits.length <= 15) {
    return digits;
  }
  return DEFAULT_BUSINESS_WHATSAPP_NUMBER;
}

export interface BusinessWhatsAppUrlParams {
  businessWhatsAppNumber?: string | null;
  customerName: string;
  customerPhone: string;
  topic?: string | null;
  leadCode: string;
  customIntro?: string;
}

/**
 * Builds a wa.me URL targeting ONLY Al Kahaf Academy's business WhatsApp number,
 * never the customer's number, carrying the saved lead reference and inquiry details.
 */
export function buildBusinessWhatsAppUrl({
  businessWhatsAppNumber,
  customerName,
  customerPhone,
  topic,
  leadCode,
  customIntro,
}: BusinessWhatsAppUrlParams): string {
  const targetBusinessDigits = sanitizeBusinessWhatsAppNumber(businessWhatsAppNumber);
  const cleanTopic = topic?.trim() || "General Quran & Islamic Studies Inquiry";
  const intro = customIntro?.trim() || "Assalamu Alaikum Al Kahaf Academy!";

  const lines = [
    intro,
    "",
    `*Lead Reference:* ${leadCode}`,
    `*Name:* ${customerName.trim()}`,
    `*Customer Phone:* ${customerPhone.trim()}`,
    `*Topic:* ${cleanTopic}`,
    "",
    "Please share further details to get started.",
  ];

  return `https://wa.me/${targetBusinessDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/**
 * Builds a wa.me link from the Admin Panel to message a specific customer.
 */
export function buildCustomerWhatsAppUrl(customerPhone: string, prefillText?: string): string {
  const digits = extractPhoneDigits(customerPhone);
  if (!digits) return "#";
  if (prefillText?.trim()) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(prefillText.trim())}`;
  }
  return `https://wa.me/${digits}`;
}
