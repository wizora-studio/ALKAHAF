"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  getAutomaticCurrency,
  storeGeoCurrency,
  type Currency,
} from "@/lib/currency";

type Listener = () => void;

const listeners = new Set<Listener>();
let resolvedGeoCurrency: Currency | undefined;
let geoFetchPromise: Promise<void> | null = null;

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyAll() {
  for (const listener of listeners) {
    listener();
  }
}

function hasExplicitUrlOverride(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get("currency") || params.get("country"));
  } catch {
    return false;
  }
}

function ensureGeoDetected() {
  if (typeof window === "undefined") return;
  if (hasExplicitUrlOverride()) return;
  if (resolvedGeoCurrency || geoFetchPromise) return;

  geoFetchPromise = fetch("/api/geo", { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) return;
      const data = (await res.json()) as {
        country?: string | null;
        currency?: Currency | null;
      };
      if (
        data?.currency === "SAR" ||
        data?.currency === "EUR" ||
        data?.currency === "CAD" ||
        data?.currency === "USD"
      ) {
        resolvedGeoCurrency = data.currency;
        storeGeoCurrency(data.currency);
        notifyAll();
      }
    })
    .catch(() => {
      // Fallback gracefully to timezone & browser locale detection
    });
}

function getClientCurrencySnapshot(): Currency {
  if (resolvedGeoCurrency && !hasExplicitUrlOverride()) {
    return resolvedGeoCurrency;
  }
  return getAutomaticCurrency();
}

export function useAutoCurrency(forcedCurrency?: Currency): Currency {
  const detected = useSyncExternalStore<Currency>(
    subscribe,
    getClientCurrencySnapshot,
    () => forcedCurrency ?? "USD",
  );

  useEffect(() => {
    if (!forcedCurrency) {
      ensureGeoDetected();
    }
  }, [forcedCurrency]);

  return forcedCurrency ?? detected;
}
