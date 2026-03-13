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

const BASE_URL = "https://www.genzstoree.site";
const DEFAULT_OG_IMAGE = "https://www.genzstoree.site/og-image.png";

const SEOHead = ({
  title = "Gen Z Store — #1 Online Shopping Store in Pakistan | Fashion, Electronics, Beauty & More",
  description = "Gen Z Store is Pakistan's top online shopping store. Buy trending eid collection 2026, fashion, electronics, beauty, perfumes, jewellery, digital gift websites & more at best prices. Cash on Delivery (COD) across Lahore, Karachi, Islamabad & all cities.",
  keywords = "Gen Z Store, GenZ Store, Gen Z, online shopping Pakistan, online store Pakistan, buy online Pakistan, cash on delivery Pakistan, COD Pakistan, eid collection 2026, women fashion Pakistan, perfumes Pakistan, jewellery online Pakistan, electronics Pakistan, beauty products Pakistan, digital gift websites",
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
      <meta property="og:image:alt" content="Gen Z Store — Pakistan's Online Shopping Store" />
      {fullCanonical && <meta property="og:url" content={fullCanonical} />}
      <meta property="og:site_name" content="Gen Z Store" />
      <meta property="og:locale" content="en_PK" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content="Gen Z Store — Pakistan's Online Shopping Store" />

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
