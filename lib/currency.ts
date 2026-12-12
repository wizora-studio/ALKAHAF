export type Currency = "USD" | "EUR" | "SAR" | "CAD";

export function getCurrencyForCountry(countryCode?: string | null): Currency {
  const code = countryCode?.trim().toUpperCase();
  if (!code) return "USD";
  if (code === "SA") return "SAR";
  if (code === "CA") return "CAD";
  return "USD";
}

function getExplicitCurrencyOverride(): Currency | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    const rawCurrency = params.get("currency")?.trim().toUpperCase();
    if (rawCurrency === "SAR" || rawCurrency === "USD" || rawCurrency === "CAD") {
      return rawCurrency;
    }
    const rawCountry = params.get("country")?.trim().toUpperCase();
    if (rawCountry === "SA" || rawCountry === "KSA") {
      return "SAR";
    }
    if (rawCountry === "CA" || rawCountry === "CANADA") {
      return "CAD";
    }
    if (rawCountry === "US" || rawCountry === "USA") {
      return "USD";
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
    if (stored === "SAR" || stored === "USD" || stored === "CAD") {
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

const CANADIAN_TIME_ZONES = new Set([
  "America/Toronto",
  "America/Vancouver",
  "America/Edmonton",
  "America/Winnipeg",
  "America/Halifax",
  "America/St_Johns",
  "America/Regina",
  "America/Moncton",
  "America/Whitehorse",
  "America/Yellowknife",
  "America/Iqaluit",
  "America/Thunder_Bay",
  "America/Blanc-Sablon",
  "America/Creston",
  "America/Dawson",
  "America/Dawson_Creek",
  "America/Fort_Nelson",
  "America/Glace_Bay",
  "America/Goose_Bay",
  "America/Inuvik",
  "America/Nipigon",
  "America/Pangnirtung",
  "America/Rainy_River",
  "America/Rankin_Inlet",
  "America/Resolute",
  "America/Swift_Current",
]);

export function getAutomaticCurrency(): Currency {
  const override = getExplicitCurrencyOverride();
  if (override) return override;

  const storedGeo = getStoredGeoCurrency();
  if (storedGeo) return storedGeo;

  const region = getBrowserRegion();
  if (region === "SA") return "SAR";
  if (region === "CA") return "CAD";
  if (region === "US") return "USD";

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timeZone === "Asia/Riyadh") return "SAR";
    if (CANADIAN_TIME_ZONES.has(timeZone)) return "CAD";
  } catch {
  }

  return "USD";
}
