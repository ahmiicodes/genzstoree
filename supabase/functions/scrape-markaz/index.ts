const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url || !url.includes('markaz.app/shop/product/')) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid Markaz product URL' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Scraping Markaz URL:', url);

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ success: false, error: `Failed to fetch page: ${response.status}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const html = await response.text();

    // Extract product name from breadcrumb (last breadcrumb link text)
    let name = '';
    const breadcrumbLinks = [...html.matchAll(/<a[^>]*href="[^"]*"[^>]*>([^<]+)<\/a>/g)];
    if (breadcrumbLinks.length > 0) {
      name = breadcrumbLinks[breadcrumbLinks.length - 1][1].trim();
    }

    // Fallback: try og:title or page title
    if (!name) {
      const ogTitle = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["']/i) ||
                       html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:title["']/i);
      if (ogTitle) name = ogTitle[1];
    }
    if (!name) {
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) name = titleMatch[1];
    }
    name = name.replace(/\s*[-|]\s*Markaz.*$/i, '').trim();

    // Extract ALL product images from content.public.markaz.app
    const images: string[] = [];
    const imgRegex = /https?:\/\/content\.public\.markaz\.app\/[^"'\s)]+\.(webp|jpg|jpeg|png|gif)/gi;
    const imgMatches = html.match(imgRegex) || [];
    for (const img of imgMatches) {
      const cleanUrl = img.replace(/&amp;/g, '&');
      if (!images.includes(cleanUrl)) {
        images.push(cleanUrl);
      }
    }

    // Also check for image URLs in src attributes specifically
    const srcRegex = /src=["'](https?:\/\/content\.public\.markaz\.app\/[^"']+)["']/gi;
    let srcMatch;
    while ((srcMatch = srcRegex.exec(html)) !== null) {
      const cleanUrl = srcMatch[1].replace(/&amp;/g, '&');
      if (!images.includes(cleanUrl)) {
        images.push(cleanUrl);
      }
    }

    // Extract price
    let price = '';
    // Look for price patterns like Rs. 1,234 or PKR 1234
    const pricePatterns = [
      /Rs\.?\s*[\d,]+/i,
      /PKR\.?\s*[\d,]+/i,
      /"price"[:\s]*"?([\d,]+)"?/i,
      /₨\s*[\d,]+/,
    ];
    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        price = match[0].startsWith('Rs') || match[0].startsWith('PKR') || match[0].startsWith('₨')
          ? match[0]
          : `Rs. ${match[1]}`;
        break;
      }
    }

    // Extract category from breadcrumbs
    let category = '';
    // Look for category in breadcrumb links (second link is usually category)
    const categoryRegex = /href="[^"]*\/home-page\/([^/"]+)"/g;
    const catMatch = categoryRegex.exec(html);
    if (catMatch) {
      category = decodeURIComponent(catMatch[1]).replace(/%20/g, ' ');
    }

    // Extract description from meta or page content
    let description = '';
    const descMeta = html.match(/<meta[^>]*(?:name|property)=["'](?:description|og:description)["'][^>]*content=["']([^"']*)["']/i) ||
                     html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["'](?:description|og:description)["']/i);
    if (descMeta) {
      description = descMeta[1].replace(/\s*[-|]\s*Markaz.*$/i, '').trim();
    }

    // Try to extract description from product detail section
    if (!description) {
      const descSection = html.match(/(?:description|details)[^>]*>([^<]{20,500})/i);
      if (descSection) {
        description = descSection[1].trim();
      }
    }

    const product = {
      name,
      description,
      price,
      image: images[0] || '',
      images,
      category,
      markaz_url: url,
    };

    console.log('Scraped product:', product.name, '| Images:', images.length, '| Price:', price);

    return new Response(
      JSON.stringify({ success: true, product }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Scrape error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Scrape failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
