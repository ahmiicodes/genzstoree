import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import CategoryHeader from "../components/category/CategoryHeader";
import CategoryTabs from "../components/content/CategoryTabs";
import FilterSortBar, { type SortOption } from "../components/category/FilterSortBar";
import ProductGrid from "../components/category/ProductGrid";
import SEOHead from "../components/SEOHead";
import ExploreCategoriesSection from "../components/category/ExploreCategoriesSection";

// Same slug -> category mapping as ProductGrid, so the header count matches
// the products actually listed on this page.
const slugToCategoryMap: Record<string, string[]> = {
  "trending-collection": ["Trending Collection"],
  "trending-now": ["Trending Now", "Trending Collection"],
  "eid-collection": ["Trending Collection"],
  "fashion-apparel": ["Fashion & Apparel"],
  "womens-unstitched": ["Women's Unstitched"],
  "womens-stitched": ["Women's Stitched"],
  "mens-clothing": ["Men's Clothing"],
  "perfumes": ["Perfumes"],
  "jewellery": ["Jewellery"],
  "jewellery-watches": ["Jewellery", "Jewellery & Watches"],
  "electronics": ["Electronics"],
  "tech-gadgets": ["Tech Gadgets", "Electronics"],
  "beauty-health": ["Beauty & Health"],
  "beauty-skincare": ["Beauty & Skincare", "Beauty & Health"],
  "mobile-accessories": ["Mobile Accessories"],
  "home-gifts": ["Home & Gifts"],
  "home-kitchen": ["Home & Kitchen", "Home & Gifts"],
  "bags-clutches": ["Bags & Clutches"],
  "bags-accessories": ["Bags & Accessories", "Bags & Clutches"],
  "kids-baby": ["Kids & Baby"],
  "fitness-outdoors": ["Fitness & Outdoors"],
  "health-wellness": ["Health & Wellness", "Beauty & Health"],
  "toys-games": ["Toys & Games", "Kids & Baby"],
  "pet-food-supplies": ["Pet Food & Supplies"],
  "digital-gifts": ["Digital Gifts"],
  "women": ["Women's Unstitched", "Women's Stitched"],
  "men": ["Men's Clothing"],
  "kids": ["Kids & Baby"],
};

