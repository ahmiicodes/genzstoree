import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroSlider from "../components/content/HeroSlider";
import EidSaleBanner from "../components/content/EidSaleBanner";
import TrustBadges from "../components/content/TrustBadges";
import FeaturedProducts from "../components/content/FeaturedProducts";

import BestSellers from "../components/content/BestSellers";
import Testimonials from "../components/content/Testimonials";
import FlashSaleCTA from "../components/content/FlashSaleCTA";
import Newsletter from "../components/content/Newsletter";
import WhatsAppButton from "../components/WhatsAppButton";
import RevealOnScroll from "../components/RevealOnScroll";
import SEOHead from "../components/SEOHead";

const Index = () => {
  const homepageJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "Gen Z Store",
      "alternateName": ["GenZ Store", "Gen Z Storee", "GenZ Storee", "Gen Z Store Pakistan"],
      "url": "https://www.genzstoree.site",
      "description": "Pakistan's trending online store for fashion, electronics, beauty, perfumes, jewellery, eid collection, digital gift websites and more. Cash on Delivery available nationwide.",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://www.genzstoree.site/category/shop?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Store",
      "name": "Gen Z Store",
      "alternateName": "GenZ Store Pakistan",
      "url": "https://www.genzstoree.site",
      "description": "Buy online in Pakistan — fashion, electronics, beauty, perfumes, jewellery, eid dresses, men's clothing, custom digital gift websites & more at lowest prices with Cash on Delivery.",
      "priceRange": "PKR 500 - PKR 50000",
      "currenciesAccepted": "PKR, USD",
      "paymentAccepted": "Cash on Delivery",
      "areaServed": {
        "@type": "Country",
        "name": "Pakistan"
      },
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "PK"
      },
      "contactPoint": {
        "@type": "ContactPoint",
        "email": "Supportgenz@gmail.com",
        "contactType": "customer service",
        "areaServed": "PK",
        "availableLanguage": ["English", "Urdu"]
      },
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Gen Z Store Products",
        "itemListElement": [
          {"@type": "OfferCatalog", "name": "Eid Collection 2026"},

          {"@type": "OfferCatalog", "name": "Women's Unstitched Suits"},
          {"@type": "OfferCatalog", "name": "Women's Stitched Dresses"},
          {"@type": "OfferCatalog", "name": "Men's Clothing"},
          {"@type": "OfferCatalog", "name": "Perfumes & Fragrances"},
          {"@type": "OfferCatalog", "name": "Jewellery & Accessories"},
          {"@type": "OfferCatalog", "name": "Electronics & Gadgets"},
          {"@type": "OfferCatalog", "name": "Beauty & Skincare"},
          {"@type": "OfferCatalog", "name": "Mobile Accessories"},
          {"@type": "OfferCatalog", "name": "Home & Kitchen"},
          {"@type": "OfferCatalog", "name": "Bags & Clutches"},
          {"@type": "OfferCatalog", "name": "Kids & Baby"},
          {"@type": "OfferCatalog", "name": "Digital Gift Websites"}
        ]
      }
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Gen Z Store — Online Shopping in Pakistan | Fashion, Electronics, Beauty & More"
        description="Shop online at Gen Z Store Pakistan. Buy trendy eid collection, women's unstitched & stitched suits, men's clothing, perfumes, jewellery, electronics, beauty products, custom digital gift websites & more. Cash on Delivery (COD) across Lahore, Karachi, Islamabad & all cities. Best prices guaranteed."
        keywords="online shopping Pakistan, buy online Pakistan, Gen Z Store, GenZ Store, cash on delivery Pakistan, COD Pakistan, women fashion Pakistan, eid collection 2026, eid dresses Pakistan, unstitched suits online, stitched dresses Pakistan, men clothing online Pakistan, perfumes Pakistan, branded perfumes Pakistan, jewellery online Pakistan, beauty products Pakistan, skincare Pakistan, electronics Pakistan, mobile accessories Pakistan, cheap online shopping Pakistan, best prices Pakistan, Lahore online shopping, Karachi online shopping, Islamabad online store, home decor Pakistan, bags online Pakistan, kids clothing Pakistan, watches online Pakistan, digital gift websites, custom birthday website, personalized love website, surprise website template, digital gifts online"
        canonical="/"
        jsonLd={homepageJsonLd}
      />
      <Header />

      <main>
        <HeroSlider />

        <RevealOnScroll>
          <EidSaleBanner />
        </RevealOnScroll>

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
      <WhatsAppButton />
    </div>
  );
};

export default Index;
