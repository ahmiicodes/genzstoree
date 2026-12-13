import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  /** Alt text for the OG/Twitter image — per-product image_alt when set. */
  ogImageAlt?: string;
  jsonLd?: object | object[];
  noindex?: boolean;
  /** Product price for Open Graph product tags (ProductDetail only). */
  productPrice?: string | number;
  productCurrency?: string;
}

const BASE_URL = "https://www.genzstoree.site";
const DEFAULT_OG_IMAGE = "https://www.genzstoree.site/og-image.png";

const SEOHead = ({
  title = "Gen Z Storee — Trending Fashion, Tech & Digital Gifts in Pakistan",
  description = "Shop trending tech gadgets, mobile accessories, fashion, bags and custom digital gift websites at Gen Z Storee. Cash on Delivery across Pakistan, delivery in 3–5 days.",
  keywords = "Gen Z Storee, GenZ Storee, Pakistan online shopping, Cash on Delivery Pakistan, trending products, fashion online, electronics, smartwatch, headphones, earbuds, digital gift websites, custom love website, surprise website",
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  ogImageAlt,
  jsonLd,
  noindex = false,
  productPrice,
  productCurrency = "PKR",
}: SEOHeadProps) => {
  const fullCanonical = canonical ? `${BASE_URL}${canonical}` : undefined;
  const imageAlt = ogImageAlt || "Gen Z Storee — Pakistan Online Store, Cash on Delivery";

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {fullCanonical && <link rel="canonical" href={fullCanonical} />}

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={imageAlt} />
      {fullCanonical && <meta property="og:url" content={fullCanonical} />}
      <meta property="og:site_name" content="Gen Z Storee" />
      <meta property="og:locale" content="en_PK" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={imageAlt} />

      {/* Open Graph product price (product pages only) */}
      {productPrice !== undefined && (
        <>
          <meta property="product:price:amount" content={String(productPrice)} />
          <meta property="product:price:currency" content={productCurrency} />
        </>
      )}

      {/* JSON-LD */}
      {jsonLd && (
        Array.isArray(jsonLd) ? (
          jsonLd.map((ld, i) => (
            <script key={i} type="application/ld+json">{JSON.stringify(ld)}</script>
          ))
        ) : (
          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        )
      )}
    </Helmet>
  );
};

export default SEOHead;
