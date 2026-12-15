// ---- Regional (location-based) pricing for Digital Gifts ----
// Digital products are GLOBAL and priced per region, exactly as listed on
// Ahmii Codes (same-to-same, never recomputed): Pakistan -> PKR, India -> INR,
// UK -> GBP, USA -> USD, Gulf -> a separate LOWER USD tier. Everywhere else
// sees the US dollar tier. USDT is NEVER a displayed price — it is a payment
// method only (PayPal or Crypto BTC/USDT/ETH via Binance).
//
// Location lock-in: the visitor's country is auto-detected from their IP
// (free geolocation, never blocks the page), then from their device
// timezone, and finally falls back to US. A manual country selector on
// digital product pages overrides it (persisted in localStorage). The
// selector is NOT in the header — the region is locked by detection and
// only shown as a small icon on digital product pages. Physical products
// are unaffected: they stay PKR / Pakistan-only.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { formatMoney, parsePriceToNumber, realDiscount, type Product } from "@/lib/productStore";

export type RegionCode = "PK" | "IN" | "UK" | "US" | "GULF" | "OTHER";

export const DIGITAL_WHATSAPP_NUMBER = "923263820112"; // Gen Z Storee business number (wa.me/923263820112)

export function digitalWhatsAppUrl(message: string): string {
  return `https://api.whatsapp.com/send?phone=${DIGITAL_WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`;
}

