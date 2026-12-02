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

// Static routes: every category page that exists in src/pages/Category.tsx
// (both the store's own slugs and the catalogue slugs in productStore).
const staticEntries: SitemapEntry[] = [
  { path: "/" },
  { path: "/category/shop" },
  { path: "/category/trending-now" },
  { path: "/category/trending-collection" },
  { path: "/category/fashion-apparel" },
  { path: "/category/womens-unstitched" },
  { path: "/category/womens-stitched" },
  { path: "/category/mens-clothing" },
  { path: "/category/perfumes" },
  { path: "/category/jewellery" },
  { path: "/category/jewellery-watches" },
  { path: "/category/electronics" },
  { path: "/category/tech-gadgets" },
  { path: "/category/beauty-skincare" },
  { path: "/category/beauty-health" },
  { path: "/category/mobile-accessories" },
  { path: "/category/home-kitchen" },
  { path: "/category/home-gifts" },
  { path: "/category/bags-accessories" },
  { path: "/category/bags-clutches" },
  { path: "/category/kids-baby" },
  { path: "/category/fitness-outdoors" },
  { path: "/category/health-wellness" },
  { path: "/category/toys-games" },
  { path: "/category/pet-food-supplies" },
  { path: "/category/digital-gifts" },
  { path: "/blog" },
  { path: "/faq" },
  { path: "/about/our-story" },
  { path: "/about/customer-care" },
  { path: "/about/delivery-info" },
  { path: "/about/return-policy" },
  { path: "/privacy-policy" },
  { path: "/terms-of-service" },
];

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
  const products = await fetchRows<{ id: string; slug: string | null; name: string | null; updated_at: string }>(
    "products?select=id,slug,name,updated_at&is_hidden=eq.false&order=updated_at.desc",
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

  const entries = [...staticEntries, ...productEntries, ...blogEntries];
  writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
  console.log(
    `sitemap.xml written: ${entries.length} entries (${staticEntries.length} static, ${productEntries.length} products, ${blogEntries.length} blog posts)`,
  );
}

main();