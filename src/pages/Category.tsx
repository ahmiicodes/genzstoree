import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import CategoryHeader from "../components/category/CategoryHeader";
import CategoryTabs from "../components/content/CategoryTabs";
import FilterSortBar from "../components/category/FilterSortBar";
import ProductGrid from "../components/category/ProductGrid";
import SEOHead from "../components/SEOHead";

const categoryMeta: Record<string, { title: string; description: string; keywords: string }> = {
  "eid-collection": {
    title: "Eid Collection 2026 — Buy Eid Dresses Online in Pakistan | Gen Z Store",
    description: "Shop Eid Collection 2026 at Gen Z Store. Buy trendy eid dresses, eid suits, eid outfits for women & men online in Pakistan. Cash on Delivery across Lahore, Karachi, Islamabad.",
    keywords: "eid collection 2026, eid dresses Pakistan, eid suits online, eid outfits Pakistan, buy eid dresses online, eid sale Pakistan, eid clothes Pakistan"
  },
  "womens-unstitched": {
    title: "Women's Unstitched Suits Online Pakistan — Best Prices | Gen Z Store",
    description: "Buy women's unstitched suits, lawn collection & fabric online in Pakistan at best prices. Cash on Delivery available. Shop from Gen Z Store.",
    keywords: "unstitched suits Pakistan, lawn collection online, women unstitched fabric, buy unstitched suits online Pakistan, cheap unstitched suits"
  },
  "womens-stitched": {
    title: "Women's Stitched Dresses Online Pakistan — Ready to Wear | Gen Z Store",
    description: "Shop women's stitched dresses, ready to wear suits & kurtas online in Pakistan. Cash on Delivery across all cities. Gen Z Store best prices.",
    keywords: "stitched dresses Pakistan, ready to wear Pakistan, women stitched suits online, kurta online Pakistan, buy stitched dresses online"
  },
  "mens-clothing": {
    title: "Men's Clothing Online Pakistan — T-Shirts, Polos & More | Gen Z Store",
    description: "Buy men's clothing online in Pakistan. T-shirts, polos, track suits, shalwar kameez & more at best prices. Cash on Delivery. Gen Z Store.",
    keywords: "men clothing Pakistan, buy men t-shirts online, men polo shirts Pakistan, track suits Pakistan, men shalwar kameez online, men fashion Pakistan"
  },
  "perfumes": {
    title: "Buy Perfumes Online Pakistan — Branded Fragrances | Gen Z Store",
    description: "Shop branded perfumes & fragrances online in Pakistan at best prices. Men & women perfumes with Cash on Delivery. Gen Z Store.",
    keywords: "perfumes Pakistan, buy perfumes online, branded perfumes Pakistan, men perfumes online, women perfumes Pakistan, fragrances Pakistan, cheap perfumes Pakistan"
  },
  "jewellery": {
    title: "Jewellery Online Pakistan — Earrings, Necklaces & More | Gen Z Store",
    description: "Buy jewellery online in Pakistan. Earrings, necklaces, bracelets, rings & more at best prices. Cash on Delivery. Gen Z Store.",
    keywords: "jewellery online Pakistan, buy earrings online, necklaces Pakistan, bracelets online Pakistan, rings Pakistan, artificial jewellery Pakistan"
  },
  "electronics": {
    title: "Electronics Online Pakistan — Gadgets & Accessories | Gen Z Store",
    description: "Buy electronics & gadgets online in Pakistan at best prices. Earbuds, smartwatches, speakers & more with Cash on Delivery. Gen Z Store.",
    keywords: "electronics Pakistan, buy gadgets online, earbuds Pakistan, smartwatch Pakistan, speakers online Pakistan, cheap electronics Pakistan"
  },
  "beauty-health": {
    title: "Beauty & Health Products Online Pakistan | Gen Z Store",
    description: "Shop beauty, skincare & health products online in Pakistan. Best prices with Cash on Delivery across all cities. Gen Z Store.",
    keywords: "beauty products Pakistan, skincare online Pakistan, health products Pakistan, buy beauty products online, cosmetics Pakistan"
  },
  "mobile-accessories": {
    title: "Mobile Accessories Online Pakistan — Cases, Chargers & More | Gen Z Store",
    description: "Buy mobile accessories online in Pakistan. Phone cases, chargers, cables, screen protectors & more. Cash on Delivery. Gen Z Store.",
    keywords: "mobile accessories Pakistan, phone cases online, chargers Pakistan, screen protectors online, buy mobile accessories Pakistan"
  },
  "home-gifts": {
    title: "Home & Kitchen Products Online Pakistan | Gen Z Store",
    description: "Shop home decor, kitchen gadgets & gift items online in Pakistan. Best prices with Cash on Delivery. Gen Z Store.",
    keywords: "home products Pakistan, kitchen gadgets online, gift items Pakistan, home decor online Pakistan, buy home products Pakistan"
  },
  "bags-clutches": {
    title: "Bags & Clutches Online Pakistan — Handbags & Purses | Gen Z Store",
    description: "Buy bags, clutches, handbags & purses online in Pakistan. Trendy designs at best prices with Cash on Delivery. Gen Z Store.",
    keywords: "bags online Pakistan, clutches Pakistan, handbags online, buy bags Pakistan, purses online Pakistan, women bags Pakistan"
  },
  "kids-baby": {
    title: "Kids & Baby Products Online Pakistan | Gen Z Store",
    description: "Shop kids clothing, baby products & toys online in Pakistan. Best prices with Cash on Delivery across all cities. Gen Z Store.",
    keywords: "kids clothing Pakistan, baby products online, buy kids clothes Pakistan, baby toys online Pakistan, children fashion Pakistan"
  },
  "digital-gifts": {
    title: "Digital Gift Websites — Custom Birthday, Anniversary & Love Templates | Gen Z Store",
    description: "Order custom digital gift websites for birthdays, anniversaries, love proposals & special occasions. 60% OFF all templates. Personalized websites delivered in 24-48 hours. Starting from $1.79.",
    keywords: "digital gift website, custom birthday website, personalized love website, anniversary website template, surprise website, proposal website, custom website template, digital gifts online, birthday surprise website, valentine website, romantic website template, 60% off website"
  },
  "shop": {
    title: "All Products — Online Shopping Pakistan | Gen Z Store",
    description: "Browse all products at Gen Z Store Pakistan. Fashion, electronics, beauty, perfumes & more at best prices. Cash on Delivery nationwide.",
    keywords: "all products Pakistan, online shopping Pakistan, buy products online Pakistan, Gen Z Store products, shop online Pakistan"
  }
};

const Category = () => {
  const { category } = useParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const meta = useMemo(() => {
    const slug = category?.toLowerCase() || "shop";
    return categoryMeta[slug] || {
      title: `${category?.charAt(0).toUpperCase()}${category?.slice(1)} — Online Shopping Pakistan | Gen Z Store`,
      description: `Shop ${category} online at Gen Z Store Pakistan. Best prices with Cash on Delivery across all cities.`,
      keywords: `${category} Pakistan, buy ${category} online, ${category} Gen Z Store, online shopping Pakistan`
    };
  }, [category]);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.genzstoree.site/" },
      { "@type": "ListItem", "position": 2, "name": meta.title.split("—")[0].trim(), "item": `https://www.genzstoree.site/category/${category}` }
    ]
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={meta.title}
        description={meta.description}
        keywords={meta.keywords}
        canonical={`/category/${category}`}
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
          itemCount={24}
        />
        
        <ProductGrid />
      </main>
      
      <Footer />
    </div>
  );
};

export default Category;
