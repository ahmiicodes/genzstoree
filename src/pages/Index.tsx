import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroSlider from "../components/content/HeroSlider";
import FeaturedProducts from "../components/content/FeaturedProducts";

import BestSellers from "../components/content/BestSellers";
import FlashSaleCTA from "../components/content/FlashSaleCTA";
import Newsletter from "../components/content/Newsletter";
import RevealOnScroll from "../components/RevealOnScroll";
import SEOHead from "../components/SEOHead";

const Index = () => {
  const homepageJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Gen Z Storee",
      "alternateName": ["GenZ Store", "Gen Z Storee"],
      "url": "https://www.genzstoree.site",
      "description": "Pakistan online store for trending fashion, electronics, beauty, jewellery, perfumes, and custom digital gifts. Prices in PKR, Cash on Delivery only, delivery across Pakistan.",
      "inLanguage": "en",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://www.genzstoree.site/category/shop?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      "name": "Gen Z Storee",
      "url": "https://www.genzstoree.site",
      "description": "Pakistan online store for trending products. Prices in PKR, Cash on Delivery only, delivery in 3–5 days across Pakistan.",
      "currenciesAccepted": "PKR",
      "paymentAccepted": "Cash on Delivery",
      "areaServed": "PK",
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "Supportgenz@gmail.com",
        "contactType": "customer service",
        "availableLanguage": ["English"]
      }
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Gen Z Storee — Pakistan Online Shopping: Trending Fashion, Electronics & Digital Gifts | Cash on Delivery"
        description="Shop trending products from Gen Z Storee, Pakistan's online store. Fashion, electronics, beauty, perfumes, jewellery and custom digital gift websites. Prices in PKR, Cash on Delivery only, delivery in 3–5 days across Pakistan."
        keywords="Gen Z Storee, GenZ Storee, Gen Z Store, Pakistan online shopping, online shopping Pakistan, COD Pakistan, cash on delivery Pakistan, trending products Pakistan, fashion online Pakistan, electronics Pakistan, perfumes Pakistan, jewellery Pakistan, digital gift websites, custom love website, surprise website"
        canonical="/"
        jsonLd={homepageJsonLd}
      />
      <Header />

      <main>
        <HeroSlider />

        <RevealOnScroll>
          <FeaturedProducts />
        </RevealOnScroll>

        <RevealOnScroll>
          <BestSellers />
        </RevealOnScroll>

        <RevealOnScroll direction="scale">
          <FlashSaleCTA />
        </RevealOnScroll>

        <RevealOnScroll>
          <Newsletter />
        </RevealOnScroll>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
