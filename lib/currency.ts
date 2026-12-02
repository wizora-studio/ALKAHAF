export type Currency = "USD" | "EUR" | "SAR";

export function getCurrencyForCountry(countryCode?: string | null): Currency {
  const code = countryCode?.trim().toUpperCase();
  if (!code) return "USD";
  if (code === "SA") return "SAR";
  return "USD";
}

function getExplicitCurrencyOverride(): Currency | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    const rawCurrency = params.get("currency")?.trim().toUpperCase();
    if (rawCurrency === "SAR" || rawCurrency === "USD") {
      return rawCurrency;
    }
    const rawCountry = params.get("country")?.trim().toUpperCase();
    if (rawCountry === "SA" || rawCountry === "KSA") {
      return "SAR";
    }
  } catch {
    // Ignore malformed search params
  }
  return undefined;
}

const GEO_SESSION_KEY = "alkahaf_geo_currency";

export function getStoredGeoCurrency(): Currency | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const stored = window.sessionStorage.getItem(GEO_SESSION_KEY)?.toUpperCase();
    if (stored === "SAR" || stored === "USD") {
      return stored;
    }
  } catch {
    // Ignore storage access errors in private mode
  }
  return undefined;
}

export function storeGeoCurrency(currency: Currency): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GEO_SESSION_KEY, currency);
  } catch {
    // Ignore storage access errors
  }
}

function getBrowserRegion() {
  const locales = [
    ...(typeof navigator !== "undefined" ? navigator.languages : []),
    typeof navigator !== "undefined" ? navigator.language : undefined,
  ].filter(Boolean) as string[];

  for (const locale of locales) {
    try {
      const region = new Intl.Locale(locale).region;
      if (region) return region.toUpperCase();
    } catch {
      // Try the next locale when a browser provides an invalid value.
    }
  }

  return undefined;
}

export function getAutomaticCurrency(): Currency {
  const override = getExplicitCurrencyOverride();
  if (override) return override;

  const storedGeo = getStoredGeoCurrency();
  if (storedGeo) return storedGeo;

  const region = getBrowserRegion();
  if (region === "SA") return "SAR";

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone === "Asia/Riyadh") return "SAR";
  } catch {
  }

  return "USD";
}
