import { COUNTRIES, findCountryByCode, type Country } from "@/lib/countries";

const GEO_COUNTRY_SESSION_KEY = "alkahaf_geo_country";

const COUNTRY_ALIASES: Record<string, string> = {
  UK: "GB",
  KSA: "SA",
  UAE: "AE",
  USA: "US",
  CANADA: "CA",
  PAKISTAN: "PK",
  AUSTRALIA: "AU",
  INDIA: "IN",
  GERMANY: "DE",
  FRANCE: "FR",
  IRELAND: "IE",
  ITALY: "IT",
  SPAIN: "ES",
  NETHERLANDS: "NL",
};

// Accurate IANA timezone -> ISO 3166-1 alpha-2 mapping for fallback when IP geo
// headers are unavailable (e.g. localhost) or when browser locale is en-US.
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  "Asia/Karachi": "PK",
  "Europe/London": "GB",
  "Europe/Belfast": "GB",
  "Asia/Riyadh": "SA",
  "Asia/Dubai": "AE",
  "Asia/Qatar": "QA",
  "Asia/Kuwait": "KW",
  "Asia/Muscat": "OM",
  "Asia/Bahrain": "BH",
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Dhaka": "BD",
  "Asia/Colombo": "LK",
  "Asia/Kathmandu": "NP",
  "Asia/Kabul": "AF",
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Kuching": "MY",
  "Asia/Singapore": "SG",
  "Asia/Jakarta": "ID",
  "Asia/Makassar": "ID",
  "Asia/Jayapura": "ID",
  "Asia/Manila": "PH",
  "Asia/Bangkok": "TH",
  "Asia/Ho_Chi_Minh": "VN",
  "Asia/Saigon": "VN",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Shanghai": "CN",
  "Asia/Hong_Kong": "HK",
  "Asia/Taipei": "TW",
  "Asia/Tehran": "IR",
  "Asia/Baghdad": "IQ",
  "Asia/Amman": "JO",
  "Asia/Beirut": "LB",
  "Asia/Damascus": "SY",
  "Asia/Aden": "YE",
  "Asia/Gaza": "PS",
  "Asia/Hebron": "PS",
  "Asia/Tashkent": "UZ",
  "Asia/Samarkand": "UZ",
  "Asia/Almaty": "KZ",
  "Asia/Baku": "AZ",
  "Asia/Tbilisi": "GE",
  "Asia/Yerevan": "AM",
  "Africa/Cairo": "EG",
  "Africa/Casablanca": "MA",
  "Africa/Algiers": "DZ",
  "Africa/Tunis": "TN",
  "Africa/Tripoli": "LY",
  "Africa/Khartoum": "SD",
  "Africa/Lagos": "NG",
  "Africa/Nairobi": "KE",
  "Africa/Johannesburg": "ZA",
  "Africa/Accra": "GH",
  "Africa/Addis_Ababa": "ET",
  "Africa/Dar_es_Salaam": "TZ",
  "Africa/Mogadishu": "SO",
  "Europe/Istanbul": "TR",
  "Asia/Istanbul": "TR",
  "Europe/Dublin": "IE",
  "Europe/Paris": "FR",
  "Europe/Berlin": "DE",
  "Europe/Busingen": "DE",
  "Europe/Amsterdam": "NL",
  "Europe/Brussels": "BE",
  "Europe/Luxembourg": "LU",
  "Europe/Madrid": "ES",
  "Atlantic/Canary": "ES",
  "Europe/Rome": "IT",
  "Europe/Zurich": "CH",
  "Europe/Vienna": "AT",
  "Europe/Lisbon": "PT",
  "Europe/Stockholm": "SE",
  "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK",
  "Europe/Helsinki": "FI",
  "Europe/Warsaw": "PL",
  "Europe/Prague": "CZ",
  "Europe/Budapest": "HU",
  "Europe/Bucharest": "RO",
  "Europe/Sofia": "BG",
  "Europe/Athens": "GR",
  "Europe/Kyiv": "UA",
  "Europe/Kiev": "UA",
  "Europe/Moscow": "RU",
  "Pacific/Auckland": "NZ",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Edmonton": "CA",
  "America/Winnipeg": "CA",
  "America/Halifax": "CA",
  "America/St_Johns": "CA",
  "America/Regina": "CA",
  "America/Moncton": "CA",
  "America/Whitehorse": "CA",
  "America/Yellowknife": "CA",
  "America/Iqaluit": "CA",
  "America/Thunder_Bay": "CA",
  "America/Blanc-Sablon": "CA",
  "America/Creston": "CA",
  "America/Dawson": "CA",
  "America/Dawson_Creek": "CA",
  "America/Fort_Nelson": "CA",
  "America/Glace_Bay": "CA",
  "America/Goose_Bay": "CA",
  "America/Inuvik": "CA",
  "America/Nipigon": "CA",
  "America/Pangnirtung": "CA",
  "America/Rainy_River": "CA",
  "America/Rankin_Inlet": "CA",
  "America/Resolute": "CA",
  "America/Swift_Current": "CA",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
  "America/Phoenix": "US",
  "America/Anchorage": "US",
  "America/Juneau": "US",
  "America/Detroit": "US",
  "America/Boise": "US",
  "America/Indiana/Indianapolis": "US",
  "America/Kentucky/Louisville": "US",
  "Pacific/Honolulu": "US",
  "America/Mexico_City": "MX",
  "America/Sao_Paulo": "BR",
  "America/Argentina/Buenos_Aires": "AR",
  "America/Bogota": "CO",
  "America/Santiago": "CL",
  "America/Lima": "PE",
};

