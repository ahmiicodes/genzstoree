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
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ success: false, error: `Failed to fetch page: ${response.status}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const html = await response.text();

    // Extract product data from meta tags and structured data
    const getMetaContent = (property: string): string => {
      const regex = new RegExp(`<meta[^>]*(?:property|name)=["']${property}["'][^>]*content=["']([^"']*)["']`, 'i');
      const altRegex = new RegExp(`<meta[^>]*content=["']([^"']*)["'][^>]*(?:property|name)=["']${property}["']`, 'i');
      const match = html.match(regex) || html.match(altRegex);
      return match ? match[1] : '';
    };

    const name = getMetaContent('og:title') || getMetaContent('twitter:title') || '';
    const description = getMetaContent('og:description') || getMetaContent('description') || '';
    const image = getMetaContent('og:image') || '';

    // Try to extract price from page content
    let price = '';
    const priceMatch = html.match(/Rs\.\s*[\d,]+/i) || html.match(/"price"[:\s]*"?([\d,]+)"?/i);
    if (priceMatch) {
      price = priceMatch[0].startsWith('Rs') ? priceMatch[0] : `Rs. ${priceMatch[1]}`;
    }

    // Try to extract multiple images
    const images: string[] = [];
    if (image) images.push(image);
    
    // Look for product images in the HTML
    const imgRegex = /content\.public\.markaz\.app[^"'\s)]+/g;
    const imgMatches = html.match(imgRegex) || [];
    for (const img of imgMatches) {
      const fullUrl = img.startsWith('http') ? img : `https://${img}`;
      if (!images.includes(fullUrl) && images.length < 6) {
        images.push(fullUrl);
      }
    }

    // Try to extract category
    let category = '';
    const breadcrumbMatch = html.match(/Marketplace\s*\/?\s*<\/a>\s*[^<]*<a[^>]*>([^<]+)/i);
    if (breadcrumbMatch) {
      category = breadcrumbMatch[1].trim();
    }

    const product = {
      name: name.replace(/\s*[-|]\s*Markaz.*$/i, '').trim(),
      description: description.replace(/\s*[-|]\s*Markaz.*$/i, '').trim(),
      price,
      image: images[0] || '',
      images,
      category,
      markaz_url: url,
    };

    console.log('Scraped product:', product.name);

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
