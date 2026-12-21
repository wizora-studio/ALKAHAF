"use client";

import Image from "@/components/ui/cms-image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BookOpen, CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Clock3,
  CreditCard, GraduationCap, LoaderCircle, MessageCircle, MessageSquareText,
  Pencil, Send, UserRound, X,
} from "lucide-react";
import { useSiteCms } from "@/components/context/site-cms-context";
import { cmsImage, isDynamicImageSrc } from "@/lib/cms-sections";
import { COUNTRIES, findCountryByCode, type Country } from "@/lib/countries";
import { normalizePhoneNumber } from "@/lib/phone";
import {
  fetchGeoVisitorCountry,
  getInitialVisitorCountry,
} from "@/lib/visitor-country";
import CountryFlag from "./country-flag";
import { FaWhatsapp } from "./social-icons";
import styles from "./live-chat-widget.module.css";

// The CRM matches topic filters by the original, case-sensitive values.
const topics = [
  { label: "Book a Free Trial Class", value: "Book a free trial class", icon: CalendarDays },
  { label: "Online Quran & Tajweed", value: "Online Quran & Tajweed", icon: BookOpen },
  { label: "Kids Hifz / Nazra Program", value: "Kids Hifz / Nazra program", icon: GraduationCap },
  { label: "Course Fee Plans", value: "Course fee plans", icon: CreditCard },
  { label: "Class Schedule & Timings", value: "Class schedule & timings", icon: Clock3 },
  { label: "General Inquiry", value: "General Inquiry", icon: MessageCircle },
];

type Topic = (typeof topics)[number];
type Draft = { name: string; phone: string; country: Country; message: string };
function createEmptyDraft(country: Country): Draft {
  return { name: "", phone: "", country, message: "" };
}

function ChatHeader({ close }: { close: () => void }) {
  const logo = cmsImage(useSiteCms(), "logoUrl", "/images/alkahaf-emblem.png");
  return (
    <div className={styles.header}>
      <div className={styles.avatar}>
        <Image src={logo} alt="Al Kahaf Academy golden crescent and open Quran emblem" width={44} height={44} unoptimized={isDynamicImageSrc(logo)} />
        <span><FaWhatsapp /></span>
      </div>
      <div>
        <strong id="chat-title">Al Kahaf Academy Support</strong>
        <div className={styles.subtitle}>WhatsApp chat</div>
      </div>
      <button type="button" aria-label="Close chat" onClick={close}>
        <X size={21} />
      </button>
    </div>
  );
}

function QuickReplies({ choose }: { choose: (topic: Topic) => void }) {
  return (
    <div className={styles.replies} role="group" aria-label="Choose a topic">
      {topics.map((topic) => (
        <button key={topic.value} type="button" onClick={() => choose(topic)}>
          <topic.icon size={20} strokeWidth={1.8} />
          {topic.label}
          <ChevronRight size={17} />
        </button>
      ))}
    </div>
  );
}

// Keep the prefix separate when a visitor pastes or autofills a full number.
function updatePhone(draft: Draft, phone: string): { next: Draft; matchedCountry: boolean } {
  const international = phone.trim().replace(/^00/, "+").replace(/[\s().-]/g, "");
  if (/^\+[1-9]\d+$/.test(international)) {
    const match = COUNTRIES.filter((c) => international.startsWith(c.dialCode))
      .sort((a, b) => b.dialCode.length - a.dialCode.length)[0];
    if (match) {
      const country = draft.country.dialCode === match.dialCode ? draft.country : match;
      return {
        next: { ...draft, country, phone: international.slice(country.dialCode.length) },
        matchedCountry: true,
      };
    }
  }
  return { next: { ...draft, phone }, matchedCountry: false };
}

function ContactFields({ draft, update, onCountryChosen }: {
  draft: Draft;
  update: (next: Draft) => void;
  onCountryChosen: () => void;
}) {
  return (
    <>
      <label htmlFor="chat-name">Full Name</label>
      <div className={styles.input}>
        <UserRound size={17} />
        <input id="chat-name" autoComplete="name" required maxLength={120}
          placeholder="e.g. Ali Khan" value={draft.name}
          onChange={(event) => update({ ...draft, name: event.target.value })} />
      </div>

      <label htmlFor="chat-phone">WhatsApp Number</label>
      <div className={styles.input}>
        <div className={styles.prefix}>
          <CountryFlag country={draft.country} />
          {draft.country.dialCode}
          <ChevronDown size={14} />
          <select aria-label="Country code" value={draft.country.code}
            onChange={(event) => {
              onCountryChosen();
              update({ ...draft, country: findCountryByCode(event.target.value)! });
            }}>
            {COUNTRIES.map(({ code, name, dialCode }) => (
              <option key={code} value={code}>{name} ({dialCode})</option>
            ))}
          </select>
        </div>
        <input id="chat-phone" type="tel" autoComplete="tel-national" required
          placeholder={draft.country.placeholder} value={draft.phone} maxLength={32}
          onChange={(event) => {
            const { next, matchedCountry } = updatePhone(draft, event.target.value);
            if (matchedCountry) onCountryChosen();
            update(next);
          }} />
      </div>

      <label htmlFor="chat-question">Preferred schedule or question <span>(optional)</span></label>
      <div className={styles.input}>
        <MessageSquareText size={17} />
        <textarea id="chat-question" rows={2} maxLength={500} placeholder="Type a message…"
          value={draft.message} onChange={(event) => update({ ...draft, message: event.target.value })} />
      </div>
    </>
  );
}