// [ISO code, display name] — the country selector. Region is derived from
// the code: PK, IN, GB (UK), US, Gulf states; everything else is OTHER.
export const COUNTRIES: [string, string][] = [
  ["AF", "Afghanistan"], ["AL", "Albania"], ["DZ", "Algeria"], ["AD", "Andorra"],
  ["AO", "Angola"], ["AR", "Argentina"], ["AM", "Armenia"], ["AU", "Australia"],
  ["AT", "Austria"], ["AZ", "Azerbaijan"], ["BH", "Bahrain"], ["BD", "Bangladesh"],
  ["BB", "Barbados"], ["BY", "Belarus"], ["BE", "Belgium"], ["BZ", "Belize"],
  ["BJ", "Benin"], ["BT", "Bhutan"], ["BO", "Bolivia"], ["BA", "Bosnia & Herzegovina"],
  ["BW", "Botswana"], ["BR", "Brazil"], ["BN", "Brunei"], ["BG", "Bulgaria"],
  ["BF", "Burkina Faso"], ["KH", "Cambodia"], ["CM", "Cameroon"], ["CA", "Canada"],
  ["CV", "Cape Verde"], ["CF", "Central African Republic"], ["TD", "Chad"],
  ["CL", "Chile"], ["CN", "China"], ["CO", "Colombia"], ["KM", "Comoros"],
  ["CG", "Congo"], ["CR", "Costa Rica"], ["HR", "Croatia"], ["CU", "Cuba"],
  ["CY", "Cyprus"], ["CZ", "Czechia"], ["DK", "Denmark"], ["DJ", "Djibouti"],
  ["DM", "Dominica"], ["DO", "Dominican Republic"], ["EC", "Ecuador"],
  ["EG", "Egypt"], ["SV", "El Salvador"], ["GQ", "Equatorial Guinea"],
  ["ER", "Eritrea"], ["EE", "Estonia"], ["SZ", "Eswatini"], ["ET", "Ethiopia"],
  ["FJ", "Fiji"], ["FI", "Finland"], ["FR", "France"], ["GA", "Gabon"],
  ["GM", "Gambia"], ["GE", "Georgia"], ["DE", "Germany"], ["GH", "Ghana"],
  ["GR", "Greece"], ["GD", "Grenada"], ["GT", "Guatemala"], ["GN", "Guinea"],
  ["GW", "Guinea-Bissau"], ["GY", "Guyana"], ["HT", "Haiti"], ["HN", "Honduras"],
  ["HU", "Hungary"], ["IS", "Iceland"], ["IN", "India"], ["ID", "Indonesia"],
  ["IR", "Iran"], ["IQ", "Iraq"], ["IE", "Ireland"], ["IL", "Israel"],
  ["IT", "Italy"], ["JM", "Jamaica"], ["JP", "Japan"], ["JO", "Jordan"],
  ["KZ", "Kazakhstan"], ["KE", "Kenya"], ["KW", "Kuwait"], ["KG", "Kyrgyzstan"],
  ["LA", "Laos"], ["LV", "Latvia"], ["LB", "Lebanon"], ["LS", "Lesotho"],
  ["LR", "Liberia"], ["LY", "Libya"], ["LI", "Liechtenstein"], ["LT", "Lithuania"],
  ["LU", "Luxembourg"], ["MG", "Madagascar"], ["MW", "Malawi"], ["MY", "Malaysia"],
  ["MV", "Maldives"], ["ML", "Mali"], ["MT", "Malta"], ["MR", "Mauritania"],
  ["MU", "Mauritius"], ["MX", "Mexico"], ["MD", "Moldova"], ["MC", "Monaco"],
  ["MN", "Mongolia"], ["ME", "Montenegro"], ["MA", "Morocco"], ["MZ", "Mozambique"],
  ["MM", "Myanmar"], ["NA", "Namibia"], ["NP", "Nepal"], ["NL", "Netherlands"],
  ["NZ", "New Zealand"], ["NI", "Nicaragua"], ["NE", "Niger"], ["NG", "Nigeria"],
  ["NO", "Norway"], ["OM", "Oman"], ["PK", "Pakistan"], ["PS", "Palestine"],
  ["PA", "Panama"], ["PG", "Papua New Guinea"], ["PY", "Paraguay"], ["PE", "Peru"],
  ["PH", "Philippines"], ["PL", "Poland"], ["PT", "Portugal"], ["QA", "Qatar"],
  ["RO", "Romania"], ["RU", "Russia"], ["RW", "Rwanda"], ["SA", "Saudi Arabia"],
  ["SN", "Senegal"], ["RS", "Serbia"], ["SC", "Seychelles"], ["SL", "Sierra Leone"],
  ["SG", "Singapore"], ["SK", "Slovakia"], ["SI", "Slovenia"], ["SB", "Solomon Islands"],
  ["SO", "Somalia"], ["ZA", "South Africa"], ["KR", "South Korea"], ["SS", "South Sudan"],
  ["ES", "Spain"], ["LK", "Sri Lanka"], ["SD", "Sudan"], ["SR", "Suriname"],
  ["SE", "Sweden"], ["CH", "Switzerland"], ["SY", "Syria"], ["TW", "Taiwan"],
  ["TJ", "Tajikistan"], ["TZ", "Tanzania"], ["TH", "Thailand"], ["TG", "Togo"],
  ["TO", "Tonga"], ["TT", "Trinidad & Tobago"], ["TN", "Tunisia"], ["TR", "Türkiye"],
  ["TM", "Turkmenistan"], ["UG", "Uganda"], ["UA", "Ukraine"], ["AE", "United Arab Emirates"],
  ["GB", "United Kingdom"], ["US", "United States"], ["UY", "Uruguay"],
  ["UZ", "Uzbekistan"], ["VU", "Vanuatu"], ["VE", "Venezuela"], ["VN", "Vietnam"],
  ["YE", "Yemen"], ["ZM", "Zambia"], ["ZW", "Zimbabwe"],
];

const GULF_CODES = new Set(["AE", "SA", "QA", "KW", "BH", "OM"]);

export function regionForCountry(countryCode: string): RegionCode {
  const code = (countryCode || "US").toUpperCase();
  if (code === "PK") return "PK";
  if (code === "IN") return "IN";
  if (code === "GB") return "UK";
  if (code === "US") return "US";
  if (GULF_CODES.has(code)) return "GULF";
  return "OTHER";
}

