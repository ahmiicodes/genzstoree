
# Global Marketplace Pivot — Build Plan

This is a large rebuild. I'll ship it in 4 ordered phases so the store stays usable between phases. Phases 1–2 are foundational and must land first.

---

## Phase 1 — Foundation & Cleanup

**Remove Pakistan/WhatsApp identity**
- Strip WhatsApp number `923124027080` from header, footer, contact, checkout, AI chatbot, blog, SEO metadata, sitemap, JSON-LD.
- Remove "Karachi, Pakistan" address strings; replace store location with generic "Global Online Store".
- Replace PKR formatter with multi-currency formatter (default USD).
- Update SEO: title/meta/keywords/JSON-LD switch from Pakistan-focused to global.
- Remove Markaz dropshipping scraper UI (Pakistan-specific source).
- **Digital Gifts product flow** (giftcards etc.) — keep intact; this is the only flow that retains a manual fulfillment path (admin emails delivery). No WhatsApp.

**Database migrations**
- Extend `products`: `price_usd numeric`, `compare_at_usd numeric`, `sku text`, `weight_grams int`, `tax_code text`, `product_type` ('physical'|'digital'), `stock_threshold int`.
- Convert existing non-digital products from PKR text → USD numeric (÷280, rounded). Digital products stay untouched per your instruction.
- Extend `orders`: line items (new `order_items` table), `email`, `shipping_address` jsonb, `billing_address` jsonb, `subtotal_usd`, `shipping_usd`, `tax_usd`, `total_usd`, `currency`, `stripe_session_id`, `stripe_payment_intent`, `tracking_number`, `tracking_carrier`, `fulfillment_status`, `payment_status`.
- New tables: `coupons`, `coupon_redemptions`, `shipping_zones`, `shipping_rates`, `carts` (for abandoned cart), `inventory_logs`.
- RLS + GRANTs on every new table. Customers see only their own orders; admins manage all.

**Security hardening**
- Run security scan, fix all high/critical findings.
- Enable HIBP leaked-password check.
- Tighten `profiles` RLS (currently world-readable — restrict to owner + admin).
- Add rate-limiting + zod validation on every edge function.
- Server-side coupon validation and stock decrement (never trust client).

---

## Phase 2 — Global Checkout (Stripe)

**Stripe Payments**
- Enable seamless Stripe via `enable_stripe_payments` (cards + Apple Pay + Google Pay).
- Sync each product to Stripe (price, tax code).
- Tax handling: Stripe automatic_tax for tax calc/collection (eligibility-aware default).

**Multi-currency**
- Prices stored in USD; display converted via daily FX rates cached in a `fx_rates` table (refreshed by cron edge function).
- Currency selector in header; persisted per-user.

**Zone-based shipping**
- Admin defines zones (e.g. US, EU, UK, APAC, Rest of World) and flat/weight-based rates per zone.
- Cart calculates shipping at checkout based on destination + cart weight.
- Free-shipping threshold per zone.

**AliExpress-style checkout (themed, no AliExpress mention)**
- Single-page checkout matching Gen Z dark/teal theme:
  - Left: shipping address form (auto-filled from profile), shipping method selector, payment method (Stripe Elements).
  - Right: sticky order summary with line items, subtotal, shipping, tax, total, coupon input.
  - Trust badges (secure payment, money-back, encrypted) styled in teal.
  - Express checkout buttons on top (Apple/Google Pay).
- Cart drawer + dedicated `/cart` and `/checkout` routes.
- Order confirmation page + branded confirmation email.

---

## Phase 3 — Professional Admin Dashboard

Replace current PIN gate with proper admin auth (keep PIN as MFA step). All routes under `/admin/*`, gated by `has_role('admin')`.

- **Dashboard home**: KPI cards (today/7d/30d revenue, orders, AOV, conversion), revenue line chart, top products table.
- **Orders**: filter/search by status, customer, date. Order detail page with items, addresses, payment status, fulfillment status, refund button, **tracking # + carrier + auto email**, downloadable PDF invoice.
- **Products**: CRUD with images, variants, SKU, stock, tax code, Stripe sync button, bulk actions, CSV import/export.
- **Inventory**: low-stock alerts (threshold per product), restock history, automatic email to admin when stock < threshold.
- **Customers**: list with LTV, order count, last order; detail page with order history.
- **Coupons/Discounts**: percent/fixed, min spend, usage limits, expiry, per-customer limits.
- **Abandoned carts**: list carts with no checkout in 24h; one-click "send recovery email" with coupon.
- **Analytics**: charts for revenue, orders, top SKUs, conversion funnel.
- **Settings**: store info, shipping zones, tax, email templates, FX refresh.

---

## Phase 4 — Polish & Fixes

- **Fix digital products glitch**: the page that "changes after a glitch and shows unwanted data" — investigate, reproduce, and fix (likely stale state / race condition on product fetch). Will diagnose with session replay first.
- Remove all PKR currency strings and obsolete copy across pages.
- Add cookie consent + privacy/terms pages updated for global commerce.
- Sitemap + robots.txt regenerated.
- Final security re-scan; close findings.
- Memory update: replace Pakistan/WhatsApp rules with global commerce rules.

---

## Technical notes
- Stack stays React + Vite + Tailwind + shadcn + Supabase. No new framework.
- Stripe via `enable_stripe_payments` (no API key needed from you).
- All money columns are `numeric(12,2)`; never floats.
- Currency formatter: `new Intl.NumberFormat(locale, { style: 'currency', currency })`.
- Cron edge function refreshes FX daily from a free provider (exchangerate.host).
- Email templates extend the existing branded React Email setup.

---

## What I need from you before I start
1. **Stripe seller country** — what country is the business registered in? (Determines tax-handling default.)
2. **Default store currency for pricing** — USD recommended; confirm or override.
3. **Approve plan** so I can begin Phase 1.

After approval I'll execute Phase 1 end-to-end, then check in before Phase 2.