const categoryMeta: Record<string, { title: string; description: string; keywords: string }> = {
  "trending-collection": {
    title: "Trending Collection | Gen Z Storee",
    description: "Shop the latest trending collection at Gen Z Storee. Trendy dresses and suits for women and men. Cash on Delivery across Pakistan.",
    keywords: "trending collection, latest fashion, buy dresses online, suits, fashion, Gen Z Storee collection, GenZ Storee collection, trending outfits"
  },
  "trending-now": {
    title: "Trending Now — Best Sellers | Gen Z Storee",
    description: "Shop this week's trending products: smartwatches, earbuds, hoodies and more. Cash on Delivery in Pakistan.",
    keywords: "trending now Pakistan, best sellers, smartwatch, earbuds, Gen Z Storee trending"
  },
  "womens-unstitched": {
    title: "Women's Unstitched Suits — Lawn 2026 | Gen Z Storee",
    description: "Buy women's unstitched suits and lawn collection 2026 at best prices. Latest designs. Cash on Delivery across Pakistan.",
    keywords: "unstitched suits, lawn collection 2026, women unstitched fabric, buy unstitched suits, lawn suits online, Gen Z Storee unstitched, summer lawn, cotton suits"
  },
  "womens-stitched": {
    title: "Women's Stitched Dresses — Ready to Wear | Gen Z Storee",
    description: "Shop women's stitched dresses, ready to wear suits and kurtas. Dhanak suits and trending designs. Cash on Delivery in Pakistan.",
    keywords: "stitched dresses, ready to wear, women stitched suits online, kurta, buy stitched dresses online, designer dresses, Gen Z Storee stitched, Dhanak suit, party wear, casual dresses"
  },
  "mens-clothing": {
    title: "Men's Clothing — T-Shirts, Kurtas & More | Gen Z Storee",
    description: "Buy men's clothing: T-shirts, polos, fleece hoodies, shalwar kameez and kurtas. Cash on Delivery across Pakistan.",
    keywords: "men clothing, buy men t-shirts online, men polo shirts, men fleece hoodie, track suits, men shalwar kameez online, men fashion, Gen Z Storee men, men kurta online"
  },
  "fashion-apparel": {
    title: "Fashion & Apparel — Women & Men | Gen Z Storee",
    description: "Shop fashion and apparel: Dhanak suits, hoodies, pashmina shawls and everyday wear. Cash on Delivery in Pakistan.",
    keywords: "fashion apparel Pakistan, Dhanak suits, hoodies, shawls, women fashion, men fashion, Gen Z Storee fashion"
  },
  "perfumes": {
    title: "Buy Perfumes — Branded & Long Lasting | Gen Z Storee",
    description: "Shop branded perfumes and long lasting fragrances for men and women. Attar and body sprays. Cash on Delivery in Pakistan.",
    keywords: "perfumes, buy perfumes online, branded perfumes, men perfumes online, women perfumes, fragrances, long lasting perfume, Gen Z Storee perfumes, attar, body spray"
  },
  "jewellery": {
    title: "Jewellery — Earrings, Necklaces & Rings | Gen Z Storee",
    description: "Buy artificial and gold plated jewellery: earrings, necklaces, bracelets and rings. Cash on Delivery across Pakistan.",
    keywords: "jewellery, buy earrings online, necklaces, bracelets, rings, artificial jewellery, gold plated jewellery, Gen Z Storee jewellery, bangles online, fashion jewellery"
  },
  "jewellery-watches": {
    title: "Jewellery & Watches | Gen Z Storee",
    description: "Shop jewellery and watches: fashion jewellery and smartwatches. Cash on Delivery in Pakistan.",
    keywords: "jewellery watches Pakistan, smartwatch, fashion jewellery, Gen Z Storee jewellery"
  },
  "electronics": {
    title: "Electronics — Earbuds, Smartwatches | Gen Z Storee",
    description: "Buy electronics and gadgets: wireless earbuds, smartwatches, headphones and power banks. Cash on Delivery in Pakistan.",
    keywords: "electronics, buy gadgets online, earbuds, smartwatch, headphones, power bank, speakers, wireless earphones, Gen Z Storee electronics, Bluetooth devices"
  },
  "tech-gadgets": {
    title: "Tech Gadgets — Smartwatches & Audio | Gen Z Storee",
    description: "Shop tech gadgets: smartwatches, earbuds, headphones and power banks. Cash on Delivery across Pakistan.",
    keywords: "tech gadgets Pakistan, smartwatch, earbuds, headphones, power bank, Gen Z Storee gadgets"
  },
  "beauty-health": {
    title: "Beauty & Skincare Products | Gen Z Storee",
    description: "Shop beauty, skincare, makeup and health products. Face wash, serums and more. Cash on Delivery across Pakistan.",
    keywords: "beauty products, skincare, health products, buy beauty products online, cosmetics, makeup, Gen Z Storee beauty, face wash, moisturizer online, sunscreen"
  },
  "beauty-skincare": {
    title: "Beauty & Skincare — Face Wash & More | Gen Z Storee",
    description: "Shop beauty and skincare: face wash, serums and moisturisers from verified local brands. Cash on Delivery in Pakistan.",
    keywords: "beauty skincare Pakistan, face wash, serum, moisturizer, Gen Z Storee beauty"
  },
  "mobile-accessories": {
    title: "Mobile Accessories — Cases & Chargers | Gen Z Storee",
    description: "Buy mobile accessories: phone cases, fast chargers, cables, screen protectors and power banks. Cash on Delivery.",
    keywords: "mobile accessories, phone cases online, chargers, screen protectors online, buy mobile accessories, power bank, Gen Z Storee mobile, USB cable online, fast charger"
  },
  "home-gifts": {
    title: "Home Decor & Kitchen Products | Gen Z Storee",
    description: "Shop home decor, kitchen gadgets and gift items for your home. Best prices with Cash on Delivery in Pakistan.",
    keywords: "home products, kitchen gadgets online, gift items, home decor, buy home products, Gen Z Storee home, kitchen tools online, household items, wall decor online"
  },
  "home-kitchen": {
    title: "Home & Kitchen — Decor & Gadgets | Gen Z Storee",
    description: "Shop home and kitchen: decor, gadgets and household essentials. Best prices with Cash on Delivery in Pakistan.",
    keywords: "home kitchen Pakistan, kitchen gadgets, chopper, home decor, Gen Z Storee home"
  },
  "bags-clutches": {
    title: "Bags & Clutches — Handbags & Purses | Gen Z Storee",
    description: "Buy trendy bags, clutches, handbags and structured tote bags. Latest designs. Cash on Delivery in Pakistan.",
    keywords: "bags, clutches, handbags online, buy bags, purses, women bags, Gen Z Storee bags, backpacks, crossbody bags, tote bags online"
  },
  "bags-accessories": {
    title: "Bags & Accessories | Gen Z Storee",
    description: "Shop bags and accessories: tote bags, wallets, sunglasses and more. Cash on Delivery across Pakistan.",
    keywords: "bags accessories Pakistan, tote bag, wallets, sunglasses, Gen Z Storee bags"
  },
  "kids-baby": {
    title: "Kids & Baby Products — Clothing & Toys | Gen Z Storee",
    description: "Shop kids clothing, baby products and toys. Best prices with Cash on Delivery across Pakistan.",
    keywords: "kids clothing, baby products online, buy kids clothes, baby toys, children fashion, Gen Z Storee kids, baby dresses online, kids shoes, newborn essentials online"
  },
  "fitness-outdoors": {
    title: "Fitness & Outdoors — Gear & More | Gen Z Storee",
    description: "Shop fitness and outdoor gear: resistance bands, bottles and essentials. Cash on Delivery across Pakistan.",
    keywords: "fitness outdoors Pakistan, resistance bands, gym gear, Gen Z Storee fitness"
  },
  "health-wellness": {
    title: "Health & Wellness Products | Gen Z Storee",
    description: "Shop health and wellness products for everyday care. Cash on Delivery across Pakistan.",
    keywords: "health wellness Pakistan, self care, Gen Z Storee wellness"
  },
  "toys-games": {
    title: "Toys & Games for Kids | Gen Z Storee",
    description: "Shop toys and games for kids: fun, learning and play. Best prices with Cash on Delivery in Pakistan.",
    keywords: "toys games Pakistan, kids toys, Gen Z Storee toys"
  },
  "pet-food-supplies": {
    title: "Pet Food & Supplies | Gen Z Storee",
    description: "Shop pet food, toys and care supplies for your pets. Cash on Delivery across Pakistan.",
    keywords: "pet food supplies Pakistan, pet toys, Gen Z Storee pets"
  },
  "digital-gifts": {
    title: "Digital Gift Websites — Birthday & Love | Gen Z Storee",
    description: "Order custom digital gift websites for birthdays, anniversaries and proposals. Personalised, delivered in 24-48 hours.",
    keywords: "digital gift website, custom birthday website, personalized love website, anniversary website template, surprise website, proposal website, Gen Z Storee digital gifts, custom website template, digital gifts online, birthday surprise website"
  },
  "shop": {
    title: "All Products — Online Shopping | Gen Z Storee",
    description: "Browse all products at Gen Z Storee: fashion, electronics, beauty, perfumes and digital gifts. Cash on Delivery in Pakistan.",
    keywords: "all products, online shopping, buy products, Gen Z Storee products, shop, trending products, best deals"
  }
};

