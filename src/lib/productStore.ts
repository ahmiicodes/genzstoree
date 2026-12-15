import { supabase } from "@/integrations/supabase/client";

// ---- Money: Pakistan-first. Physical products are PKR / COD only. ----
// Digital Gifts are GLOBAL (regional $ / £ / ₹ pricing) and must pass an
// explicit currency — never rely on the PKR default for digital pages.
export function parsePriceToNumber(price: string | number | null | undefined): number {
  if (price === null || price === undefined) return 0;
  const num = String(price).replace(/[^0-9.]/g, "");
  const parsed = Number(num);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatMoney(
  price: string | number | null | undefined,
  currency: "PKR" | "USD" | "GBP" | "INR" = "PKR",
): string {
  const value = parsePriceToNumber(price);
  if (!price && value === 0) return "";
  if (currency === "PKR") {
    return `Rs. ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(value)}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "INR" ? 0 : 2,
  }).format(value);
}

export function formatPKR(price: string | number | null | undefined): string {
  return formatMoney(price, "PKR");
}

// Physical storefront default is PKR. Digital pages must pass their currency.
export function formatPrice(
  price: string | number | null | undefined,
  currency: "PKR" | "USD" | "GBP" | "INR" = "PKR",
): string {
  return formatMoney(price, currency);
}

/** A discount is only real when a genuine original price above the selling
 *  price exists in the data. The admin form used to default discount_percent
 *  to 40 and auto-invent an original price from it, which put a fake
 *  "40% OFF" strikethrough on products that were never discounted (owner
 *  rule: no fake discounts, fixed 2026-12-15). The displayed percent is
 *  computed from the two prices so the badge always matches the
 *  strikethrough; a stored discount_percent on its own shows nothing. */
export function realDiscount(
  product: Pick<Product, "price" | "original_price">,
): { originalPrice: number; percent: number } | null {
  const price = parsePriceToNumber(product.price);
  const original = parsePriceToNumber(product.original_price);
  if (price <= 0 || original <= price) return null;
  const percent = Math.round((1 - price / original) * 100);
  if (percent < 1) return null;
  return { originalPrice: original, percent };
}

// ---- Slugs: /product/<name>-pakistan. UUID routes keep working. ----
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function productSlug(name: string): string {
  const base = slugify(name);
  return base ? `${base}-pakistan` : "";
}

// ---- Markaz reseller model, built-in free delivery (locked in 2026-12-01).
// Verified 2026-11-30: the Markaz base price does NOT cover delivery/COD.
// The customer pays delivery on a completed order, either separately or
// built into the price; Markaz shows the delivery charge before you confirm
// the order, and it varies per product/city (no published rate card).
// Example quoted: ~Rs 165 delivery + Rs 50 COD fee = Rs 215 per order.
// Gen Z Storee sells with delivery built in ("free delivery"), so:
//   profit = selling price − Markaz base cost − delivery fee − COD fee.
// Example: cost 2,300 / sell 3,000 = 485 profit built-in, not 700.
// NEVER count the full customer-paid total as revenue.
export const DELIVERY_COPY = "Delivery across Pakistan in 3–5 days. The price you see is the full price, including delivery. Cash on Delivery only, pay in cash on arrival.";
export const DEFAULT_DELIVERY_FEE_PKR = 165; // provisional — Markaz example; live fee must be checked per order in the Markaz app
export const DEFAULT_COD_FEE_PKR = 50; // provisional — Markaz example; live fee must be checked per order
export const DEFAULT_DELIVERY_COD_FEE_PKR = DEFAULT_DELIVERY_FEE_PKR + DEFAULT_COD_FEE_PKR; // 215
export const DEFAULT_BUNDLE_2_DISCOUNT_PCT = 5; // provisional — owner to confirm
export const DEFAULT_BUNDLE_3_DISCOUNT_PCT = 10; // provisional — owner to confirm
export const MIN_MARGIN_PCT = 15; // provisional floor — owner to confirm

export function deliveryFeePkr(product: Pick<Product, "delivery_fee_pkr">): number {
  return product.delivery_fee_pkr ?? DEFAULT_DELIVERY_FEE_PKR;
}
export function codFeePkr(product: Pick<Product, "cod_fee_pkr">): number {
  return product.cod_fee_pkr ?? DEFAULT_COD_FEE_PKR;
}
export function builtInFeesPkr(product: Pick<Product, "delivery_fee_pkr" | "cod_fee_pkr">): number {
  return deliveryFeePkr(product) + codFeePkr(product);
}

export function unitProfitPkr(product: Pick<Product, "price" | "markaz_cost_pkr" | "delivery_fee_pkr" | "cod_fee_pkr">): number | null {
  if (product.markaz_cost_pkr === null || product.markaz_cost_pkr === undefined) return null;
  return parsePriceToNumber(product.price) - product.markaz_cost_pkr - builtInFeesPkr(product);
}

export function marginPct(product: Pick<Product, "price" | "markaz_cost_pkr">): number | null {
  const selling = parsePriceToNumber(product.price);
  const profit = unitProfitPkr(product);
  if (profit === null || selling <= 0) return null;
  return Math.round((profit / selling) * 1000) / 10;
}

export function bundleDiscountPct(product: Product, tier: 2 | 3): number {
  if (tier === 2) return product.bundle_2_discount_pct ?? DEFAULT_BUNDLE_2_DISCOUNT_PCT;
  return product.bundle_3_discount_pct ?? DEFAULT_BUNDLE_3_DISCOUNT_PCT;
}

/** Per-unit price for a bundle tier, margin-protected: never below cost. */
export function bundleUnitPrice(product: Product, tier: 1 | 2 | 3): number {
  const selling = parsePriceToNumber(product.price);
  if (tier === 1) return selling;
  const discounted = selling * (1 - bundleDiscountPct(product, tier) / 100);
  if (product.markaz_cost_pkr !== null && product.markaz_cost_pkr !== undefined) {
    // Floor is cost + built-in delivery/COD fees, not cost alone.
    return Math.max(discounted, product.markaz_cost_pkr + builtInFeesPkr(product));
  }
  return discounted;
}

export function bundleTotal(product: Product, tier: 1 | 2 | 3): number {
  return bundleUnitPrice(product, tier) * tier;
}

export function bundleIsMarginSafe(product: Product, tier: 2 | 3): boolean {
  if (product.markaz_cost_pkr === null || product.markaz_cost_pkr === undefined) return true; // unknown cost — flag in admin, do not block
  const unit = bundleUnitPrice(product, tier);
  const selling = parsePriceToNumber(product.price);
  if (selling <= 0) return false;
  // Safe only if the bundle unit price still covers cost + built-in fees.
  return unit > product.markaz_cost_pkr + builtInFeesPkr(product);
}

/** Margin % on one bundle-tier unit: (unit price − cost − fees) ÷ unit price.
 *  Null when the Markaz cost is unknown — never report it as 100%. */
export function bundleMarginPct(product: Product, tier: 1 | 2 | 3): number | null {
  if (product.markaz_cost_pkr === null || product.markaz_cost_pkr === undefined) return null;
  const unit = bundleUnitPrice(product, tier);
  if (unit <= 0) return null;
  const profit = unit - product.markaz_cost_pkr - builtInFeesPkr(product);
  return Math.round((profit / unit) * 1000) / 10;
}

/** Margin guard for the admin panel: every tier that will actually be sold
 *  (Buy 1 + each bundle tier, explicit or store default) must keep margin
 *  at or above MIN_MARGIN_PCT. Returns one message per violation, or [].
 *  Unknown cost never blocks — it is flagged, not treated as profit. */
export function marginGuardViolations(product: Product): string[] {
  if (product.markaz_cost_pkr === null || product.markaz_cost_pkr === undefined) return [];
  const violations: string[] = [];
  const m1 = marginPct(product);
  if (m1 !== null && m1 < MIN_MARGIN_PCT) {
    violations.push(`Buy 1 margin is ${m1}% — below the ${MIN_MARGIN_PCT}% floor. Raise the selling price or lower the Markaz cost.`);
  }
  ([2, 3] as const).forEach((tier) => {
    const m = bundleMarginPct(product, tier);
    if (m !== null && m < MIN_MARGIN_PCT) {
      violations.push(`Buy ${tier} margin is ${m}% at ${bundleDiscountPct(product, tier)}% off — below the ${MIN_MARGIN_PCT}% floor. Lower the Buy ${tier} discount.`);
    }
  });
  return violations;
}

/** Snapshot copied into order_items at order time, so profit never depends
 *  on a product price/cost that later changes. */
export interface OrderItemCostSnapshot {
  product_id: string;
  markaz_serial: string | null;
  unit_cost_pkr: number | null;
  unit_price_pkr: number;
  unit_profit_pkr: number | null;
  bundle_tier: 1 | 2 | 3;
  /** Built-in delivery + COD fees for this unit (provisional 165 + 50 unless overridden). */
  delivery_fee_pkr: number;
  cod_fee_pkr: number;
}

export function costSnapshotFor(product: Product, tier: 1 | 2 | 3): OrderItemCostSnapshot {
  const unitPrice = bundleUnitPrice(product, tier);
  const cost = product.markaz_cost_pkr ?? null;
  const deliveryFee = deliveryFeePkr(product);
  const codFee = codFeePkr(product);
  return {
    product_id: product.id,
    markaz_serial: product.markaz_serial ?? null,
    unit_cost_pkr: cost,
    unit_price_pkr: unitPrice,
    unit_profit_pkr: cost === null ? null : unitPrice - cost - deliveryFee - codFee,
    bundle_tier: tier,
    delivery_fee_pkr: deliveryFee,
    cod_fee_pkr: codFee,
  };
}

export interface SizeVariant {
  size: string;
  stock: number;
}

/** One per-product FAQ pair (Phase 2A SEO). Stored as jsonb on products.faq.
 *  Rendered as a visible FAQ section on the product page and as FAQPage
 *  JSON-LD. Only pairs with a real question AND answer are used — the rest
 *  are dropped, never rendered, never invented. */
export interface ProductFaqItem {
  question: string;
  answer: string;
}

/** Keep only well-formed FAQ pairs (non-empty question + answer, trimmed).
 *  Accepts whatever Supabase returns (array, null, or junk from an old
 *  manual edit) and always returns a clean array or null. */
export function normalizeFaq(value: unknown): ProductFaqItem[] | null {
  if (!Array.isArray(value)) return null;
  const items = value
    .filter(
      (v): v is { question: unknown; answer: unknown } =>
        !!v && typeof v === "object" && "question" in v && "answer" in v,
    )
    .map((v) => ({
      question: String(v.question ?? "").trim(),
      answer: String(v.answer ?? "").trim(),
    }))
    .filter((v) => v.question.length > 0 && v.answer.length > 0);
  return items.length > 0 ? items : null;
}

/** Exact Ahmii regional prices (regular/sale) per region — never computed
 *  from another region. Gulf has its own LOWER dollar tier; USDT is never
 *  a displayed price (payment method only). */
export interface RegionalPrices {
  GBP: { regular: number; sale: number };
  USD: { regular: number; sale: number };
  PKR: { regular: number; sale: number };
  INR: { regular: number; sale: number };
  GULF_USD: { regular: number; sale: number };
}

export interface Product {
  id: string;
  name: string;
  slug?: string | null;
  category: string;
  price: string;
  original_price: string | null;
  discount_percent: number | null;
  image: string;
  images: string[];
  videos: string[];
  description: string;
  is_new: boolean;
  markaz_url: string;
  /** Markaz serial / SKU — the identity used to place the matching Markaz order. */
  markaz_serial?: string | null;
  /** Last verified Markaz availability: unknown | in_stock | low | out_of_stock | unavailable.
   *  Updated by hand in the admin panel after checking the Markaz listing — never guessed. */
  markaz_stock_status?: string | null;
  /** When the Markaz listing was last checked (by hand, in the admin panel). */
  markaz_stock_checked_at?: string | null;
  /** Stock quantity shown on the Markaz listing at the last check. */
  markaz_stock_qty?: number | null;
  /** Return terms exactly as the Markaz listing promises (7-day window on all live products). */
  returnable?: boolean | null;
  return_window_days?: number | null;
  /** Markaz base (cost) price in PKR. Profit = selling price − this − delivery − COD (built-in). */
  markaz_cost_pkr?: number | null;
  /** Per-order Markaz delivery fee in PKR (provisional default 165; live fee varies per product/city). */
  delivery_fee_pkr?: number | null;
  /** Per-order Markaz COD fee in PKR (provisional default 50; live fee varies). */
  cod_fee_pkr?: number | null;
  /** Bundle tiers (percent off). Null = store defaults (5% / 10%, provisional). */
  bundle_2_discount_pct?: number | null;
  bundle_3_discount_pct?: number | null;
  sizes: SizeVariant[];
  /** Colours available for this product (empty = single colour / not applicable). */
  colors: string[];
  /** Per-product SEO (Phase 2A). All nullable: NULL means "not set" and the
   *  page falls back to the templated title/meta. Seeded later from the
   *  keyword map — never invent a title, description or FAQ here. */
  meta_title?: string | null;
  meta_description?: string | null;
  faq?: ProductFaqItem[] | null;
  /** Alt text for the primary product image (keyword-bearing, e.g. the
   *  product name + key feature). Falls back to the product name. */
  image_alt?: string | null;
  /** Digital Gifts only: exact regional prices (see RegionalPrices). Null for physical products and free templates. */
  regional_prices?: RegionalPrices | null;
  /** Digital Gifts only: live-preview link (paid) or free-generator link (free). Null where Ahmii has none (Love Proposal 3.0). */
  demo_url?: string | null;
  /** Digital Gifts only: template occasion (Birthday, Romantic, Proposal, ...). */
  digital_occasion?: string | null;
  stock: number | null;
  is_hidden?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductReviewStats {
  reviewCount: number;
  averageRating: number;
}

export const categories = [
  "Trending Now",
  "Fashion & Apparel",
  "Pet Food & Supplies",
  "Beauty & Skincare",
  "Home & Kitchen",
  "Electronics",
  "Tech Gadgets",
  "Fitness & Outdoors",
  "Health & Wellness",
  "Toys & Games",
  "Bags & Accessories",
  "Jewellery & Watches",
  "Digital Gifts",
];

const mapRow = (d: any): Product => ({
  ...d,
  // Honesty gate (2026-12-15): a strikethrough / % OFF may only ever come
  // from a real original_price above the selling price. Rows carrying the
  // old auto-invented discount (default 40% + fabricated original price)
  // are normalised here so no storefront surface can render them, and an
  // admin edit of such a product saves the fields cleared. The data-clearing
  // SQL removes the stored values themselves.
  ...(() => {
    const discount = realDiscount(d);
    return discount
      ? { original_price: d.original_price, discount_percent: discount.percent }
      : { original_price: null, discount_percent: null };
  })(),
  slug: d.slug ?? (d.name ? productSlug(d.name) : null),
  meta_title: d.meta_title ?? null,
  meta_description: d.meta_description ?? null,
  faq: normalizeFaq(d.faq),
  image_alt: d.image_alt ?? null,
  markaz_serial: d.markaz_serial ?? null,
  markaz_cost_pkr: d.markaz_cost_pkr ?? null,
  delivery_fee_pkr: d.delivery_fee_pkr ?? null,
  cod_fee_pkr: d.cod_fee_pkr ?? null,
  bundle_2_discount_pct: d.bundle_2_discount_pct ?? null,
  bundle_3_discount_pct: d.bundle_3_discount_pct ?? null,
  videos: d.videos || [],
  original_price: d.original_price || null,
  discount_percent: d.discount_percent || null,
  sizes: d.sizes || [],
  colors: d.colors || [],
  regional_prices: d.regional_prices ?? null,
  demo_url: d.demo_url ?? null,
  digital_occasion: d.digital_occasion ?? null,
  stock: d.stock ?? null,
  is_hidden: d.is_hidden ?? false,
});

// Storefront-facing columns ONLY. Cost, serial, stock-quantity and fee
// columns must never reach the browser: the anon key is in the client
// bundle, and the products table is world-readable at the row level.
// Bundle discount %s ARE storefront data (shown as "Buy 2 −5%") and are
// needed to price bundles correctly — without them the 7-in-1 (0/0,
// bundles OFF) would wrongly show the 5%/10% defaults. The admin panel
// uses getAllProductsAdmin() (full columns, admin session).
// Security: Dec 2026 audit H1.
export const STOREFRONT_PRODUCT_COLUMNS =
  "id, name, category, price, original_price, discount_percent, image, images, videos, description, is_new, slug, bundle_2_discount_pct, bundle_3_discount_pct, sizes, colors, stock, regional_prices, demo_url, digital_occasion, returnable, return_window_days, meta_title, meta_description, faq, image_alt";

// Storefront-facing: hides products marked as hidden
export async function getProducts(): Promise<Product[]> {
  const { data, error } = await (supabase
    .from('products') as any)
    .select(STOREFRONT_PRODUCT_COLUMNS)
    .eq('is_hidden', false)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  return (data || []).map(mapRow);
}

// Admin-facing: returns ALL products including hidden ones
export async function getAllProductsAdmin(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all products:', error);
    return [];
  }
  return (data || []).map(mapRow);
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(STOREFRONT_PRODUCT_COLUMNS)
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching product:', error);
    return null;
  }
  return mapRow(data);
}

/** Resolve a product by its SEO slug (e.g. "s8-ultra-smartwatch-pakistan").
 *  Falls back to null so callers can try the UUID route next. */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(STOREFRONT_PRODUCT_COLUMNS)
    .filter('slug', 'eq', slug)
    .maybeSingle();

  if (error || !data) return null;
  return mapRow(data);
}

/** Resolve either a slug or a legacy UUID — keeps old /product/<UUID> links working. */
export async function getProductBySlugOrId(slugOrId: string): Promise<Product | null> {
  const bySlug = await getProductBySlug(slugOrId);
  if (bySlug) return bySlug;
  return getProductById(slugOrId);
}

export async function setProductHidden(id: string, hidden: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ is_hidden: hidden, updated_at: new Date().toISOString() } as any)
    .eq('id', id);
  if (error) {
    console.error('Error toggling hidden:', error);
    return false;
  }
  return true;
}

export async function setProductsHiddenBatch(ids: string[], hidden: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ is_hidden: hidden, updated_at: new Date().toISOString() } as any)
    .in('id', ids);
  if (error) {
    console.error('Error batch toggling hidden:', error);
    return false;
  }
  return true;
}

export async function getProductReviewStats(productId: string): Promise<ProductReviewStats | null> {
  const { data, error } = await supabase
    .from("reviews")
    .select("rating")
    .eq("product_id", productId)
    .eq("is_approved", true);

  if (error) {
    console.error("Error fetching product review stats:", error);
    return null;
  }

  const ratings = (data ?? [])
    .map(({ rating }) => rating)
    .filter((rating): rating is number => typeof rating === "number");

  if (!ratings.length) {
    return {
      reviewCount: 0,
      averageRating: 0,
    };
  }

  const averageRating = Number(
    (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
  );

  return {
    reviewCount: ratings.length,
    averageRating,
  };
}

export interface HomepageReview {
  id: string;
  reviewer_name: string;
  rating: number;
  comment: string;
  created_at: string;
  product_name: string;
  product_slug: string | null;
  product_image: string | null;
}

export interface HomepageReviewsData {
  reviews: HomepageReview[];
  totalCount: number;
  averageRating: number;
}

// Homepage reviews (Dec 2026): the 6 genuine, clean, approved buyer
// reviews chosen for the homepage. Every other approved review still shows
// on its own product page. Never invent a review: add a new ID here only
// after a real customer review is approved in the admin panel.
const HOMEPAGE_REVIEW_IDS = [
  "a25f75a5-357c-4cda-8ead-efd65a190e6c", // Fashion Hub — Mini Hair Straightener
  "cc1bd574-4c45-406a-a060-c8afd7ea6d09", // Mehak — Mini Hair Straightener
  "cf125960-cd63-4eb3-bc6f-f444044839d7", // Laiba Mustafa — Rexine Tote Bag
  "d3a13c74-e06b-477a-b732-422f60d3d108", // STYLE STORE HUB — Leather Wallet
  "472ba4d8-ea8b-42ca-889b-a43a73188829", // YM Shopping Centre — Leather Wallet
  "5c79705e-3614-49f0-8005-9588a7e68020", // Ziba and Zouq closet — Leather Wallet
];

export async function getHomepageReviews(): Promise<HomepageReviewsData> {
  const { data: all, error: allError } = await supabase
    .from("reviews")
    .select("rating")
    .eq("is_approved", true);
  if (allError) return { reviews: [], totalCount: 0, averageRating: 0 };
  const ratings = (all ?? [])
    .map((r: any) => r.rating)
    .filter((r: any) => typeof r === "number");
  const totalCount = ratings.length;
  const averageRating = totalCount
    ? Number((ratings.reduce((a: number, b: number) => a + b, 0) / totalCount).toFixed(1))
    : 0;

  const { data, error } = await supabase
    .from("reviews")
    .select("id, reviewer_name, rating, comment, created_at, product_id")
    .in("id", HOMEPAGE_REVIEW_IDS)
    .eq("is_approved", true);
  if (error || !data) return { reviews: [], totalCount, averageRating };

  const products = await getProducts();
  const byId = new Map(products.map((p) => [p.id, p]));
  const reviews = HOMEPAGE_REVIEW_IDS
    .map((id) => (data as any[]).find((r) => r.id === id))
    .filter((r: any) => !!r && !!r.comment)
    .map((r: any) => {
      const p = byId.get(r.product_id);
      return {
        id: r.id,
        reviewer_name: r.reviewer_name,
        rating: r.rating,
        comment: r.comment as string,
        created_at: r.created_at,
        product_name: p?.name ?? "Gen Z Storee",
        product_slug: p?.slug ?? null,
        product_image: p?.image ?? null,
      } satisfies HomepageReview;
    });
  return { reviews, totalCount, averageRating };
}

/**
 * Fee columns are NOT NULL with a DB default (migration
 * 20261201000000_pakistan_fields: delivery_fee_pkr numeric NOT NULL
 * DEFAULT 165, cod_fee_pkr numeric NOT NULL DEFAULT 50), and the admin
 * form labels them "blank = 165" / "blank = 50" — but the form sends an
 * explicit null when they are left blank, and Postgres treats an explicit
 * NULL as a value, not as "use the default": the insert is rejected with
 * "null value in column violates not-null constraint" while the UI still
 * showed "Product added". Dropping a null fee key lets the DB default
 * apply on insert and preserves the stored fee on update. This is the
 * single chokepoint for every product write (form add, CSV batch, edit).
 *
 * The Phase-2A SEO columns are the opposite case: they are NULLABLE with
 * no defaults (migration 20261210160000_product_seo_fields), so a blank
 * admin field is stored as an explicit NULL (clearing the field on edit)
 * — the key is KEPT, not dropped. Blank strings are normalised to NULL
 * here so a cleared field reads as "not set" (template fallback) instead
 * of an empty meta tag, and an empty/blank FAQ list is stored as NULL.
 * The fee null-dropping behaviour above is unchanged.
 */
export function sanitizeProductWrite<T extends { price?: string; original_price?: string | null; discount_percent?: number | null; delivery_fee_pkr?: number | null; cod_fee_pkr?: number | null; meta_title?: string | null; meta_description?: string | null; image_alt?: string | null; faq?: ProductFaqItem[] | null }>(row: T): T {
  const out = { ...row };
  // No fake discounts (2026-12-15): never store a discount_percent without a
  // real original_price above the selling price, and never invent an
  // original price from a percent. Only enforced when the write carries the
  // price (full form/CSV writes); partial updates without price pass through.
  if ("price" in out && ("original_price" in out || "discount_percent" in out)) {
    const discount = realDiscount({ price: out.price ?? "", original_price: out.original_price ?? null });
    if (discount) {
      out.discount_percent = discount.percent;
    } else {
      out.original_price = null;
      out.discount_percent = null;
    }
  }
  if (out.delivery_fee_pkr === null || out.delivery_fee_pkr === undefined) delete out.delivery_fee_pkr;
  if (out.cod_fee_pkr === null || out.cod_fee_pkr === undefined) delete out.cod_fee_pkr;
  if ("meta_title" in out && (out.meta_title === "" || (typeof out.meta_title === "string" && out.meta_title.trim() === ""))) out.meta_title = null;
  if ("meta_description" in out && (out.meta_description === "" || (typeof out.meta_description === "string" && out.meta_description.trim() === ""))) out.meta_description = null;
  if ("image_alt" in out && (out.image_alt === "" || (typeof out.image_alt === "string" && out.image_alt.trim() === ""))) out.image_alt = null;
  if ("faq" in out) out.faq = normalizeFaq(out.faq);
  return out;
}

export async function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product | null> {
  const { videos, ...rest } = product;
  const insertData = sanitizeProductWrite({ ...rest, videos: videos || [], slug: rest.slug || productSlug(rest.name) });
  const { data, error } = await supabase
    .from('products')
    .insert(insertData as any)
    .select()
    .single();

  if (error) {
    console.error('Error adding product:', error);
    return null;
  }
  return data as unknown as Product;
}

export async function addProductsBatch(products: Omit<Product, 'id' | 'created_at' | 'updated_at'>[]): Promise<number> {
  let inserted = 0;
  const batchSize = 50;
  const mapped = products.map(p => sanitizeProductWrite({ ...p, videos: p.videos || [] }));
  for (let i = 0; i < mapped.length; i += batchSize) {
    const batch = mapped.slice(i, i + batchSize);
    const { error } = await supabase.from('products').insert(batch as any);
    if (!error) inserted += batch.length;
    else console.error('Batch insert error:', error);
  }
  return inserted;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ ...sanitizeProductWrite(updates as { delivery_fee_pkr?: number | null; cod_fee_pkr?: number | null }), updated_at: new Date().toISOString() } as any)
    .eq('id', id);
  
  if (error) {
    console.error('Error updating product:', error);
    return false;
  }
  return true;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting product:', error);
    return false;
  }
  return true;
}

export async function deleteProductsBatch(ids: string[]): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .in('id', ids);
  
  if (error) {
    console.error('Error batch deleting:', error);
    return false;
  }
  return true;
}

export async function deleteAllProducts(): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');
  
  if (error) {
    console.error('Error deleting all:', error);
    return false;
  }
  return true;
}

export async function checkIsAdmin(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .maybeSingle();

  return !!data;
}

export async function uploadProductMedia(file: File, folder: string = 'images'): Promise<string | null> {
  const ext = file.name.split('.').pop();
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  
  const { error } = await supabase.storage
    .from('product-media')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from('product-media')
    .getPublicUrl(fileName);

  return urlData.publicUrl;
}
