// Build-time prerender for the Gen Z Storee SPA.
//
// Problem: the store is client-side rendered, so a crawler that does not run
// JavaScript sees an empty shell on every route except the homepage (which
// carries its meta + JSON-LD in the static index.html). Google Search
// Console (Dec 2026) shows only 1 of 80 sitemap pages indexed — the
// homepage. This script writes one static HTML file per public route into
// dist/ (dist/product/<slug>/index.html, dist/category/<slug>/index.html,
// dist/blog/<slug>/index.html, plus the static pages). Each file is the
// built index.html with route-specific <title>, meta, canonical, Open
// Graph and JSON-LD, plus a short static text block inside #root so
// crawlers see real content. The SPA bundle still boots from every file
// and React replaces the static block on mount (createRoot clears #root).
//
// SAFETY: this script must NEVER fail the build. Everything is wrapped in
// try/catch, every external fetch has a fallback, and the process always
// exits 0. If Supabase is unreachable, product/blog pages fall back to
// the sitemap URL list with minimal meta; static pages are still written.
// Run as the `postbuild` step (npm runs postbuild automatically after
// `npm run build`). It is plain Node — no tsx/bundler needed.
//
// NEVER log the Supabase key. The key is the publishable key (already
// public in the client bundle); it is read from the environment or .env
// exactly like scripts/generate-sitemap.ts does.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { resolve, dirname } from "path";

const BASE_URL = "https://www.genzstoree.site";
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://wxpxwmkkyvjiluchsioh.supabase.co";

