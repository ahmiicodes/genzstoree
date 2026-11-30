import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BASE_URL = "https://www.genzstoree.site";
const LOGO_URL = `${BASE_URL}/logo.png`;

const STATIC_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/category/shop", priority: "0.9", changefreq: "daily" },
  { path: "/category/trending-now", priority: "0.9", changefreq: "daily" },
  { path: "/category/fashion-apparel", priority: "0.8", changefreq: "weekly" },
  { path: "/category/pet-food-supplies", priority: "0.8", changefreq: "weekly" },
  { path: "/category/beauty-skincare", priority: "0.8", changefreq: "weekly" },
  { path: "/category/home-kitchen", priority: "0.8", changefreq: "weekly" },
  { path: "/category/electronics", priority: "0.8", changefreq: "weekly" },
  { path: "/category/tech-gadgets", priority: "0.8", changefreq: "weekly" },
  { path: "/category/fitness-outdoors", priority: "0.8", changefreq: "weekly" },
  { path: "/category/health-wellness", priority: "0.8", changefreq: "weekly" },
  { path: "/category/toys-games", priority: "0.8", changefreq: "weekly" },
  { path: "/category/bags-accessories", priority: "0.8", changefreq: "weekly" },
  { path: "/category/jewellery-watches", priority: "0.8", changefreq: "weekly" },
  { path: "/category/digital-gifts", priority: "0.8", changefreq: "weekly" },
  { path: "/blog", priority: "0.8", changefreq: "daily" },
  { path: "/about/our-story", priority: "0.5", changefreq: "monthly" },
  { path: "/about/customer-care", priority: "0.5", changefreq: "monthly" },
  { path: "/about/delivery-info", priority: "0.5", changefreq: "monthly" },
  { path: "/about/return-policy", priority: "0.5", changefreq: "monthly" },
  { path: "/faq", priority: "0.5", changefreq: "monthly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms-of-service", priority: "0.3", changefreq: "yearly" },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch all products
    // Slug URLs (/product/<slug>); UUID only as a fallback for rows whose
    // slug is still missing (pre-migration). Keep UUID routes working.
    const { data: products } = await supabase
      .from("products")
      .select("id, slug, name, image, category, updated_at")
      .eq("is_hidden", false)
      .order("updated_at", { ascending: false });

    // Fetch all blog posts
    const { data: blogPosts } = await supabase
      .from("blog_posts")
      .select("slug, title, cover_image, updated_at")
      .eq("published", true)
      .order("updated_at", { ascending: false });

    const today = new Date().toISOString().split("T")[0];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="https://www.genzstoree.site/sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`;

    // Homepage with logo
    xml += `
  <url>
    <loc>${BASE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${LOGO_URL}</image:loc>
      <image:title>Gen Z Store Logo</image:title>
      <image:caption>Gen Z Store - Pakistan Online Store | Fashion, Electronics, Beauty &amp; More — Cash on Delivery across Pakistan</image:caption>
    </image:image>
  </url>`;

    // Other static routes (skip homepage, already added)
    for (const route of STATIC_ROUTES) {
      if (route.path === "/") continue;
      xml += `
  <url>
    <loc>${BASE_URL}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
    }

    // Product pages with images
    if (products) {
      for (const product of products) {
        const lastmod = product.updated_at
          ? new Date(product.updated_at).toISOString().split("T")[0]
          : today;
        const name = escapeXml(product.name || "Product");
        const category = escapeXml(product.category || "");

        const productPath = (product as { slug?: string | null }).slug || product.id;
        xml += `
  <url>
    <loc>${BASE_URL}/product/${productPath}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>`;

        if (product.image) {
          xml += `
    <image:image>
      <image:loc>${escapeXml(product.image)}</image:loc>
      <image:title>${name}</image:title>
      <image:caption>${name} - ${category} | Gen Z Store</image:caption>
    </image:image>`;
        }

        xml += `
  </url>`;
      }
    }

    // Blog posts with cover images
    if (blogPosts) {
      for (const post of blogPosts) {
        const lastmod = post.updated_at
          ? new Date(post.updated_at).toISOString().split("T")[0]
          : today;
        const title = escapeXml(post.title || "Blog Post");

        xml += `
  <url>
    <loc>${BASE_URL}/blog/${post.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>`;

        if (post.cover_image) {
          xml += `
    <image:image>
      <image:loc>${escapeXml(post.cover_image)}</image:loc>
      <image:title>${title}</image:title>
      <image:caption>${title} - Gen Z Store Blog</image:caption>
    </image:image>`;
        }

        xml += `
  </url>`;
      }
    }

    xml += `
</urlset>`;

    return new Response(xml, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Sitemap error:", error);
    return new Response("Error generating sitemap", { status: 500, headers: corsHeaders });
  }
});