export function countryName(code: string): string {
  const found = COUNTRIES.find(([c]) => c === (code || "").toUpperCase());
  return found ? found[1] : code;
}

/** Currency shown for a region. Gulf and US both show $, but from different
 *  price tiers (GULF_USD vs USD) — never collapse them. */
export function currencyForRegion(region: RegionCode): "PKR" | "INR" | "GBP" | "USD" {
  if (region === "PK") return "PKR";
  if (region === "IN") return "INR";
  if (region === "UK") return "GBP";
  return "USD";
}

export interface RegionalPrice {
  regular: number;
  sale: number;
  currency: "PKR" | "INR" | "GBP" | "USD";
}

/** The exact Ahmii price tier for a product in a region — never computed
 *  from another region's price. Returns null when the product has no
 *  regional prices (physical products, free templates). */
export function regionalPriceFor(product: Product, region: RegionCode): RegionalPrice | null {
  const rp = product.regional_prices;
  if (!rp) return null;
  const tier =
    region === "PK" ? rp.PKR
    : region === "IN" ? rp.INR
    : region === "UK" ? rp.GBP
    : region === "GULF" ? rp.GULF_USD
    : rp.USD;
  if (!tier) return null;
  return { regular: tier.regular, sale: tier.sale, currency: currencyForRegion(region) };
}

export interface PriceDisplay {
  isFree: boolean;
  saleText: string;
  regularText: string | null;
  currency: "PKR" | "INR" | "GBP" | "USD";
}

/** What a product card / detail page shows in the visitor's region. Digital
 *  products use their regional tier; anything else falls back to the plain
 *  PKR price columns (physical products are Pakistan-only). */
export function priceDisplayFor(product: Product, region: RegionCode): PriceDisplay {
  const isFree = parsePriceToNumber(product.price) === 0;
  if (isFree) {
    return { isFree: true, saleText: "FREE", regularText: null, currency: currencyForRegion(region) };
  }
  const tier = regionalPriceFor(product, region);
  if (tier) {
    return {
      isFree: false,
      saleText: formatMoney(tier.sale, tier.currency),
      regularText: tier.regular > tier.sale ? formatMoney(tier.regular, tier.currency) : null,
      currency: tier.currency,
    };
  }
  return {
    isFree: false,
    saleText: formatMoney(product.price, "PKR"),
    // Strikethrough only for a real original price above the selling price
    // (no fake discounts, 2026-12-15).
    regularText: realDiscount(product) ? formatMoney(product.original_price, "PKR") : null,
    currency: "PKR",
  };
}

// ---- Visitor region (auto-detect + manual override) ----

const STORAGE_KEY = "gz-region-country";

function readStoredCountry(): string | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v && COUNTRIES.some(([c]) => c === v) ? v : null;
  } catch {
    return null;
  }
}

async function detectCountry(): Promise<string | null> {
  const attempts: Array<() => Promise<string | null>> = [
    async () => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch("https://ipapi.co/json/", { signal: ctrl.signal });
        if (!res.ok) return null;
        const data = await res.json();
        return typeof data?.country_code === "string" ? data.country_code : null;
      } catch {
        return null;
      } finally {
        clearTimeout(t);
      }
    },
    async () => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      try {
        const res = await fetch("https://ip-api.com/json/", { signal: ctrl.signal });
        if (!res.ok) return null;
        const data = await res.json();
        return typeof data?.countryCode === "string" ? data.countryCode : null;
      } catch {
        return null;
      } finally {
        clearTimeout(t);
      }
    },
  ];
  for (const attempt of attempts) {
    const code = await attempt();
    if (code) return code;
  }
  // Last resort before the US default: the device timezone. This catches
  // visitors whose IP lookup fails or is masked (VPNs, CGNAT) — the
  // timezone is local, instant, and never leaves the device.
  return countryCodeFromTimezone();
}