function resolveValidCountry(raw?: string | null): Country | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned || cleaned === "XX" || cleaned === "T1") return undefined;
  const mapped = COUNTRY_ALIASES[cleaned] || cleaned;
  return findCountryByCode(mapped);
}

export function getCountryFromTimeZone(timeZone?: string | null): Country | undefined {
  if (!timeZone) return undefined;
  const tz = timeZone.trim();
  const direct = TIMEZONE_TO_COUNTRY[tz];
  if (direct) return findCountryByCode(direct);
  if (tz.startsWith("Australia/")) return findCountryByCode("AU");
  if (tz.startsWith("Canada/")) return findCountryByCode("CA");
  if (tz.startsWith("US/")) return findCountryByCode("US");
  return undefined;
}

export function resolveVisitorCountry(hints: {
  urlCountry?: string | null;
  geoCountry?: string | null;
  timeZone?: string | null;
  locales?: readonly string[];
}): Country {
  const fromUrl = resolveValidCountry(hints.urlCountry);
  if (fromUrl) return fromUrl;

  const fromGeo = resolveValidCountry(hints.geoCountry);
  if (fromGeo) return fromGeo;

  const fromTz = getCountryFromTimeZone(hints.timeZone);
  if (fromTz) return fromTz;

  for (const locale of hints.locales || []) {
    try {
      const region = new Intl.Locale(locale).region;
      const match = resolveValidCountry(region);
      if (match) return match;
    } catch {
      // Ignore malformed locale strings and check the next entry.
    }
  }

  return findCountryByCode("US") || COUNTRIES[0];
}

export function getUrlCountryOverride(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = new URLSearchParams(window.location.search).get("country");
    return resolveValidCountry(raw)?.code;
  } catch {
    return undefined;
  }
}

function getStoredGeoCountry(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.sessionStorage.getItem(GEO_COUNTRY_SESSION_KEY);
    return resolveValidCountry(raw)?.code;
  } catch {
    return undefined;
  }
}

function storeGeoCountry(code: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GEO_COUNTRY_SESSION_KEY, code);
  } catch {
    // Ignore storage errors in private browsing modes.
  }
}

export function getInitialVisitorCountry(): Country {
  if (typeof window === "undefined") {
    return findCountryByCode("US") || COUNTRIES[0];
  }
  let timeZone: string | undefined;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  const locales = [
    ...(typeof navigator !== "undefined" ? navigator.languages || [] : []),
    typeof navigator !== "undefined" ? navigator.language : "",
  ].filter(Boolean);

  return resolveVisitorCountry({
    urlCountry: getUrlCountryOverride(),
    geoCountry: getStoredGeoCountry(),
    timeZone,
    locales,
  });
}

let geoCountryPromise: Promise<Country | null> | null = null;

export function fetchGeoVisitorCountry(): Promise<Country | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const urlOverride = getUrlCountryOverride();
  if (urlOverride) {
    return Promise.resolve(findCountryByCode(urlOverride) || null);
  }
  const cached = getStoredGeoCountry();
  if (cached) {
    return Promise.resolve(findCountryByCode(cached) || null);
  }
  if (!geoCountryPromise) {
    geoCountryPromise = fetch("/api/geo", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return null;
        const data = (await res.json()) as { country?: string | null };
        const matched = resolveValidCountry(data?.country);
        if (matched) {
          storeGeoCountry(matched.code);
          return matched;
        }
        return null;
      })
      .catch(() => null);
  }
  return geoCountryPromise;
}