const Category = () => {
  const { category } = useParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [itemCount, setItemCount] = useState(0);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [priceRangeId, setPriceRangeId] = useState<string | null>(null);

  const handleClearAll = () => {
    setSortBy("featured");
    setPriceRangeId(null);
  };

  const meta = useMemo(() => {
    const slug = category?.toLowerCase() || "shop";
    return categoryMeta[slug] || {
      title: `${category?.charAt(0).toUpperCase()}${category?.slice(1)} — Online Shopping in Pakistan | Gen Z Storee`,
      description: `Shop ${category} online at Gen Z Storee. Best prices in Pakistan with Cash on Delivery across all cities.`,
      keywords: `${category}, buy ${category} online in Pakistan, ${category} Gen Z Storee, online shopping Pakistan, Cash on Delivery`
    };
  }, [category]);

  const breadcrumbJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.genzstoree.site/" },
        { "@type": "ListItem", "position": 2, "name": meta.title.split("—")[0].trim(), "item": `https://www.genzstoree.site/category/${category?.toLowerCase()}` }
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": meta.title,
      "description": meta.description,
      "url": `https://www.genzstoree.site/category/${category?.toLowerCase()}`,
      "inLanguage": "en",
      "isPartOf": { "@type": "WebSite", "name": "Gen Z Storee", "url": "https://www.genzstoree.site" }
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={meta.title}
        description={meta.description}
        keywords={meta.keywords}
        canonical={`/category/${category?.toLowerCase()}`}
        jsonLd={breadcrumbJsonLd}
      />
      <Header />
      
      <main className="pt-6">
        <CategoryHeader 
          category={category || 'All Products'} 
        />

        <CategoryTabs />
        
        <FilterSortBar
          filtersOpen={filtersOpen}
          setFiltersOpen={setFiltersOpen}
          itemCount={itemCount}
          sortBy={sortBy}
          onSortChange={setSortBy}
          priceRangeId={priceRangeId}
          onPriceRangeChange={setPriceRangeId}
          onClearAll={handleClearAll}
        />

        <ProductGrid sortBy={sortBy} priceRangeId={priceRangeId} onCountChange={setItemCount} />

        <ExploreCategoriesSection currentCategory={category} />
      </main>
      
      <Footer />
    </div>
  );
};

export default Category;
