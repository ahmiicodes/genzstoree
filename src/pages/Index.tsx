import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroSlider from "../components/content/HeroSlider";

import TrustBadges from "../components/content/TrustBadges";
import FeaturedProducts from "../components/content/FeaturedProducts";

import BestSellers from "../components/content/BestSellers";
import Testimonials from "../components/content/Testimonials";
import FlashSaleCTA from "../components/content/FlashSaleCTA";
import Newsletter from "../components/content/Newsletter";
import RevealOnScroll from "../components/RevealOnScroll";
import SEOHead from "../components/SEOHead";

const Index = () => {
  const homepageJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Gen Z Store",
      "alternateName": ["GenZ Store", "Gen Z Storee"],
      "url": "https://www.genzstoree.site",
      "description": "Global online marketplace for trending fashion, electronics, beauty, jewellery, perfumes, and custom digital gifts. Secure card checkout, worldwide shipping.",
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
      "name": "Gen Z Store",
      "url": "https://www.genzstoree.site",
      "description": "Global online marketplace for trending products with secure card checkout and worldwide shipping.",
      "currenciesAccepted": "USD",
      "paymentAccepted": "Credit Card, Debit Card, Apple Pay, Google Pay",
      "areaServed": "Worldwide",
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
        title="Gen Z Store — Global Marketplace for Trending Fashion, Electronics & Digital Gifts"
        description="Shop trending products from Gen Z Store. Fashion, electronics, beauty, perfumes, jewellery and custom digital gift websites. Secure card checkout, worldwide shipping."
        keywords="Gen Z Store, GenZ Store, global online store, trending products, fashion online, electronics online, perfumes, jewellery, digital gift websites, custom love website, surprise website"
        canonical="/"
        jsonLd={homepageJsonLd}
      />
      <Header />

      <main>
        <HeroSlider />


        <RevealOnScroll>
          <TrustBadges />
        </RevealOnScroll>

        <RevealOnScroll>
          <FeaturedProducts />
        </RevealOnScroll>

        <RevealOnScroll>
          <BestSellers />
        </RevealOnScroll>

        <RevealOnScroll>
          <Testimonials />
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
