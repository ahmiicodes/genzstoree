import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroSlider from "../components/content/HeroSlider";
import FeaturedProducts from "../components/content/FeaturedProducts";
import ShopByCategory from "../components/content/ShopByCategory";
import WinterCollection from "../components/content/WinterCollection";
import WhyShopWithUs from "../components/content/WhyShopWithUs";
import Testimonials from "../components/content/Testimonials";
import FollowUs from "../components/content/FollowUs";

import BestSellers from "../components/content/BestSellers";
import FlashSaleCTA from "../components/content/FlashSaleCTA";
import RevealOnScroll from "../components/RevealOnScroll";
import SEOHead from "../components/SEOHead";

const Index = () => {
  // NOTE: WebSite, Organization and OnlineStore JSON-LD live in index.html
  // (static HTML, readable by crawlers that do not run JavaScript). They are
  // NOT repeated here — duplicate entities confuse attribution. This page
  // adds only its own WebPage block.
  const homepageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": "https://www.genzstoree.site/#webpage",
    "url": "https://www.genzstoree.site/",
    "name": "Gen Z Storee — Online Shopping in Pakistan | COD",
    "description": "Shop trending fashion, electronics, grooming essentials and digital gifts at Gen Z Storee, Pakistan. Prices in PKR, Cash on Delivery, delivery in 3–5 days.",
    "inLanguage": "en",
    "isPartOf": { "@id": "https://www.genzstoree.site/#website" },
    "about": {
      "@type": "OnlineStore",
      "name": "Gen Z Storee",
      "currenciesAccepted": "PKR",
      "paymentAccepted": "Cash on Delivery",
      "areaServed": "PK"
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Gen Z Storee — Online Shopping in Pakistan | COD"
        description="Shop trending fashion, electronics, grooming essentials and digital gifts at Gen Z Storee, Pakistan. Prices in PKR, Cash on Delivery, delivery in 3–5 days."
        keywords="Gen Z Storee, Pakistan online shopping, online shopping Pakistan, COD Pakistan, cash on delivery Pakistan, trending products Pakistan, fashion online Pakistan, electronics Pakistan, digital gift websites"
        canonical="/"
        jsonLd={homepageJsonLd}
      />
      <Header />

      <main>
        <HeroSlider />

        <RevealOnScroll>
          <ShopByCategory />
        </RevealOnScroll>

        <RevealOnScroll>
          <FeaturedProducts />
        </RevealOnScroll>

        <RevealOnScroll>
          <WinterCollection />
        </RevealOnScroll>

        <RevealOnScroll>
          <WhyShopWithUs />
        </RevealOnScroll>

        <RevealOnScroll>
          <Testimonials />
        </RevealOnScroll>

        <RevealOnScroll>
          <BestSellers />
        </RevealOnScroll>

        <RevealOnScroll direction="scale">
          <FlashSaleCTA />
        </RevealOnScroll>

        <RevealOnScroll>
          <FollowUs />
        </RevealOnScroll>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