export default function LiveChatWidget({
  initialOpen = false,
}: {
  initialOpen?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  const [topic, setTopic] = useState<Topic | null>(null);
  const detectedCountry = useRef<Country>(getInitialVisitorCountry());
  const countryTouched = useRef(false);
  const [draft, setDraft] = useState<Draft>(() => createEmptyDraft(detectedCountry.current));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ code: string; url: string } | null>(null);
  const locked = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetchGeoVisitorCountry().then((geoCountry) => {
      if (!active || !geoCountry) return;
      detectedCountry.current = geoCountry;
      if (!countryTouched.current) {
        setDraft((prev) =>
          prev.country.code === geoCountry.code ? prev : { ...prev, country: geoCountry },
        );
      }
    });
    return () => {
      active = false;
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    const dialog = panel.current!;
    const viewport = window.visualViewport;
    function fit() {
      if (!viewport) return;
      dialog.style.setProperty("--visible-height", viewport.height + "px");
      dialog.style.setProperty("--visible-top", viewport.offsetTop + "px");
      const active = document.activeElement;
      if (active instanceof HTMLElement && active.matches("input, textarea") && dialog.contains(active)) {
        active.scrollIntoView({ block: "nearest" });
      }
    }
    function outside(event: PointerEvent) {
      if (!dialog.contains(event.target as Node) && !trigger.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    fit();
    dialog.focus({ preventScroll: true });
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function choose(next: Topic | null) {
    setTopic(next);
    setError("");
    body.current?.scrollTo(0, 0);
    panel.current?.focus({ preventScroll: true });
  }

  function showError(message: string) {
    setError(message);
    requestAnimationFrame(() => body.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "nearest" }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic || locked.current || saved) return;
    const customerName = draft.name.trim();
    const message = draft.message.trim();
    if (customerName.length < 2) return showError("Enter your full name (at least 2 characters).");
    const digits = draft.phone.replace(/[\s().-]/g, "");
    // Italy keeps its initial zero in international landline numbers.
    const local = draft.country.code === "IT" ? digits : digits.replace(/^0/, "");
    const phone = normalizePhoneNumber(draft.country.dialCode + local);
    if (!/^\d{5,}$/.test(local) || !phone.valid) {
      return showError("Enter a valid WhatsApp number and check the country code.");
    }

    locked.current = true;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName, phone: phone.e164, topic: topic.value,
          message: message || null, source: "Website",
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.lead?.lead_code || !data.whatsappUrl) {
        showError(response.status === 429 ? data?.error || "Please wait and try again." :
          "We couldn’t save your inquiry. Please try again.");
        return;
      }

      // Keep the configured business number, reference and server-generated details.
      const url = new URL(data.whatsappUrl);
      if (message) {
        url.searchParams.set("text", url.searchParams.get("text") + "\n\n" + message);
      }
      setSaved({ code: data.lead.lead_code, url: url.href });
      body.current?.scrollTo(0, 0);
      if (panel.current) {
        panel.current.focus({ preventScroll: true });
        window.open(url.href, "_blank", "noopener,noreferrer");
      }
    } catch {
      showError("Check your connection and try again.");
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <button ref={trigger} type="button" className={styles.trigger}
        tabIndex={open ? -1 : 0}
        aria-label="Chat on WhatsApp" aria-expanded={open} aria-haspopup="dialog"
        onClick={() => setOpen(!open)}>
        <FaWhatsapp />
      </button>

      {open && (
        <div ref={panel} className={styles.panel} role="dialog" tabIndex={-1} aria-labelledby="chat-title">
          <ChatHeader close={close} />
          <div ref={body} className={styles.body}>
            <div className={styles.welcome}>
              <strong>Assalamu Alaikum! 👋</strong>
              How can we help you today?
            </div>
            {!topic ? <QuickReplies choose={choose} /> : (
              <div className={styles.thread}>
                <div className={styles.reply}>
                  {topic.label}
                  {!saved && <button type="button" aria-label="Change topic" disabled={saving}
                    onClick={() => choose(null)}><Pencil size={15} /></button>}
                </div>
                {saved ? (
                  <div className={styles.success} role="status">
                    <strong><CheckCircle2 size={19} /> Inquiry saved</strong>
                    <p>Reference <b>{saved.code}</b></p>
                    <p>Review your message in WhatsApp and tap Send.</p>
                    <a className={styles.action} href={saved.url} target="_blank" rel="noopener noreferrer">
                      <FaWhatsapp /> Open WhatsApp
                    </a>
                    <button type="button" onClick={() => {
                      setSaved(null);
                      countryTouched.current = false;
                      setDraft(createEmptyDraft(detectedCountry.current));
                      choose(null);
                    }}>New inquiry</button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate aria-busy={saving}>
                    <fieldset disabled={saving} className={styles.form}>
                      <ContactFields
                        draft={draft}
                        update={(next) => { setDraft(next); setError(""); }}
                        onCountryChosen={() => { countryTouched.current = true; }}
                      />
                      {error && <p className={styles.error} role="alert">{error}</p>}
                      <button type="submit" className={styles.action}>
                        {saving ? <><LoaderCircle className={styles.spin} size={18} /> Saving…</> :
                          <>Continue to WhatsApp <Send size={17} /></>}
                      </button>
                    </fieldset>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
