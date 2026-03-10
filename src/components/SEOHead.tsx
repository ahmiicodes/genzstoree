import { Helmet } from "react-helmet-async";

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  jsonLd?: object | object[];
  noindex?: boolean;
}

const BASE_URL = "https://genzstoree.lovable.app";
const DEFAULT_OG_IMAGE = "https://storage.googleapis.com/gpt-engineer-file-uploads/dwulK0pAesPVMn1r9er1N9a40Fo2/social-images/social-1772818223984-screencapture-preview-genzstoree-lovable-app-2026-03-06-22_27_58.webp";

const SEOHead = ({
  title = "Gen Z Store — Online Shopping in Pakistan | Fashion, Electronics, Beauty & More",
  description = "Shop online at Gen Z Store Pakistan. Buy trendy fashion, electronics, beauty, perfumes, jewellery & home products at the best prices. Cash on Delivery (COD) across all cities.",
  keywords = "online shopping Pakistan, buy online Pakistan, Gen Z Store, cash on delivery Pakistan, COD Pakistan, women fashion Pakistan, men clothing online, perfumes Pakistan, jewellery online, beauty products Pakistan, electronics Pakistan, cheap online shopping, best prices Pakistan, Lahore shopping, Karachi shopping, Islamabad online store, eid collection Pakistan, unstitched suits Pakistan, stitched dresses Pakistan, mobile accessories Pakistan, home decor Pakistan, skincare Pakistan, watches online Pakistan, bags online Pakistan, kids clothing Pakistan",
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = "website",
  jsonLd,
  noindex = false,
}: SEOHeadProps) => {
  const fullCanonical = canonical ? `${BASE_URL}${canonical}` : undefined;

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
      {fullCanonical && <meta property="og:url" content={fullCanonical} />}
      <meta property="og:site_name" content="Gen Z Store" />
      <meta property="og:locale" content="en_PK" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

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
