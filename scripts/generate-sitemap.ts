// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
// Includes static routes + dynamic products and published blog posts.

import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://www.genzstoree.site";
// SECURITY: the Supabase anon key used to be hardcoded in this file and is
// committed in git history — it MUST be rotated in the Supabase dashboard.
// The key now comes from the environment only; never paste a key here.
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://wxpxwmkkyvjiluchsioh.supabase.co";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: string;
}

const today = new Date().toISOString().slice(0, 10);

const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "daily", priority: "1.0", lastmod: today },
  { path: "/category/shop", changefreq: "daily", priority: "0.9", lastmod: today },
  { path: "/category/trending-now", changefreq: "daily", priority: "0.9", lastmod: today },
  { path: "/category/fashion-apparel", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/pet-food-supplies", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/beauty-skincare", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/home-kitchen", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/electronics", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/tech-gadgets", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/fitness-outdoors", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/health-wellness", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/toys-games", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/bags-accessories", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/jewellery-watches", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/category/digital-gifts", changefreq: "weekly", priority: "0.8", lastmod: today },
  { path: "/blog", changefreq: "daily", priority: "0.8", lastmod: today },
  { path: "/faq", changefreq: "monthly", priority: "0.5", lastmod: today },
  { path: "/about/our-story", changefreq: "monthly", priority: "0.5", lastmod: today },
  { path: "/about/customer-care", changefreq: "monthly", priority: "0.5", lastmod: today },
  { path: "/about/delivery-info", changefreq: "monthly", priority: "0.5", lastmod: today },
  { path: "/about/return-policy", changefreq: "monthly", priority: "0.5", lastmod: today },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3", lastmod: today },
  { path: "/terms-of-service", changefreq: "yearly", priority: "0.3", lastmod: today },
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
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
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
    changefreq: "weekly",
    priority: "0.7",
  }));
  if (slugFallbacks > 0) {
    console.warn(`[sitemap] ${slugFallbacks} product(s) have no slug and fell back to UUID URLs — backfill slugs in the admin panel.`);
  }

  const blogEntries: SitemapEntry[] = posts.map((p) => ({
    path: `/blog/${p.slug}`,
    lastmod: (p.updated_at || today).slice(0, 10),
    changefreq: "monthly",
    priority: "0.6",
  }));

  const entries = [...staticEntries, ...productEntries, ...blogEntries];
  writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
  console.log(
    `sitemap.xml written: ${entries.length} entries (${staticEntries.length} static, ${productEntries.length} products, ${blogEntries.length} blog posts)`,
  );
}

main();