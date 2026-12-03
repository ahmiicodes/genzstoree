import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://www.genzstoree.site",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BASE_URL = "https://www.genzstoree.site";
const LOGO_URL = `${BASE_URL}/logo.png`;

const STATIC_ROUTES = [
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
  { path: "/about/our-story" },
  { path: "/about/customer-care" },
  { path: "/about/delivery-info" },
  { path: "/about/return-policy" },
  { path: "/faq" },
  { path: "/privacy-policy" },
  { path: "/terms-of-service" },
  { path: "/cookie-policy" },
];
// NOTE: no crawl-frequency or priority hints (Google ignores both) and no
// lastmod on static routes (no real per-page change date; stamping the
// build date makes lastmod meaningless).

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
    <image:image>
      <image:loc>${LOGO_URL}</image:loc>
    </image:image>
  </url>`;

    // Other static routes (skip homepage, already added)
    for (const route of STATIC_ROUTES) {
      if (route.path === "/") continue;
      xml += `
  <url>
    <loc>${BASE_URL}${route.path}</loc>
  </url>`;
    }

    // Product pages with images
    if (products) {
      for (const product of products) {
        const lastmod = product.updated_at
          ? new Date(product.updated_at).toISOString().split("T")[0]
          : today;
        const productPath = (product as { slug?: string | null }).slug || product.id;
        xml += `
  <url>
    <loc>${BASE_URL}/product/${productPath}</loc>
    <lastmod>${lastmod}</lastmod>`;

        if (product.image) {
          xml += `
    <image:image>
      <image:loc>${escapeXml(product.image)}</image:loc>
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
        xml += `
  <url>
    <loc>${BASE_URL}/blog/${post.slug}</loc>
    <lastmod>${lastmod}</lastmod>`;

        if (post.cover_image) {
          xml += `
    <image:image>
      <image:loc>${escapeXml(post.cover_image)}</image:loc>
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
