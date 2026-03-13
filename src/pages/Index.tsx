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
      "alternateName": ["GenZ Store", "Gen Z Storee", "GenZ Storee", "Gen Z Store Pakistan", "GenZ Store Pakistan", "Gen Z Online Store"],
      "url": "https://www.genzstoree.site",
      "description": "Pakistan's #1 trending online store for fashion, electronics, beauty, perfumes, jewellery, eid collection 2026, digital gift websites and more. Cash on Delivery available nationwide.",
      "inLanguage": "en",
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
      "description": "Buy online in Pakistan — eid collection 2026, fashion, electronics, beauty, perfumes, jewellery, men's clothing, custom digital gift websites & more at lowest prices with Cash on Delivery.",
      "priceRange": "PKR 299 - PKR 50000",
      "currenciesAccepted": "PKR",
      "paymentAccepted": "Cash on Delivery, JazzCash, EasyPaisa, Bank Transfer",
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
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Trending Products at Gen Z Store Pakistan",
      "description": "Top trending products available at Gen Z Store with Cash on Delivery across Pakistan",
      "itemListOrder": "https://schema.org/ItemListUnordered",
      "numberOfItems": 12,
      "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Eid Collection 2026 — Eid Dresses & Suits"},
        {"@type": "ListItem", "position": 2, "name": "Women's Unstitched Lawn Suits"},
        {"@type": "ListItem", "position": 3, "name": "Women's Ready to Wear Stitched Dresses"},
        {"@type": "ListItem", "position": 4, "name": "Men's T-Shirts, Polos & Kurta Shalwar"},
        {"@type": "ListItem", "position": 5, "name": "Branded Perfumes & Long Lasting Fragrances"},
        {"@type": "ListItem", "position": 6, "name": "Artificial & Gold Plated Jewellery"},
        {"@type": "ListItem", "position": 7, "name": "Wireless Earbuds & Smartwatches"},
        {"@type": "ListItem", "position": 8, "name": "Skincare & Beauty Products"},
        {"@type": "ListItem", "position": 9, "name": "Mobile Cases, Chargers & Accessories"},
        {"@type": "ListItem", "position": 10, "name": "Home Decor & Kitchen Gadgets"},
        {"@type": "ListItem", "position": 11, "name": "Trendy Bags & Clutches"},
        {"@type": "ListItem", "position": 12, "name": "Custom Digital Gift Websites"}
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Gen Z Store — #1 Online Shopping Store in Pakistan | Fashion, Electronics, Beauty & More"
        description="Gen Z Store is Pakistan's top online shopping store. Buy trending eid collection 2026, women's unstitched & stitched suits, men's clothing, perfumes, jewellery, electronics, beauty products, digital gift websites & more at best prices. Cash on Delivery (COD) across Lahore, Karachi, Islamabad & all cities. Free delivery available. Shop now!"
        keywords="Gen Z Store, GenZ Store, Gen Z, GenZ, Gen Z online store, online shopping Pakistan, online store Pakistan, buy online Pakistan, shop online Pakistan, cash on delivery Pakistan, COD Pakistan, best online store Pakistan, trending products Pakistan, eid collection 2026, eid dresses Pakistan, eid sale Pakistan, women fashion Pakistan, unstitched suits online, stitched dresses Pakistan, lawn collection 2026, men clothing online Pakistan, perfumes Pakistan, branded perfumes online, jewellery online Pakistan, beauty products Pakistan, skincare online, electronics Pakistan, earbuds Pakistan, smartwatch Pakistan, mobile accessories Pakistan, home decor Pakistan, bags online Pakistan, kids clothing Pakistan, digital gift websites, custom birthday website, personalized love website, cheap online shopping Pakistan, best prices Pakistan, free delivery Pakistan, Lahore online shopping, Karachi shopping, Islamabad online store"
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
