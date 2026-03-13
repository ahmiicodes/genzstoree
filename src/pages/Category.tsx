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
    title: "Eid Collection 2026 — Buy Eid Dresses & Suits Online Pakistan | Gen Z Store",
    description: "Shop Eid Collection 2026 at Gen Z Store Pakistan. Buy trendy eid dresses, eid suits, eid outfits, eid sale items for women & men online. Cash on Delivery across Lahore, Karachi, Islamabad & all cities. Best eid deals!",
    keywords: "eid collection 2026, eid dresses Pakistan, eid suits online, eid outfits Pakistan, buy eid dresses online, eid sale Pakistan, eid clothes Pakistan, eid shopping online, eid deals 2026, eid fashion Pakistan, Gen Z Store eid, GenZ Store eid collection, eid kurta Pakistan, eid lawn suits"
  },
  "womens-unstitched": {
    title: "Women's Unstitched Suits Online Pakistan — Lawn Collection 2026 | Gen Z Store",
    description: "Buy women's unstitched suits, lawn collection 2026 & fabric online in Pakistan at best prices. Latest designs from top brands. Cash on Delivery available across Pakistan. Gen Z Store.",
    keywords: "unstitched suits Pakistan, lawn collection 2026, women unstitched fabric, buy unstitched suits online Pakistan, cheap unstitched suits, lawn suits online, Gen Z Store unstitched, GenZ unstitched suits, summer lawn Pakistan, cotton suits online Pakistan"
  },
  "womens-stitched": {
    title: "Women's Stitched Dresses Online Pakistan — Ready to Wear 2026 | Gen Z Store",
    description: "Shop women's stitched dresses, ready to wear suits, kurtas & designer wear online in Pakistan. Trending designs at best prices. Cash on Delivery. Gen Z Store.",
    keywords: "stitched dresses Pakistan, ready to wear Pakistan, women stitched suits online, kurta online Pakistan, buy stitched dresses online, designer dresses Pakistan, Gen Z Store stitched, GenZ women dresses, party wear Pakistan, casual dresses online Pakistan"
  },
  "mens-clothing": {
    title: "Men's Clothing Online Pakistan — T-Shirts, Polos, Kurta & More | Gen Z Store",
    description: "Buy men's clothing online in Pakistan. T-shirts, polos, track suits, shalwar kameez, kurta & more at best prices. Trending men's fashion with Cash on Delivery. Gen Z Store.",
    keywords: "men clothing Pakistan, buy men t-shirts online, men polo shirts Pakistan, track suits Pakistan, men shalwar kameez online, men fashion Pakistan, Gen Z Store men, GenZ men clothing, men kurta online, men casual wear Pakistan, branded men clothes online"
  },
  "perfumes": {
    title: "Buy Perfumes Online Pakistan — Branded & Long Lasting Fragrances | Gen Z Store",
    description: "Shop branded perfumes & long lasting fragrances online in Pakistan at best prices. Men & women perfumes, attar, body sprays with Cash on Delivery. Gen Z Store.",
    keywords: "perfumes Pakistan, buy perfumes online, branded perfumes Pakistan, men perfumes online, women perfumes Pakistan, fragrances Pakistan, cheap perfumes Pakistan, long lasting perfume, Gen Z Store perfumes, GenZ perfumes, attar Pakistan, body spray online Pakistan, best perfumes 2026"
  },
  "jewellery": {
    title: "Jewellery Online Pakistan — Earrings, Necklaces, Rings & More | Gen Z Store",
    description: "Buy artificial & gold plated jewellery online in Pakistan. Earrings, necklaces, bracelets, rings, bangles & more at best prices. Cash on Delivery. Gen Z Store.",
    keywords: "jewellery online Pakistan, buy earrings online, necklaces Pakistan, bracelets online Pakistan, rings Pakistan, artificial jewellery Pakistan, gold plated jewellery, Gen Z Store jewellery, GenZ jewellery, bangles online, fashion jewellery Pakistan, cheap jewellery online"
  },
  "electronics": {
    title: "Electronics Online Pakistan — Earbuds, Smartwatches & Gadgets | Gen Z Store",
    description: "Buy electronics & gadgets online in Pakistan. Wireless earbuds, smartwatches, Bluetooth speakers, gaming accessories & more at best prices. Cash on Delivery. Gen Z Store.",
    keywords: "electronics Pakistan, buy gadgets online, earbuds Pakistan, smartwatch Pakistan, speakers online Pakistan, cheap electronics Pakistan, wireless earphones Pakistan, Gen Z Store electronics, GenZ electronics, Bluetooth devices, gaming accessories Pakistan, tech gadgets online"
  },
  "beauty-health": {
    title: "Beauty & Skincare Products Online Pakistan — Makeup & Health | Gen Z Store",
    description: "Shop beauty, skincare, makeup & health products online in Pakistan. Top brands at best prices with Cash on Delivery across all cities. Gen Z Store.",
    keywords: "beauty products Pakistan, skincare online Pakistan, health products Pakistan, buy beauty products online, cosmetics Pakistan, makeup online Pakistan, Gen Z Store beauty, GenZ beauty products, face wash Pakistan, moisturizer online, sunscreen Pakistan, lip gloss online"
  },
  "mobile-accessories": {
    title: "Mobile Accessories Online Pakistan — Cases, Chargers & More | Gen Z Store",
    description: "Buy mobile accessories online in Pakistan. Phone cases, fast chargers, USB cables, screen protectors, power banks & more. Cash on Delivery. Gen Z Store.",
    keywords: "mobile accessories Pakistan, phone cases online, chargers Pakistan, screen protectors online, buy mobile accessories Pakistan, power bank Pakistan, Gen Z Store mobile, GenZ accessories, USB cable online, phone holder Pakistan, fast charger Pakistan"
  },
  "home-gifts": {
    title: "Home Decor & Kitchen Products Online Pakistan — Gift Items | Gen Z Store",
    description: "Shop home decor, kitchen gadgets, gift items & household products online in Pakistan. Best prices with Cash on Delivery. Gen Z Store.",
    keywords: "home products Pakistan, kitchen gadgets online, gift items Pakistan, home decor online Pakistan, buy home products Pakistan, Gen Z Store home, GenZ home decor, kitchen tools online, household items Pakistan, LED lights Pakistan, wall decor online"
  },
  "bags-clutches": {
    title: "Bags & Clutches Online Pakistan — Handbags, Purses & More | Gen Z Store",
    description: "Buy trendy bags, clutches, handbags, backpacks & purses online in Pakistan. Latest designs at best prices with Cash on Delivery. Gen Z Store.",
    keywords: "bags online Pakistan, clutches Pakistan, handbags online, buy bags Pakistan, purses online Pakistan, women bags Pakistan, Gen Z Store bags, GenZ bags, backpacks online Pakistan, crossbody bags, laptop bags Pakistan, tote bags online"
  },
  "kids-baby": {
    title: "Kids & Baby Products Online Pakistan — Clothing, Toys & More | Gen Z Store",
    description: "Shop kids clothing, baby products, toys & accessories online in Pakistan. Best prices with Cash on Delivery across all cities. Gen Z Store.",
    keywords: "kids clothing Pakistan, baby products online, buy kids clothes Pakistan, baby toys online Pakistan, children fashion Pakistan, Gen Z Store kids, GenZ kids, baby dresses online, kids shoes Pakistan, newborn essentials online"
  },
  "digital-gifts": {
    title: "Digital Gift Websites — Custom Birthday, Anniversary, Eid & Love Templates | Gen Z Store",
    description: "Order custom digital gift websites for birthdays, anniversaries, eid, love proposals & special occasions. 60% OFF all templates. Personalized websites delivered in 24-48 hours. Gen Z Store.",
    keywords: "digital gift website, custom birthday website, personalized love website, anniversary website template, surprise website, proposal website, eid mubarak website, Gen Z Store digital gifts, GenZ digital gifts, custom website template, digital gifts online, birthday surprise website, valentine website, romantic website template"
  },
  "shop": {
    title: "All Products — Online Shopping Pakistan | Gen Z Store",
    description: "Browse all products at Gen Z Store Pakistan. Fashion, electronics, beauty, perfumes, jewellery, digital gifts & more at best prices. Cash on Delivery nationwide. Shop trending products!",
    keywords: "all products Pakistan, online shopping Pakistan, buy products online Pakistan, Gen Z Store products, GenZ Store products, shop online Pakistan, trending products Pakistan, best deals Pakistan, Gen Z shop all"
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