function resolveAnonKey() {
  if (process.env.SUPABASE_ANON_KEY) return process.env.SUPABASE_ANON_KEY;
  try {
    const env = readFileSync(resolve(".env"), "utf8");
    for (const line of env.split("\n")) {
      const m = line.match(/^(?:SUPABASE_ANON_KEY|VITE_SUPABASE_PUBLISHABLE_KEY)=(.+)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    // No .env — fall through.
  }
  return "";
}

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// JSON-LD as a script tag; escape "</" so a stray "</script>" in content
// can never close the block early.
const jsonLdTag = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/<\//g, "<\\/")}</script>`;

async function fetchRows(path, anonKey) {
  if (!anonKey) return [];
  try {
    // 10s timeout: a hung Supabase must not stall the build (the sitemap
    // fallback below still produces usable pages).
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// Same slug rules as src/lib/categoryMap.ts categorySlug().
const slugify = (name) =>
  String(name || "")
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/&/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Paired slugs share both categories (see categoryMap.ts).
const pairedSlugs = {
  "tech-gadgets": ["electronics"],
  electronics: ["tech-gadgets"],
  "bags-accessories": ["bags-clutches"],
  "bags-clutches": ["bags-accessories"],
};

const money = (n, currency) => {
  const v = Number(n);
  if (currency === "USD") return `$${v.toFixed(2)}`;
  if (currency === "GBP") return `£${v}`;
  if (currency === "INR") return `₹${v}`;
  return `Rs ${v.toLocaleString("en-PK")}`;
};

// --- source parsing (single source of truth stays in the React pages) ---

// categoryMeta from src/pages/Category.tsx: { slug: { title, description } }
function parseCategoryMeta() {
  try {
    const src = readFileSync(resolve("src/pages/Category.tsx"), "utf8");
    const out = {};
    const re =
      /"([a-z0-9-]+)":\s*\{[^}]*?title:\s*"([^"]*)"[^}]*?description:\s*"([^"]*)"/gs;
    for (const m of src.matchAll(re)) out[m[1]] = { title: m[2], description: m[3] };
    return out;
  } catch {
    return {};
  }
}

// First string-literal title="..." / description="..." on a page's SEOHead.
function parsePageMeta(file) {
  try {
    const src = readFileSync(resolve(file), "utf8");
    const t = src.match(/title="([^"]+)"/);
    const d = src.match(/description="([^"]+)"/);
    return { title: t ? t[1] : null, description: d ? d[1] : null };
  } catch {
    return { title: null, description: null };
  }
}

// The faqs array in src/pages/FAQ.tsx, for the FAQPage schema.
function parseFaqs() {
  try {
    const src = readFileSync(resolve("src/pages/FAQ.tsx"), "utf8");
    const out = [];
    const re =
      /\{\s*question:\s*"((?:[^"\\]|\\.)*)",\s*answer:\s*"((?:[^"\\]|\\.)*)"/g;
    for (const m of src.matchAll(re)) {
      out.push({
        q: m[1].replace(/\\"/g, '"'),
        a: m[2].replace(/\\"/g, '"'),
      });
    }
    return out;
  } catch {
    return [];
  }
}

// Category buying-guide copy from src/lib/categoryCopy.ts (Phase 2B).
// The data file is written parser-friendly (double-quoted string literals,
// one per line, no double quotes / square brackets / braces inside copy
// text), so this stays a plain regex scan like parseCategoryMeta above.
// Returns { [slug]: { parts: string[] (static HTML fragments, in file
// order), faq: [{ q, a }] } }. Aliases get no copy here either — the React
// page renders the pointer; the prerendered alias page keeps the short
// meta text only.
function parseCategoryCopy() {
  const out = {};
  try {
    const src = readFileSync(resolve("src/lib/categoryCopy.ts"), "utf8");
    const unq = (s) => String(s || "").replace(/\\"/g, '"');
    const stringsIn = (arrBody) =>
      [...arrBody.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => unq(m[1]));
    // Top-level entries only: exactly two-space indent, "slug": {
    const entryRe = /^  "([a-z0-9-]+)": \{$/gm;
    let em;
    while ((em = entryRe.exec(src))) {
      const slug = em[1];
      // Brace-balanced block starting at the entry's opening brace.
      let i = em.index + em[0].length - 1; // at "{"
      let depth = 0;
      let j = i;
      for (; j < src.length; j++) {
        if (src[j] === "{") depth++;
        else if (src[j] === "}") {
          depth--;
          if (depth === 0) break;
        }
      }
      const block = src.slice(i, j + 1);
      const parts = [];
      const faq = [];
      const tokenRe =
        /intro:\s*"((?:[^"\\]|\\.)*)"|heading:\s*"((?:[^"\\]|\\.)*)"|paragraphs:\s*\[([^\]]*)\]|bullets:\s*\[([^\]]*)\]|ordered:\s*\[([^\]]*)\]|note:\s*"((?:[^"\\]|\\.)*)"|afterProducts:\s*\[([^\]]*)\]|name:\s*"((?:[^"\\]|\\.)*)",\s*price:\s*"((?:[^"\\]|\\.)*)",\s*slug:\s*"((?:[^"\\]|\\.)*)",\s*blurb:\s*"((?:[^"\\]|\\.)*)"(?:,\s*context:\s*"((?:[^"\\]|\\.)*)")?|question:\s*"((?:[^"\\]|\\.)*)",\s*answer:\s*"((?:[^"\\]|\\.)*)"/g;
      let tm;
      while ((tm = tokenRe.exec(block))) {
        if (tm[1] !== undefined) parts.push(para(unq(tm[1])));
        else if (tm[2] !== undefined) parts.push(h2(unq(tm[2])));
        else if (tm[3] !== undefined) stringsIn(tm[3]).forEach((s) => parts.push(para(s)));
        else if (tm[4] !== undefined) parts.push(ulist(stringsIn(tm[4])));
        else if (tm[5] !== undefined) parts.push(olist(stringsIn(tm[5])));
        else if (tm[6] !== undefined) parts.push(para(unq(tm[6])));
        else if (tm[7] !== undefined) stringsIn(tm[7]).forEach((s) => parts.push(para(s)));
        else if (tm[8] !== undefined) {
          const name = unq(tm[8]);
          const price = unq(tm[9]);
          const pslug = unq(tm[10]);
          const blurb = unq(tm[11]);
          const ctx = tm[12] !== undefined ? ` (${unq(tm[12])})` : "";
          parts.push(
            h3(`${name} — ${price}`) +
              para(blurb) +
              linkList([[`${name} — ${price}${ctx}`, `/product/${pslug}`]]),
          );
        } else if (tm[13] !== undefined) {
          faq.push({ q: unq(tm[13]), a: unq(tm[14]) });
        }
      }
      if (faq.length) {
        parts.push(h2("Frequently Asked Questions"));
        for (const f of faq) parts.push(para(`Q: ${f.q}`), para(`A: ${f.a}`));
      }
      out[slug] = { parts, faq };
    }
  } catch {
    // No copy — category pages keep the short meta text only.
  }
  return out;
}

// Alias slug -> canonical slug, from categoryCopy.ts (Phase 2B). Alias
// pages get a short pointer to the canonical guide instead of duplicate copy.
function parseCategoryCopyAlias() {
  try {
    const src = readFileSync(resolve("src/lib/categoryCopy.ts"), "utf8");
    const start = src.indexOf("export const categoryCopyAlias");
    if (start === -1) return {};
    const block = src.slice(start, src.indexOf("};", start));
    const out = {};
    for (const m of block.matchAll(/"?([a-z0-9-]+)"?:\s*"([a-z0-9-]+)"/g)) {
      out[m[1]] = m[2];
    }
    return out;
  } catch {
    return {};
  }
}

const stripMd = (s) =>
  String(s || "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// --- HTML assembly ---

function replaceMeta(html, attr, name, value) {
  // <meta name="description" content="..." /> or property="og:title" ...
  const re = new RegExp(
    `(<meta ${attr}="${name}" content=")[^"]*(")`,
  );
  if (re.test(html)) return html.replace(re, `$1${esc(value)}$2`);
  return html.replace("</head>", `<meta ${attr}="${name}" content="${esc(value)}" />\n</head>`);
}

function buildPage(template, opts) {
  let html = template;
  // Strip the template's homepage JSON-LD (WebSite / Organization /
  // OnlineStore / FAQPage from index.html) BEFORE appending this page's
  // own schema. Without this the homepage's 4-question FAQPage leaked onto
  // every prerendered product/category/blog page (audit §3, Dec 2026) —
  // duplicate, misplaced FAQ schema on ~50 URLs. The homepage itself is
  // dist/index.html and is never passed through buildPage, so its blocks
  // stay intact there. Static pages re-add their own schema below (the
  // /faq page re-adds its own FAQPage from FAQ.tsx).
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(opts.title)}</title>`);
  html = replaceMeta(html, "name", "description", opts.description);
  if (opts.keywords) html = replaceMeta(html, "name", "keywords", opts.keywords);
  html = html.replace(
    /(<link rel="canonical" href=")[^"]*(")/,
    `$1${BASE_URL}${opts.canonical}$2`,
  );
  html = replaceMeta(html, "property", "og:type", opts.ogType || "website");
  html = replaceMeta(html, "property", "og:title", opts.title);
  html = replaceMeta(html, "property", "og:description", opts.description);
  html = replaceMeta(html, "property", "og:url", `${BASE_URL}${opts.canonical}`);
  if (opts.ogImage) {
    html = replaceMeta(html, "property", "og:image", opts.ogImage);
    html = replaceMeta(html, "name", "twitter:image", opts.ogImage);
  }
  if (opts.ogImageAlt) {
    html = replaceMeta(html, "property", "og:image:alt", opts.ogImageAlt);
    html = replaceMeta(html, "name", "twitter:image:alt", opts.ogImageAlt);
  }
  html = replaceMeta(html, "name", "twitter:title", opts.title);
  html = replaceMeta(html, "name", "twitter:description", opts.description);
  const headExtras = [];
  if (opts.productPrice !== undefined) {
    headExtras.push(
      `<meta property="product:price:amount" content="${esc(opts.productPrice)}" />`,
      `<meta property="product:price:currency" content="${esc(opts.productCurrency || "PKR")}" />`,
    );
  }
  for (const ld of opts.jsonLd || []) headExtras.push(jsonLdTag(ld));
  if (headExtras.length) {
    html = html.replace("</head>", `${headExtras.join("\n")}\n</head>`);
  }
  if (opts.bodyHtml) {
    const block = `<div id="root">${opts.bodyHtml}</div>`;
    if (html.includes('<div id="root"></div>')) {
      html = html.replace('<div id="root"></div>', block);
    } else {
      html = html.replace('<div id="root">', `<div id="root">${opts.bodyHtml}`);
    }
  }
  return html;
}

// Static text block shown to crawlers (and briefly pre-JS). Brand colours,
// inline so it never flashes white; React replaces it on mount.
function staticBlock(inner) {
  return (
    `<div style="background:#0b1f1e;color:#ffffff;font-family:system-ui,-apple-system,sans-serif;padding:32px 20px;min-height:100vh">` +
    `<div style="max-width:760px;margin:0 auto">${inner}</div></div>`
  );
}
const h1 = (t) => `<h1 style="font-size:28px;line-height:1.25;margin:0 0 12px">${esc(t)}</h1>`;
const h2 = (t) => `<h2 style="font-size:22px;line-height:1.3;margin:20px 0 8px">${esc(t)}</h2>`;
const h3 = (t) => `<h3 style="font-size:18px;line-height:1.3;margin:16px 0 6px">${esc(t)}</h3>`;
const para = (t) => `<p style="font-size:16px;line-height:1.6;opacity:.9;margin:0 0 12px">${esc(t)}</p>`;
const ulist = (items) =>
  `<ul style="font-size:16px;line-height:1.6;margin:0 0 12px;padding-left:20px">` +
  items.map((t) => `<li>${esc(t)}</li>`).join("") +
  `</ul>`;
const olist = (items) =>
  `<ol style="font-size:16px;line-height:1.6;margin:0 0 12px;padding-left:20px">` +
  items.map((t) => `<li>${esc(t)}</li>`).join("") +
  `</ol>`;
const linkList = (items) =>
  `<ul style="font-size:16px;line-height:2;margin:0 0 12px;padding-left:20px">` +
  items.map(([text, href]) => `<li><a href="${esc(href)}" style="color:#2dd4bf">${esc(text)}</a></li>`).join("") +
  `</ul>`;
const homeLink = `<p style="font-size:14px;opacity:.75"><a href="/" style="color:#2dd4bf">Gen Z Storee — Home</a> · <a href="/category/shop" style="color:#2dd4bf">Shop all products</a></p>`;

function writeRoute(relPath, html) {
  const file = resolve("dist", relPath, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

async function main() {
  const templatePath = resolve("dist/index.html");
  if (!existsSync(templatePath)) {
    console.warn("[prerender] dist/index.html not found — skipping (run after vite build).");
    return;
  }
  const template = readFileSync(templatePath, "utf8");
  const anonKey = resolveAnonKey();
  const today = new Date().toISOString().slice(0, 10);
  const validUntil = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];

  // SEO columns (meta_title/meta_description/faq/image_alt) come from the
  // Phase-2A migration. If it has not been applied to Supabase yet, the
  // select fails and we fall back to the legacy column list so the build
  // still prerenders every product with templated meta instead of dropping
  // to the sitemap fallback.
  const legacyColumns =
    "id,slug,name,category,price,original_price,description,image,images,stock,regional_prices,updated_at";
  let products = await fetchRows(
    `products?select=${legacyColumns},meta_title,meta_description,faq,image_alt&is_hidden=eq.false&order=updated_at.desc`,
    anonKey,
  );
  if (!products.length && anonKey) {
    console.warn("[prerender] product fetch with SEO columns returned nothing — retrying without them (the Phase-2A migration may not be applied yet).");
    products = await fetchRows(
      `products?select=${legacyColumns}&is_hidden=eq.false&order=updated_at.desc`,
      anonKey,
    );
  }
  const posts = await fetchRows(
    "blog_posts?select=slug,title,excerpt,meta_description,meta_title,cover_image,created_at,updated_at,content&published=eq.true&order=created_at.desc",
    anonKey,
  );
  if (!products.length) {
    console.warn("[prerender] no products fetched from Supabase — product/category pages will use the sitemap fallback.");
  }

  const categoryMeta = parseCategoryMeta();
  const categoryCopy = parseCategoryCopy();
  const categoryCopyAlias = parseCategoryCopyAlias();
  const counts = { products: 0, categories: 0, blog: 0, static: 0, fallback: 0 };

  const isDigital = (p) => p.category === "Digital Gifts";
  const priceText = (p) => {
    if (isDigital(p)) {
      const rp = p.regional_prices;
      // Crawlers (Googlebot) are US-based, so the static page shows the USD
      // tier — the same price the JS-rendered page shows a US visitor.
      const usd = rp && rp.USD ? rp.USD.sale : Number(p.price);
      return Number(p.price) === 0 ? "Free" : money(usd, "USD");
    }
    return money(p.price, "PKR");
  };
  const digitalPrice = (p) => {
    const rp = p.regional_prices;
    if (Number(p.price) === 0) return { price: 0, currency: "USD" };
    return { price: rp && rp.USD ? rp.USD.sale : Number(p.price), currency: "USD" };
  };

  // --- product pages ---
  for (const p of products) {
    if (!p.slug) continue;
    const url = `/product/${p.slug}`;
    const digital = isDigital(p);
    const { price, currency } = digital
      ? digitalPrice(p)
      : { price: Number(p.price), currency: "PKR" };
    const title = digital
      ? `${p.name} — Custom Website Template | Gen Z Storee`
      : (p.meta_title && String(p.meta_title).trim()
        ? String(p.meta_title).trim()
        : `${p.name} — Buy Online in Pakistan | Gen Z Storee`);
    const description = digital
      ? `${(p.description || p.name).slice(0, 110)}. Order a custom digital gift website for ${priceText(p)}. Delivered as a live link on WhatsApp, ready in a few hours.`.slice(0, 155)
      : (p.meta_description && String(p.meta_description).trim()
        ? String(p.meta_description).trim().slice(0, 155)
        : `Buy ${p.name} in Pakistan at ${money(p.price, "PKR")}. Cash on Delivery, delivery in 3–5 days, 7-day returns.`.slice(0, 155));
    const images = [p.image, ...(p.images || [])].filter(Boolean);
    // Per-product FAQ (Phase 2A): only well-formed question/answer pairs,
    // same rule as productStore.ts normalizeFaq.
    const faq = Array.isArray(p.faq)
      ? p.faq
          .filter((f) => f && typeof f === "object" && String(f.question || "").trim() && String(f.answer || "").trim())
          .map((f) => ({ question: String(f.question).trim(), answer: String(f.answer).trim() }))
      : [];
    const availability =
      !digital && p.stock !== null && p.stock !== undefined && Number(p.stock) <= 0
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock";
    const offer = digital
      ? {
          "@type": "Offer",
          price,
          priceCurrency: currency,
          availability,
          seller: { "@type": "Organization", name: "Gen Z Storee" },
          areaServed: "Worldwide",
        }
      : {
          "@type": "Offer",
          price,
          priceCurrency: "PKR",
          availability,
          priceValidUntil: validUntil,
          seller: { "@type": "Organization", name: "Gen Z Storee" },
          areaServed: { "@type": "Country", name: "Pakistan" },
          paymentMethod: "Cash on Delivery",
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "PK",
            returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
            merchantReturnDays: 7,
          },
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "PKR" },
            shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
              transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 3, unitCode: "DAY" },
            },
          },
        };
    const jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${BASE_URL}${url}#product`,
        name: p.name,
        description: (p.description || `Buy ${p.name} at Gen Z Storee.`).slice(0, 300),
        ...(images.length ? { image: images } : {}),
        sku: p.slug,
        brand: { "@type": "Brand", name: "Gen Z Storee" },
        category: p.category,
        offers: offer,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: p.category, item: `${BASE_URL}/category/${slugify(p.category)}` },
          { "@type": "ListItem", position: 3, name: p.name, item: `${BASE_URL}${url}` },
        ],
      },
      // FAQPage — only when the product has real FAQ pairs (same rule as
      // the React page; the questions are also in the static body below).
      ...(faq.length
        ? [
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "@id": `${BASE_URL}${url}#faq`,
              mainEntity: faq.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ]
        : []),
      // HowTo — how to order this product (same steps as the React page).
      {
        "@context": "https://schema.org",
        "@type": "HowTo",
        "@id": `${BASE_URL}${url}#how-to-order`,
        name: `How to order ${p.name} at Gen Z Storee`,
        description: `Order ${p.name} online in Pakistan with Cash on Delivery. Delivery in 3–5 days, 7-day returns.`,
        totalTime: "PT5M",
        step: [
          { "@type": "HowToStep", position: 1, name: "Add to cart", text: `Add ${p.name} to your cart on the Gen Z Storee website.` },
          { "@type": "HowToStep", position: 2, name: "Check out", text: "Check out with your name, delivery address and phone number. No online payment is needed." },
          { "@type": "HowToStep", position: 3, name: "Pay on delivery", text: "Pay in cash when your order arrives. Delivery takes 3–5 days across Pakistan." },
        ],
      },
    ];
    const body = staticBlock(
      h1(p.name) +
        // Digital products: no price in the static text — the visitor's
        // local price is rendered by the app once it loads (the JSON-LD
        // above still carries the USD tier for crawlers). Showing the USD
        // price here made every visitor see $ first, then a flicker to
        // their own currency.
        (digital
          ? para("Price shown in your local currency once the page loads.")
          : para(`${priceText(p)} — Cash on Delivery across Pakistan, delivery in 3–5 days, 7-day returns.`)) +
        para(p.description || "") +
        (faq.length
          ? faq.map((f) => para(`${f.question} ${f.answer}`)).join("")
          : "") +
        (digital
          ? para("Custom digital gift website, personalised and delivered as a live link on WhatsApp, ready in a few hours. The price is shown in your local currency (PKR in Pakistan, INR in India, GBP in the UK, USD in the US and Gulf).")
          : para("Order on the website. Pay in cash when your order arrives — no online payment.")) +
        linkList([
          [p.category, `/category/${slugify(p.category)}`],
          ["Shop all products", "/category/shop"],
          ["Frequently asked questions", "/faq"],
        ]) +
        homeLink,
    );
    writeRoute(
      `product/${p.slug}`,
      buildPage(template, {
        title,
        description,
        canonical: url,
        ogType: "product",
        ogImage: images[0] || undefined,
        ogImageAlt: p.image_alt && String(p.image_alt).trim() ? String(p.image_alt).trim() : undefined,
        productPrice: price,
        productCurrency: currency,
        jsonLd,
        bodyHtml: body,
      }),
    );
    counts.products++;
  }

  // --- category pages (only slugs with products, plus /category/shop) ---
  const byCategory = new Map();
  for (const p of products) {
    if (!p.category) continue;
    if (!byCategory.has(p.category)) byCategory.set(p.category, []);
    byCategory.get(p.category).push(p);
  }
  const categorySlugs = new Map(); // slug -> products shown
  for (const [cat, list] of byCategory) {
    const slugs = [slugify(cat), ...(pairedSlugs[slugify(cat)] || [])];
    for (const s of slugs) {
      if (!categorySlugs.has(s)) categorySlugs.set(s, []);
      categorySlugs.get(s).push(...list);
    }
  }
  const shopProducts = products;
  const categoryPages = new Map([["shop", shopProducts], ...categorySlugs]);
  for (const [slug, list] of categoryPages) {
    const meta = categoryMeta[slug] || {
      title: `${slug.replace(/-/g, " ")} — Online Shopping | Gen Z Storee`,
      description: `Shop ${slug.replace(/-/g, " ")} at Gen Z Storee. Cash on Delivery across Pakistan.`,
    };
    const url = `/category/${slug}`;
    const items = list.slice(0, 50).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name,
      item: `${BASE_URL}/product/${p.slug}`,
    }));
    const jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: meta.title.split("—")[0].trim(), item: `${BASE_URL}${url}` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": `${BASE_URL}${url}#collection`,
        name: meta.title,
        description: meta.description,
        url: `${BASE_URL}${url}`,
        inLanguage: "en",
        isPartOf: { "@type": "WebSite", name: "Gen Z Storee", url: BASE_URL },
        mainEntity: { "@type": "ItemList", itemListElement: items },
      },
    ];
    // Buying-guide copy (Phase 2B): same FAQPage block the React page
    // emits, plus the guide text in the static block below.
    const copy = categoryCopy[slug];
    if (copy && copy.faq.length) {
      jsonLd.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${BASE_URL}${url}#faq`,
        mainEntity: copy.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }
    const body = staticBlock(
      h1(meta.title.split("—")[0].trim()) +
        para(meta.description) +
        para(`${list.length} product${list.length === 1 ? "" : "s"} in this category.`) +
        linkList(list.slice(0, 50).map((p) => [`${p.name} — ${priceText(p)}`, `/product/${p.slug}`])) +
        (copy ? copy.parts.join("") : "") +
        (categoryCopyAlias[slug]
          ? `<p style="font-size:16px;line-height:1.6;margin:0 0 12px">This is the same range as <a href="/category/${categoryCopyAlias[slug]}" style="color:#2dd4bf">${esc((categoryMeta[categoryCopyAlias[slug]] || {}).title?.split("—")[0]?.trim() || categoryCopyAlias[slug])}</a> — the buying guide lives there, so there is one page for this range, not two.</p>`
          : "") +
        homeLink,
    );
    writeRoute(
      `category/${slug}`,
      buildPage(template, {
        title: meta.title,
        description: meta.description,
        canonical: url,
        jsonLd,
        bodyHtml: body,
      }),
    );
    counts.categories++;
  }

  // --- blog posts ---
  for (const post of posts) {
    if (!post.slug) continue;
    const url = `/blog/${post.slug}`;
    const title = post.meta_title || `${post.title} | Gen Z Storee Blog`;
    const description = (post.meta_description || post.excerpt || post.title).slice(0, 155);
    const image = post.cover_image || `${BASE_URL}/og-image.png`;
    const text = stripMd(post.content || post.excerpt || "").slice(0, 800);
    const jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": `${BASE_URL}${url}#article`,
        headline: post.title,
        description: post.meta_description || post.excerpt,
        image,
        datePublished: post.created_at,
        dateModified: post.updated_at,
        inLanguage: "en",
        author: { "@type": "Organization", name: "Gen Z Storee" },
        publisher: {
          "@type": "Organization",
          name: "Gen Z Storee",
          logo: { "@type": "ImageObject", url: `${BASE_URL}/logo.png` },
        },
        mainEntityOfPage: `${BASE_URL}${url}`,
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: `${BASE_URL}${url}` },
        ],
      },
    ];
    const body = staticBlock(
      h1(post.title) + para(post.excerpt || "") + para(text) + linkList([["Blog", "/blog"]]) + homeLink,
    );
    writeRoute(
      `blog/${post.slug}`,
      buildPage(template, {
        title,
        description,
        canonical: url,
        ogType: "article",
        ogImage: image,
        jsonLd,
        bodyHtml: body,
      }),
    );
    counts.blog++;
  }

  // --- static pages ---
  const faqs = parseFaqs();
  const staticPages = [
    { path: "faq", route: "/faq", file: "src/pages/FAQ.tsx", fallbackTitle: "FAQ — Frequently Asked Questions | Gen Z Storee Pakistan", fallbackDesc: "Cash on Delivery, delivery in 3–5 days across Pakistan, 7-day returns, order tracking and more." },
    { path: "blog", route: "/blog", file: "src/pages/Blog.tsx", fallbackTitle: "Blog — Fashion Trends, Shopping Guides & Tips | Gen Z Storee", fallbackDesc: "Style guides, gift ideas and product spotlights from Gen Z Storee Pakistan." },
    { path: "about/our-story", route: "/about/our-story", file: "src/pages/about/OurStory.tsx", fallbackTitle: "Our Story | Gen Z Storee", fallbackDesc: "Who we are and what we sell at Gen Z Storee Pakistan." },
    { path: "about/customer-care", route: "/about/customer-care", file: "src/pages/about/CustomerCare.tsx", fallbackTitle: "Customer Care | Gen Z Storee", fallbackDesc: "Support and contact options — WhatsApp 0326 3820112, email Supportgenz@gmail.com." },
    { path: "about/delivery-info", route: "/about/delivery-info", file: "src/pages/about/DeliveryInfo.tsx", fallbackTitle: "Delivery Info | Gen Z Storee", fallbackDesc: "Delivery across Pakistan in 3–5 days. Cash on Delivery only." },
    { path: "about/return-policy", route: "/about/return-policy", file: "src/pages/about/ReturnPolicy.tsx", fallbackTitle: "Return Policy | Gen Z Storee", fallbackDesc: "7-day easy returns at Gen Z Storee Pakistan." },
    { path: "privacy-policy", route: "/privacy-policy", file: "src/pages/PrivacyPolicy.tsx", fallbackTitle: "Privacy Policy | Gen Z Storee", fallbackDesc: "How Gen Z Storee handles your information." },
    { path: "terms-of-service", route: "/terms-of-service", file: "src/pages/TermsOfService.tsx", fallbackTitle: "Terms of Service | Gen Z Storee", fallbackDesc: "Terms of service for shopping at Gen Z Storee Pakistan." },
    { path: "cookie-policy", route: "/cookie-policy", file: "src/pages/CookiePolicy.tsx", fallbackTitle: "Cookie Policy | Gen Z Storee", fallbackDesc: "How Gen Z Storee uses cookies and Google Analytics." },
  ];
  for (const page of staticPages) {
    const meta = parsePageMeta(page.file);
    const title = meta.title || page.fallbackTitle;
    const description = (meta.description || page.fallbackDesc).slice(0, 155);
    const jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${BASE_URL}${page.route}#webpage`,
        url: `${BASE_URL}${page.route}`,
        name: title,
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${BASE_URL}/#website` },
      },
    ];
    let bodyInner = h1(title.split(" | ")[0].split(" — ")[0]) + para(description);
    if (page.path === "faq" && faqs.length) {
      jsonLd.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${BASE_URL}/faq#faq`,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
      bodyInner += linkList(faqs.slice(0, 10).map((f) => [f.q, "/faq"]));
    }
    if (page.path === "blog") {
      bodyInner += linkList(posts.slice(0, 20).map((p) => [p.title, `/blog/${p.slug}`]));
    }
    const body = staticBlock(bodyInner + homeLink);
    writeRoute(
      page.path,
      buildPage(template, { title, description, canonical: page.route, jsonLd, bodyHtml: body }),
    );
    counts.static++;
  }

  // --- fallback: if the Supabase fetch failed, still emit minimal product
  // pages from the sitemap URL list so crawlers get route-correct meta.
  if (!products.length) {
    try {
      const sitemap = readFileSync(resolve("public/sitemap.xml"), "utf8");
      const urls = [...sitemap.matchAll(/<loc>https:\/\/www\.genzstoree\.site(\/product\/[a-z0-9-]+)<\/loc>/g)].map(
        (m) => m[1],
      );
      for (const url of urls) {
        const slug = url.split("/").pop();
        const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        writeRoute(
          `product/${slug}`,
          buildPage(template, {
            title: `${name} | Gen Z Storee`,
            description: `Buy ${name} at Gen Z Storee Pakistan. Cash on Delivery, delivery in 3–5 days.`,
            canonical: url,
            ogType: "product",
            jsonLd: [
              {
                "@context": "https://schema.org",
                "@type": "Product",
                "@id": `${BASE_URL}${url}#product`,
                name,
                brand: { "@type": "Brand", name: "Gen Z Storee" },
              },
            ],
            bodyHtml: staticBlock(h1(name) + para(`Buy ${name} at Gen Z Storee Pakistan. Cash on Delivery, delivery in 3–5 days, 7-day returns.`) + homeLink),
          }),
        );
        counts.fallback++;
      }
    } catch {
      // Sitemap also unreadable — nothing more to do.
    }
  }

  console.log(
    `[prerender] wrote ${counts.products} product pages, ${counts.categories} category pages, ${counts.blog} blog pages, ${counts.static} static pages` +
      (counts.fallback ? `, ${counts.fallback} fallback product pages` : "") +
      ` (build date ${today})`,
  );
}

main()
  .catch((e) => console.warn("[prerender] failed (non-fatal):", e && e.message ? e.message : e))
  .then(() => process.exit(0));