/** Map the device timezone to a country code, or null when it says nothing
 *  useful. Unmapped timezones return null, so the US default (USD tier)
 *  applies — the same tier the OTHER region sees. */
function countryCodeFromTimezone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return null;
    if (tz === "Asia/Karachi") return "PK";
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "IN";
    if (tz === "Europe/London") return "GB";
    if (tz.startsWith("America/")) return "US";
    const gulfByTimezone: Record<string, string> = {
      "Asia/Dubai": "AE",
      "Asia/Abu_Dhabi": "AE",
      "Asia/Qatar": "QA",
      "Asia/Riyadh": "SA",
      "Asia/Kuwait": "KW",
      "Asia/Bahrain": "BH",
      "Asia/Muscat": "OM",
    };
    return gulfByTimezone[tz] ?? null;
  } catch {
    return null;
  }
}

interface RegionContextValue {
  countryCode: string;
  country: string;
  region: RegionCode;
  currency: "PKR" | "INR" | "GBP" | "USD";
  detecting: boolean;
  setCountry: (code: string) => void;
}

const RegionContext = createContext<RegionContextValue>({
  countryCode: "US",
  country: "United States",
  region: "US",
  currency: "USD",
  detecting: false,
  setCountry: () => {},
});

export function RegionProvider({ children }: { children: ReactNode }) {
  // Start from the device timezone when there is no stored choice — it is
  // instant and local, so a visitor in Pakistan sees PKR from the first
  // paint instead of the US dollar tier while IP detection runs. The IP
  // detection below still refines this (it is authoritative when it succeeds).
  const [countryCode, setCountryCode] = useState<string>(() => readStoredCountry() || countryCodeFromTimezone() || "US");
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    // A manual choice always wins; only auto-detect when there is none.
    if (readStoredCountry()) return;
    let cancelled = false;
    setDetecting(true);
    detectCountry().then((code) => {
      if (cancelled) return;
      setDetecting(false);
      if (code && COUNTRIES.some(([c]) => c === code.toUpperCase())) {
        setCountryCode(code.toUpperCase());
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const region = regionForCountry(countryCode);
  const value: RegionContextValue = {
    countryCode,
    country: countryName(countryCode),
    region,
    currency: currencyForRegion(region),
    detecting,
    setCountry: (code: string) => {
      const upper = code.toUpperCase();
      if (!COUNTRIES.some(([c]) => c === upper)) return;
      try {
        localStorage.setItem(STORAGE_KEY, upper);
      } catch {
        // Private mode — the choice just lasts for this visit.
      }
      setCountryCode(upper);
    },
  };

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export function useRegion(): RegionContextValue {
  return useContext(RegionContext);
}

// ---- Digital order draft (step 1 -> step 2 of the WhatsApp funnel) ----

export interface DigitalOrderDraft {
  productId: string;
  productName: string;
  customerName: string;
  email: string;
  countryCode: string;
  country: string;
  phone?: string;
  coupon?: string;
  // Step 2 — personalization (each skippable)
  theirName?: string;
  nickname?: string;
  music?: string;
  message?: string;
  colorTheme?: string;
  anythingElse?: string;
  photoCount?: number;
  skipped?: string[];
}

export const DIGITAL_ORDER_DRAFT_KEY = "gz-digital-order-draft";

export function saveDigitalOrderDraft(draft: DigitalOrderDraft): void {
  try {
    localStorage.setItem(DIGITAL_ORDER_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Private mode — the draft just doesn't persist.
  }
}

export function loadDigitalOrderDraft(): DigitalOrderDraft | null {
  try {
    const raw = localStorage.getItem(DIGITAL_ORDER_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DigitalOrderDraft;
    if (!parsed || typeof parsed.productId !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDigitalOrderDraft(): void {
  try {
    localStorage.removeItem(DIGITAL_ORDER_DRAFT_KEY);
  } catch {
    // ignore
  }
}
