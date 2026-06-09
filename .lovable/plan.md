
# AI-Powered News Website — Build Plan & Antigravity Prompt

## 1. Can this be built? (Short answer)

Yes — fully buildable. The architecture is:
- **Frontend**: News portal (React/Next.js) — categories, article pages, search, trending.
- **Backend**: Database + scheduled jobs.
- **AI Pipeline**: Cron-driven worker that (1) pulls fresh stories from news APIs/RSS, (2) rewrites them with an LLM, (3) generates a hero image, (4) builds SEO metadata, (5) publishes + updates sitemap, (6) pings Google for indexing.

Antigravity (Google's agentic IDE) can absolutely scaffold the whole thing — UI, edge functions, DB schema, AI pipeline, SEO. It is a code-generation environment, so you'll still need hosting + API keys (below).

## 2. What you need (services & cost shape)

| Need | Recommended | Why |
|---|---|---|
| Hosting + DB + Cron + Storage | Supabase + Vercel (or Lovable Cloud) | One stack, edge functions, cron, storage for images |
| News sources | NewsAPI.org, GNews, NewsData.io, Mediastack, Bing News Search, plus RSS (Reuters, AP, BBC, NYT, Guardian, CNN, etc.) | Volume + Western priority |
| Trend signals | Google Trends (unofficial API), Twitter/X API, Reddit API | Detect "engaging" stories |
| LLM (article rewrite) | Gemini 2.5 / GPT-5 via Lovable AI Gateway | No per-user key, billed by usage |
| Image generation | Gemini 3 Image (Nano Banana) or GPT-Image | Hero + inline images |
| Stock images fallback | Unsplash API, Pexels, Wikimedia Commons | When AI image is wrong for news |
| Auth (optional) | Supabase Auth | Comments, newsletter, saved articles |
| Email | Resend / Lovable Email | Newsletter, breaking-news alerts |
| Analytics | Google Analytics 4 + Search Console | SEO tracking |
| CDN/Domain | Cloudflare + a .com domain | Speed + indexing |

**Legal note (important):** You cannot republish copyrighted news verbatim. The AI must **rewrite/summarize with original wording**, **always cite the original source with an outbound link**, and avoid scraping paywalled content. Use APIs/RSS that grant redistribution rights.

## 3. Site Structure (like a real news channel)

```text
Home
├── Top Stories (hero + 4-up grid)
├── Breaking News ticker (live)
├── Trending Now (sidebar)
├── Latest by Category strip
└── Newsletter CTA

Categories (top nav)
├── World
├── US / UK / EU / Canada / Australia (Western priority)
├── Politics
├── Business & Markets
├── Tech & AI
├── Science
├── Health
├── Sports
├── Entertainment
├── Lifestyle
├── Opinion
└── Video

Article page
├── H1 headline + dek
├── Author byline ("Newsroom AI" + human editor name)
├── Published / Updated timestamps
├── Hero image + caption + credit
├── Body (rewritten article, 400-900 words)
├── Key takeaways box
├── Source citations (outbound links)
├── Related articles
├── Share buttons + comments
└── Newsletter inline CTA

Utility pages
├── Search
├── Tag pages
├── Author/AI disclosure page
├── About / Contact / Advertise
├── Editorial standards & AI policy (REQUIRED for trust/SEO)
├── Privacy / Terms / Cookie / DMCA / Corrections
└── 404
```

## 4. Database schema (core tables)

```text
articles          id, slug, title, dek, body_md, hero_image, category_id,
                  tags[], status (draft/published), published_at, updated_at,
                  source_urls[], ai_generated (bool), editor_id, seo_title,
                  seo_description, schema_jsonld, reading_time, view_count
categories        id, slug, name, description
sources           id, name, url, rss_url, country, weight, last_pulled_at
ingestion_jobs    id, source_id, raw_payload, status, created_at
trend_signals     id, topic, score, region, captured_at
newsletter_subs   id, email, categories[], confirmed_at
comments          id, article_id, user_id, body, status
```

## 5. The Live AI Pipeline (the "fun part")

```text
[every 5-10 min cron] 
   │
   ▼
1. INGEST
   - Pull RSS + NewsAPI + GNews for last N minutes
   - Pull Google Trends rising + Reddit r/news hot + X trending (Western regions)
   - Dedupe by URL hash + title similarity (embedding cosine > 0.85)

2. SCORE (engagement filter)
   - Signals: source authority, velocity (mentions/min), social shares,
     trend rank, category quotas, recency
   - Keep top N stories per run; drop stale/low-score

3. CLUSTER
   - Embed titles; group articles about same event
   - Pick 2-4 sources per cluster → richer rewrite

4. WRITE (LLM)
   - System prompt: news editor persona, AP style, neutral tone,
     400-900 words, inverted pyramid, no plagiarism
   - Input: cluster sources + key facts extracted
   - Output JSON: { headline, dek, body_md, key_takeaways[],
     seo_title (≤60), seo_description (≤155), tags[],
     primary_keyword, secondary_keywords[], category }

5. FACT/SAFETY CHECK
   - Second LLM pass: flag uncited claims, hallucinated quotes,
     defamatory phrasing → reject or send to human review queue

6. IMAGE
   - Try Unsplash/Pexels with primary_keyword (real photo preferred)
   - Else generate with Gemini Image; add "Illustration" label
   - Store in Supabase Storage; create OG image variant 1200×630

7. PUBLISH
   - Insert row, slug = kebab(headline) + short id
   - Render route /article/[slug]
   - Inject NewsArticle JSON-LD schema
   - Push to Algolia/PG full-text for search

8. DISTRIBUTE / SEO
   - Append URL to /sitemap.xml and /news-sitemap.xml (Google News spec)
   - IndexNow ping (Bing) + Google Indexing API ping
   - Update RSS feed /feed.xml
   - Post to X, Facebook, Telegram channels (optional)
   - Send "Breaking" email if score > threshold
```

### Scheduling (Supabase / Postgres)

```text
pg_cron: every 5 min → invoke edge function `ingest-and-publish`
pg_cron: every  1 h  → `regenerate-sitemap`
pg_cron: every 24 h  → `prune-old-drafts`, `recompute-trending`
```

## 6. SEO checklist (built in)

- Per-article `<title>` ≤60, meta description ≤155, canonical URL
- `NewsArticle` JSON-LD schema (headline, datePublished, dateModified, author, image, publisher, articleSection, keywords)
- Open Graph + Twitter card with 1200×630 image
- Two sitemaps: `sitemap.xml` (everything) + `news-sitemap.xml` (last 48h, Google News format)
- RSS + Atom feeds per category
- Clean URLs: `/category/article-slug`
- Breadcrumb schema + breadcrumbs UI
- Internal linking: AI inserts 2-3 contextual links to related articles
- Image alt text generated by LLM
- robots.txt allowing search bots; AI bots opt-in/out toggle
- Core Web Vitals: lazy-load images, AVIF/WebP, edge caching
- hreflang `en-US`, `en-GB`, `en-CA`, `en-AU` if you do regional variants
- Submit to Google Search Console + Bing Webmaster + Google News Publisher Center

## 7. Human-in-the-loop (recommended)

A `/admin` dashboard with:
- Pending queue (AI drafts awaiting approval) — optional auto-publish toggle per category
- Edit-in-place WYSIWYG
- "Re-run AI" button per article
- Trending dashboard (what's hot vs. what we published)
- Source health (which RSS broke)
- SEO score per article
- Manual "Breaking news" override

## 8. Antigravity Build Prompt (copy-paste)

Paste this into Antigravity to scaffold v1:

```text
Build a production-ready AI news website called "<YOUR NAME>" targeting
Western audiences (US, UK, Canada, Australia, EU). Stack: Next.js 14 App
Router + TypeScript + Tailwind + shadcn/ui on the frontend; Supabase
(Postgres + Auth + Storage + Edge Functions + pg_cron) on the backend;
Gemini 2.5 Pro for text and Gemini 3 Image for hero images via a single
LOVABLE_API_KEY-style gateway.

DESIGN: Modern editorial newsroom — serif display headlines (e.g. Fraunces
or Playfair), clean sans body (Inter), red accent for "Breaking", generous
whitespace, dense Reuters/BBC-style homepage with a hero lead story, a
4-up grid, a "Trending" sidebar, and category strips below. Dark + light
mode. Sticky top nav with category mega-menu, search, weather, and a live
breaking-news ticker.

PAGES: Home, Category (/category/[slug]), Article (/article/[slug]),
Tag, Search, Author, About, Editorial Standards & AI Disclosure,
Privacy, Terms, DMCA, Corrections, Contact, Advertise, 404.

DATABASE: Create tables articles, categories, sources, ingestion_jobs,
trend_signals, newsletter_subs, comments with the columns described in
the plan. Enable RLS; public read on published articles; admin-only
writes; user-scoped writes on comments and newsletter_subs.

AI PIPELINE (edge function `ingest-and-publish`, cron every 10 min):
1. Fetch from RSS list (Reuters, AP, BBC, Guardian, NYT, Washington Post,
   CNN, Bloomberg, Axios, The Verge, TechCrunch, ESPN — configurable in
   `sources` table) plus NewsAPI/GNews (keys in env).
2. Pull Google Trends rising + Reddit r/news/top.
3. Dedupe by URL hash and title embedding similarity > 0.85.
4. Score by source authority × recency × trend rank × social velocity;
   keep top 10 per run; respect category quotas.
5. Cluster related items; pass top 2-4 sources per cluster to Gemini 2.5
   with a strict news-editor system prompt (AP style, neutral, inverted
   pyramid, 400-900 words, no fabricated quotes, must cite sources).
   Return strict JSON: headline, dek, body_md, key_takeaways,
   seo_title (≤60), seo_description (≤155), tags, primary_keyword,
   secondary_keywords, category, suggested_internal_links.
6. Run a second LLM safety pass to flag uncited claims, hallucinated
   quotes, defamation risk; failures go to a `review_queue` table
   instead of publishing.
7. Hero image: try Unsplash with primary_keyword first; fall back to
   Gemini Image with "photorealistic editorial illustration, no text,
   16:9". Generate a 1200×630 OG variant. Add alt text.
8. Insert article, slug = kebab(headline)+short-id, status=published
   (or pending if auto-publish disabled for that category).
9. Inject NewsArticle JSON-LD; update sitemap.xml + news-sitemap.xml
   (Google News spec, last 48h); ping Google Indexing API and IndexNow;
   refresh /feed.xml.

ADMIN at /admin (Supabase Auth, role=editor): pending queue, WYSIWYG
editor, re-run AI, source health, trending vs published, SEO score,
breaking-news override, per-category auto-publish toggle.

SEO: per-page title/description/canonical, NewsArticle + BreadcrumbList
+ Organization JSON-LD, OG/Twitter cards, sitemap.xml + news-sitemap.xml
+ feed.xml, robots.txt, hreflang for en-US/GB/CA/AU, internal linking,
lazy AVIF/WebP images, edge-cached ISR with on-demand revalidation when
an article publishes.

FEATURES: full-text search, category + tag pages, related articles
(embedding similarity), reading time, view counter, share buttons,
comments (Supabase Auth, moderation queue), newsletter signup with
double opt-in via Resend, breaking-news email blast, dark mode,
PWA install, accessibility (WCAG AA).

COMPLIANCE: visible AI disclosure on every AI article, Editorial
Standards page, Corrections page, DMCA contact, cookie banner, GDPR
data-export/delete endpoints.

Deliver: working app, migrations, edge functions, cron schedule SQL,
seed list of 30 Western RSS sources, and a README with the env vars
needed (NEWSAPI_KEY, GNEWS_KEY, UNSPLASH_KEY, RESEND_KEY, LOVABLE_API_KEY).
```

## 9. Realistic build timeline

| Phase | Time | Output |
|---|---|---|
| 1. Scaffold + UI + DB | 1-2 days | Browsable site with seed articles |
| 2. Manual editor + auth | 1 day | You can publish by hand |
| 3. Ingestion + scoring | 2-3 days | Stories flow into a draft queue |
| 4. LLM rewrite + safety pass | 2-3 days | Auto-drafts with citations |
| 5. Image + SEO + sitemap + indexing | 2 days | Real publish loop |
| 6. Admin dashboard + monitoring | 2 days | Operable in production |
| 7. Hardening, legal pages, analytics | 1-2 days | Launch-ready |

## 10. Recurring costs (ballpark, low-traffic launch)

- Hosting + DB: $0-25/mo (free tiers) → $50-150/mo as you grow
- News APIs: $0-50/mo (free tiers cover ~1k req/day; paid for volume)
- LLM (Gemini Flash for rewrites): ~$0.001-0.01 per article → ~$10-50/mo for 100-500 articles/day
- Image gen: ~$0.02-0.04 per hero → batch with stock fallbacks
- Domain + Cloudflare: ~$15/yr + free
- Email (Resend): free up to 3k/mo

## 11. What I recommend you decide before building

1. **Brand & domain name** (drives logo, OG defaults, sitemap base URL).
2. **Auto-publish vs. human-review-first** for v1.
3. **Categories on launch** (start with 6-8, not all 12).
4. **Regional focus order** (US first? UK+US together?).
5. **Are comments + accounts in v1, or v2?**

Tell me your answers and I'll tighten the Antigravity prompt + the build phases around them.
