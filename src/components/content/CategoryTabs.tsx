import { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";

const tabs = [
  { label: "All", slug: "shop" },
  { label: "Trending", slug: "trending-collection" },
  { label: "Women", slug: "women" },
  { label: "Men", slug: "men" },
  { label: "Kids", slug: "kids" },
  { label: "Perfumes", slug: "perfumes" },
  { label: "Jewellery", slug: "jewellery" },
  { label: "Electronics", slug: "electronics" },
  { label: "Beauty", slug: "beauty-health" },
  { label: "Mobile", slug: "mobile-accessories" },
  { label: "Bags", slug: "bags-clutches" },
  { label: "Home & Gifts", slug: "home-gifts" },
  { label: "Digital Gifts", slug: "digital-gifts" },
];

const slugToCategoryMap: Record<string, string[]> = {
  "trending-collection": ["Trending Collection"],
  "shop": [],
  "women": ["Women's Unstitched", "Women's Stitched"],
  "men": ["Men's Clothing"],
  "kids": ["Kids & Baby"],
  "perfumes": ["Perfumes"],
  "jewellery": ["Jewellery"],
  "electronics": ["Electronics"],
  "beauty-health": ["Beauty & Health"],
  "mobile-accessories": ["Mobile Accessories"],
  "bags-clutches": ["Bags & Clutches"],
  "home-gifts": ["Home & Gifts"],
  "digital-gifts": ["Digital Gifts"],
};

const CategoryTabs = () => {
  const { category } = useParams();
  const current = category || "shop";
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { shop: products.length };
    tabs.forEach((tab) => {
      if (tab.slug === "shop") return;
      const cats = slugToCategoryMap[tab.slug];
      if (cats) {
        map[tab.slug] = products.filter((p) =>
          cats.some((c) => p.category.toLowerCase() === c.toLowerCase())
        ).length;
      }
    });
    return map;
  }, [products]);

  return (
    <div className="w-full px-6 mb-6">
      <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
        {tabs.map((tab) => {
          const isActive = current.toLowerCase() === tab.slug;
          const count = counts[tab.slug] ?? 0;
          return (
            <Link
              key={tab.slug}
              to={`/category/${tab.slug}`}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border flex items-center gap-1.5 ${
                isActive
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
              }`}
            >
              {tab.label}
              <span className={`text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full ${
                isActive
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}>
                {count}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryTabs;
