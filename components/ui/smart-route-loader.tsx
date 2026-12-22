"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import styles from "./smart-route-loader.module.css";

// Only reveal the loader when navigation genuinely stalls (>= 300ms).
// Normal fast navigations complete before the timer fires, so nothing flashes.
const SHOW_DELAY_MS = 300;
const CARD_DELAY_MS = 1500;
const FADE_OUT_MS = 220;
const MAX_WAIT_MS = 10_000;

const MESSAGES = [
  "Opening your page…",
  "Preparing Quran classes & guides…",
  "Almost ready, thank you for your patience…",
];

function SmartRouteLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [phase, setPhase] = useState<"idle" | "visible" | "leaving">("idle");
  const [messageIndex, setMessageIndex] = useState(0);
  const [showCard, setShowCard] = useState(false);

  const navigatingRef = useRef(false);
  const lastRouteRef = useRef(routeKey);
  const showTimerRef = useRef<number | undefined>(undefined);
  const cardTimerRef = useRef<number | undefined>(undefined);
  const fadeTimerRef = useRef<number | undefined>(undefined);
  const maxTimerRef = useRef<number | undefined>(undefined);
  const msgTimer1Ref = useRef<number | undefined>(undefined);
  const msgTimer2Ref = useRef<number | undefined>(undefined);

  const clearAllTimers = useCallback(() => {
    window.clearTimeout(cardTimerRef.current);
    window.clearTimeout(showTimerRef.current);
    window.clearTimeout(fadeTimerRef.current);
    window.clearTimeout(maxTimerRef.current);
    window.clearTimeout(msgTimer1Ref.current);
    window.clearTimeout(msgTimer2Ref.current);
  }, []);

  const finishNavigation = useCallback(() => {
    navigatingRef.current = false;
    clearAllTimers();
    setPhase((prev) => prev === "idle" ? "idle" : "leaving");
    fadeTimerRef.current = window.setTimeout(() => setPhase("idle"), FADE_OUT_MS);
  }, [clearAllTimers]);

  const startNavigation = useCallback(() => {
    clearAllTimers();
    navigatingRef.current = true;
    setPhase("idle");
    setShowCard(false);
    setMessageIndex(0);

    showTimerRef.current = window.setTimeout(() => {
      if (!navigatingRef.current) return;
      setPhase("visible");
    }, SHOW_DELAY_MS);

    // Ordinary network latency only needs a thin progress bar.
    cardTimerRef.current = window.setTimeout(() => {
      if (!navigatingRef.current) return;
      setShowCard(true);
      msgTimer1Ref.current = window.setTimeout(() => setMessageIndex(1), 2200);
      msgTimer2Ref.current = window.setTimeout(() => setMessageIndex(2), 4800);
    }, CARD_DELAY_MS);

    maxTimerRef.current = window.setTimeout(() => {
      finishNavigation();
    }, MAX_WAIT_MS);
  }, [clearAllTimers, finishNavigation]);

  useEffect(() => {
    if (lastRouteRef.current !== routeKey) {
      lastRouteRef.current = routeKey;
      finishNavigation();
    }
  }, [routeKey, finishNavigation]);

  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.protocol !== "http:" && nextUrl.protocol !== "https:") return;
      if (
        nextUrl.pathname.startsWith("/api/") ||
        nextUrl.pathname.startsWith("/noor-desk-9402")
      ) {
        return;
      }
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      startNavigation();
    }

    function handleReset() {
      finishNavigation();
    }

    document.addEventListener("click", handleDocumentClick, true);
    window.addEventListener("popstate", handleReset);
    window.addEventListener("pagehide", handleReset);
    window.addEventListener("pageshow", handleReset);

    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      window.removeEventListener("popstate", handleReset);
      window.removeEventListener("pagehide", handleReset);
      window.removeEventListener("pageshow", handleReset);
      clearAllTimers();
    };
  }, [startNavigation, finishNavigation, clearAllTimers]);

  if (phase === "idle") return null;

  const isLeaving = phase === "leaving";

  return (
    <div
      data-smart-loader="true"
      data-loader-phase={phase}
      role="status"
      aria-live="polite"
      aria-busy={!isLeaving}
    >
      <div className={`${styles.barTrack} ${isLeaving ? styles.leaving : ""}`}>
        <div className={`${styles.barFill} ${isLeaving ? styles.barComplete : ""}`} />
      </div>

      {!showCard ? <span className="sr-only">{MESSAGES[0]}</span> :
      <div className={`${styles.backdrop} ${isLeaving ? styles.leaving : ""}`}>
        <div className={styles.card}>
          <span aria-hidden="true" className={styles.patternOverlay} />
          <span aria-hidden="true" className={styles.topAccent} />
          <span aria-hidden="true" className={styles.innerFrame} />

          <div className={styles.emblemWrap} aria-hidden="true">
            <span className={styles.ambientGlow} />
            <span className={styles.ringHalo} />
            <span className={styles.ringOuter} />
            <span className={styles.ringInner} />
            <span className={styles.core}>
              <svg
                viewBox="0 0 28 28"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Stylized open Quran above subtle Islamic crescent */}
                <path d="M14 11.2c-1.8-1.4-4.1-2-6.6-1.8v8.1c2.5-.2 4.8.4 6.6 1.8 1.8-1.4 4.1-2 6.6-1.8V9.4c-2.5-.2-4.8.4-6.6 1.8Z" />
                <path d="M14 11.2v8.1" />
                <path d="M10.2 13.1c.9-.1 1.7.1 2.4.5" opacity="0.7" />
                <path d="M17.8 13.1c-.9-.1-1.7.1-2.4.5" opacity="0.7" />
                <path d="M14 4.5l.7 1.7 1.8.2-1.4 1.2.4 1.8-1.5-.9-1.5.9.4-1.8-1.4-1.2 1.8-.2L14 4.5Z" fill="currentColor" stroke="none" />
                <path d="M7.6 20.6c1.8 2 4.1 3 6.4 3s4.6-1 6.4-3" opacity="0.85" />
              </svg>
            </span>
          </div>

          <p className={styles.eyebrow}>Online Quran Academy</p>
          <p className={styles.brand}>Al Kahaf Academy</p>

          <div className={styles.divider} aria-hidden="true">
            <span className={styles.dividerLineLeft} />
            <span className={styles.dividerDiamond} />
            <span className={styles.dividerLineRight} />
          </div>

          <p key={messageIndex} className={styles.message}>
            {MESSAGES[messageIndex]}
          </p>

          <div className={styles.meterTrack} aria-hidden="true">
            <span className={styles.meterBeam} />
          </div>
        </div>
      </div>}
    </div>
  );
}

export default function SmartRouteLoader() {
  return (
    <Suspense fallback={null}>
      <SmartRouteLoaderInner />
    </Suspense>
  );
}
