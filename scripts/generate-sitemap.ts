// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
// Includes static routes + dynamic products and published blog posts.

import { writeFileSync, readFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://www.genzstoree.site";
// SECURITY: the Supabase anon key used to be hardcoded in this file and is
// committed in git history — it MUST be rotated in the Supabase dashboard.
// The key now comes from the environment only; never paste a key here.
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://wxpxwmkkyvjiluchsioh.supabase.co";
// Resolve the anon key: build env first, then the repo's .env file.
// Lovable's build runs this script with tsx, which does NOT load .env, and
// Lovable Secrets reject VITE_ names — so without this fallback the build
// silently wrote a static-only sitemap (34 entries, no products). The .env
// file is present in the Lovable-synced copy. The value used here is the
// publishable key (already public in the client bundle); never log it.
function resolveAnonKey(): string {
  if (process.env.SUPABASE_ANON_KEY) return process.env.SUPABASE_ANON_KEY;
  try {
    const env = readFileSync(resolve(".env"), "utf8");
    for (const line of env.split("\n")) {
      const m = line.match(/^(?:SUPABASE_ANON_KEY|VITE_SUPABASE_PUBLISHABLE_KEY)=(.+)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    // No .env — fall through to the empty-key warning below.
  }
  return "";
}
const SUPABASE_ANON_KEY = resolveAnonKey();

interface SitemapEntry {
  path: string;
  // lastmod is only set when it reflects a real content change (product /
  // blog updated_at). Static pages omit it: stamping every URL with the
  // build date makes lastmod meaningless and Google ignores it then.
  // changefreq and priority are NOT emitted: Google ignores both.
  lastmod?: string;
}

const today = new Date().toISOString().slice(0, 10);

// Static routes (non-category pages). Category pages are added dynamically
// below from the live product data — only slugs that actually have products
// are listed. Listing the ~18 empty category pages was telling Google to
// crawl thin pages (several already showed as soft 404 / crawled-not-indexed
// in Search Console), so they stay out of the sitemap until products exist.
const staticEntries: SitemapEntry[] = [
  { path: "/" },
  { path: "/blog" },
  { path: "/faq" },
  { path: "/about/our-story" },
  { path: "/about/customer-care" },
  { path: "/about/delivery-info" },
  { path: "/about/return-policy" },
  { path: "/privacy-policy" },
  { path: "/terms-of-service" },
  { path: "/cookie-policy" },
];

// Same slug rules as src/lib/categoryMap.ts categorySlug().
// Paired slugs share both categories on purpose (see categoryMap.ts): the
// shop has no products filed directly under "Electronics" (gadgets are
// "Tech Gadgets") and none under "Bags & Clutches" (the tote is
// "Bags & Accessories"), so those pages show the sibling category instead
// of an empty page — and both slugs belong in the sitemap.
const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/&/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
const pairedSlugs: Record<string, string[]> = {
  "tech-gadgets": ["electronics"],
  "electronics": ["tech-gadgets"],
  "bags-accessories": ["bags-clutches"],
  "bags-clutches": ["bags-accessories"],
};

async function fetchRows<T>(path: string): Promise<T[]> {
  if (!SUPABASE_ANON_KEY) {
    console.warn("[sitemap] SUPABASE_ANON_KEY is not set — skipping dynamic rows (static routes only). Set it in .env (never commit it).");
    return [];
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });
    if (!res.ok) {
      console.warn(`[sitemap] fetch failed (${res.status}) for ${path}`);
      return [];
    }
    return (await res.json()) as T[];
  } catch (e) {
    console.warn(`[sitemap] fetch error for ${path}:`, (e as Error).message);
    return [];
  }
}

function xmlEscape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${xmlEscape(BASE_URL + e.path)}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

async function main() {
  // Product URLs use the SEO slug (/product/<slug>). UUID is only a fallback
  // for products whose slug is missing (pre-migration rows) — those are
  // counted and logged so the owner can backfill slugs.
  const products = await fetchRows<{ id: string; slug: string | null; name: string | null; category: string | null; updated_at: string }>(
    "products?select=id,slug,name,category,updated_at&is_hidden=eq.false&order=updated_at.desc",
  );
  const posts = await fetchRows<{ slug: string; updated_at: string }>(
    "blog_posts?select=slug,updated_at&published=eq.true&order=updated_at.desc",
  );

  const slugFallbacks = products.filter((p) => !p.slug).length;
  const productEntries: SitemapEntry[] = products.map((p) => ({
    path: `/product/${p.slug || p.id}`,
    lastmod: (p.updated_at || today).slice(0, 10),
  }));
  if (slugFallbacks > 0) {
    console.warn(`[sitemap] ${slugFallbacks} product(s) have no slug and fell back to UUID URLs — backfill slugs in the admin panel.`);
  }

  const blogEntries: SitemapEntry[] = posts.map((p) => ({
    path: `/blog/${p.slug}`,
    lastmod: (p.updated_at || today).slice(0, 10),
  }));

  // Category pages: only slugs with at least one visible product, plus
  // /category/shop (all products). lastmod for a category is the newest
  // updated_at of the products it shows — a real content-change date.
  const categoryLastmod = new Map<string, string>();
  for (const p of products) {
    if (!p.category) continue;
    const updated = (p.updated_at || today).slice(0, 10);
    const slugs = [slugify(p.category), ...(pairedSlugs[slugify(p.category)] || [])];
    for (const s of slugs) {
      const prev = categoryLastmod.get(s);
      if (!prev || updated > prev) categoryLastmod.set(s, updated);
    }
  }
  const categoryEntries: SitemapEntry[] = [
    { path: "/category/shop" },
    ...[...categoryLastmod.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([slug, lastmod]) => ({ path: `/category/${slug}`, lastmod })),
  ];

  // Dedupe by path (paired category slugs / duplicate slugs can repeat a
  // URL); keep the newest real lastmod. A zero-product result means the
  // build could not read the catalogue — warn loudly instead of silently
  // publishing a stale/static-only sitemap.
  if (productEntries.length === 0) {
    console.warn("[sitemap] WARNING: 0 products fetched — sitemap will be missing every product page. Check SUPABASE_ANON_KEY / anon SELECT grants before publishing.");
  }
  const byPath = new Map<string, SitemapEntry>();
  for (const e of [...staticEntries, ...categoryEntries, ...productEntries, ...blogEntries]) {
    const prev = byPath.get(e.path);
    if (!prev || (e.lastmod || "") > (prev.lastmod || "")) byPath.set(e.path, e);
  }
  const entries = [...byPath.values()];
  writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
  console.log(
    `sitemap.xml written: ${entries.length} entries (${staticEntries.length} static, ${categoryEntries.length} categories, ${productEntries.length} products, ${blogEntries.length} blog posts)`,
  );
}

main();