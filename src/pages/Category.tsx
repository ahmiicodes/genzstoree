import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import CategoryHeader from "../components/category/CategoryHeader";
import CategoryTabs from "../components/content/CategoryTabs";
import FilterSortBar from "../components/category/FilterSortBar";
import ProductGrid from "../components/category/ProductGrid";
import SEOHead from "../components/SEOHead";
import ExploreCategoriesSection from "../components/category/ExploreCategoriesSection";

const categoryMeta: Record<string, { title: string; description: string; keywords: string }> = {
  "trending-collection": {
    title: "Trending Collection — Buy Latest Fashion & Styles  | Gen Z Store",
    description: "Shop the latest trending collection at Gen Z Store. Buy trendy dresses, suits, outfits for women & men online. Secure global checkout across Lahore, Karachi, Islamabad & all cities. Best deals!",
    keywords: "trending collection, latest fashion, buy dresses online, suits , fashion, Gen Z Store collection, GenZ Store collection, trending outfits"
  },
  "womens-unstitched": {
    title: "Women's Unstitched Suits  — Lawn Collection 2026 | Gen Z Store",
    description: "Buy women's unstitched suits, lawn collection 2026 & fabric at best prices. Latest designs from top brands. Secure global checkout available across. Gen Z Store.",
    keywords: "unstitched suits, lawn collection 2026, women unstitched fabric, buy unstitched suits , cheap unstitched suits, lawn suits online, Gen Z Store unstitched, GenZ unstitched suits, summer lawn, cotton suits "
  },
  "womens-stitched": {
    title: "Women's Stitched Dresses  — Ready to Wear 2026 | Gen Z Store",
    description: "Shop women's stitched dresses, ready to wear suits, kurtas & designer wear. Trending designs at best prices. Secure global checkout. Gen Z Store.",
    keywords: "stitched dresses, ready to wear, women stitched suits online, kurta , buy stitched dresses online, designer dresses, Gen Z Store stitched, GenZ women dresses, party wear, casual dresses "
  },
  "mens-clothing": {
    title: "Men's Clothing  — T-Shirts, Polos, Kurta & More | Gen Z Store",
    description: "Buy men's clothing. T-shirts, polos, track suits, shalwar kameez, kurta & more at best prices. Trending men's fashion with Secure global checkout. Gen Z Store.",
    keywords: "men clothing, buy men t-shirts online, men polo shirts, track suits, men shalwar kameez online, men fashion, Gen Z Store men, GenZ men clothing, men kurta online, men casual wear, branded men clothes online"
  },
  "perfumes": {
    title: "Buy Perfumes  — Branded & Long Lasting Fragrances | Gen Z Store",
    description: "Shop branded perfumes & long lasting fragrances at best prices. Men & women perfumes, attar, body sprays with Secure global checkout. Gen Z Store.",
    keywords: "perfumes, buy perfumes online, branded perfumes, men perfumes online, women perfumes, fragrances, cheap perfumes, long lasting perfume, Gen Z Store perfumes, GenZ perfumes, attar, body spray , best perfumes 2026"
  },
  "jewellery": {
    title: "Jewellery  — Earrings, Necklaces, Rings & More | Gen Z Store",
    description: "Buy artificial & gold plated jewellery. Earrings, necklaces, bracelets, rings, bangles & more at best prices. Secure global checkout. Gen Z Store.",
    keywords: "jewellery , buy earrings online, necklaces, bracelets , rings, artificial jewellery, gold plated jewellery, Gen Z Store jewellery, GenZ jewellery, bangles online, fashion jewellery, cheap jewellery online"
  },
  "electronics": {
    title: "Electronics  — Earbuds, Smartwatches & Gadgets | Gen Z Store",
    description: "Buy electronics & gadgets. Wireless earbuds, smartwatches, Bluetooth speakers, gaming accessories & more at best prices. Secure global checkout. Gen Z Store.",
    keywords: "electronics, buy gadgets online, earbuds, smartwatch, speakers , cheap electronics, wireless earphones, Gen Z Store electronics, GenZ electronics, Bluetooth devices, gaming accessories, tech gadgets online"
  },
  "beauty-health": {
    title: "Beauty & Skincare Products  — Makeup & Health | Gen Z Store",
    description: "Shop beauty, skincare, makeup & health products. Top brands at best prices with Secure global checkout across all cities. Gen Z Store.",
    keywords: "beauty products, skincare , health products, buy beauty products online, cosmetics, makeup , Gen Z Store beauty, GenZ beauty products, face wash, moisturizer online, sunscreen, lip gloss online"
  },
  "mobile-accessories": {
    title: "Mobile Accessories  — Cases, Chargers & More | Gen Z Store",
    description: "Buy mobile accessories. Phone cases, fast chargers, USB cables, screen protectors, power banks & more. Secure global checkout. Gen Z Store.",
    keywords: "mobile accessories, phone cases online, chargers, screen protectors online, buy mobile accessories, power bank, Gen Z Store mobile, GenZ accessories, USB cable online, phone holder, fast charger"
  },
  "home-gifts": {
    title: "Home Decor & Kitchen Products  — Gift Items | Gen Z Store",
    description: "Shop home decor, kitchen gadgets, gift items & household products. Best prices with Secure global checkout. Gen Z Store.",
    keywords: "home products, kitchen gadgets online, gift items, home decor , buy home products, Gen Z Store home, GenZ home decor, kitchen tools online, household items, LED lights, wall decor online"
  },
  "bags-clutches": {
    title: "Bags & Clutches  — Handbags, Purses & More | Gen Z Store",
    description: "Buy trendy bags, clutches, handbags, backpacks & purses. Latest designs at best prices with Secure global checkout. Gen Z Store.",
    keywords: "bags , clutches, handbags online, buy bags, purses , women bags, Gen Z Store bags, GenZ bags, backpacks , crossbody bags, laptop bags, tote bags online"
  },
  "kids-baby": {
    title: "Kids & Baby Products  — Clothing, Toys & More | Gen Z Store",
    description: "Shop kids clothing, baby products, toys & accessories. Best prices with Secure global checkout across all cities. Gen Z Store.",
    keywords: "kids clothing, baby products online, buy kids clothes, baby toys , children fashion, Gen Z Store kids, GenZ kids, baby dresses online, kids shoes, newborn essentials online"
  },
  "digital-gifts": {
    title: "Digital Gift Websites — Custom Birthday, Anniversary & Love Templates | Gen Z Store",
    description: "Order custom digital gift websites for birthdays, anniversaries, love proposals & special occasions. 60% OFF all templates. Personalized websites delivered in 24-48 hours. Gen Z Store.",
    keywords: "digital gift website, custom birthday website, personalized love website, anniversary website template, surprise website, proposal website, Gen Z Store digital gifts, GenZ digital gifts, custom website template, digital gifts online, birthday surprise website, romantic website template"
  },
  "shop": {
    title: "All Products — Online Shopping | Gen Z Store",
    description: "Browse all products at Gen Z Store. Fashion, electronics, beauty, perfumes, jewellery, digital gifts & more at best prices. Secure global checkout nationwide. Shop trending products!",
    keywords: "all products, online shopping, buy products , Gen Z Store products, GenZ Store products, shop , trending products, best deals, Gen Z shop all"
  }
};

const Category = () => {
  const { category } = useParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const meta = useMemo(() => {
    const slug = category?.toLowerCase() || "shop";
    return categoryMeta[slug] || {
      title: `${category?.charAt(0).toUpperCase()}${category?.slice(1)} — Online Shopping | Gen Z Store`,
      description: `Shop ${category} online at Gen Z Store. Best prices with Secure global checkout across all cities.`,
      keywords: `${category}, buy ${category} online, ${category} Gen Z Store, online shopping`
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

        <ExploreCategoriesSection currentCategory={category} />
      </main>
      
      <Footer />
    </div>
  );
};

export default Category;
