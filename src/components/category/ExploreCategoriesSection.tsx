import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "@/lib/productStore";

const categories = [
  { name: "Fashion & Apparel", slug: "fashion-apparel", emoji: "👕" },
  { name: "Pet Food & Supplies", slug: "pet-food-supplies", emoji: "🐾" },
  { name: "Beauty & Skincare", slug: "beauty-skincare", emoji: "✨" },
  { name: "Home & Kitchen", slug: "home-kitchen", emoji: "🏠" },
  { name: "Electronics", slug: "electronics", emoji: "🎧" },
  { name: "Tech Gadgets", slug: "tech-gadgets", emoji: "📱" },
  { name: "Fitness & Outdoors", slug: "fitness-outdoors", emoji: "🏋️" },
  { name: "Health & Wellness", slug: "health-wellness", emoji: "💊" },
  { name: "Toys & Games", slug: "toys-games", emoji: "🧸" },
  { name: "Bags & Accessories", slug: "bags-accessories", emoji: "👜" },
  { name: "Jewellery & Watches", slug: "jewellery-watches", emoji: "💎" },
  { name: "Digital Gifts", slug: "digital-gifts", emoji: "🎁" },
];

interface ExploreCategoriesSectionProps {
  currentCategory?: string;
}

const ExploreCategoriesSection = ({ currentCategory }: ExploreCategoriesSectionProps) => {
  // Only show categories that actually have products — an empty category
  // chip is a dead end for the customer.
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    getProducts().then((ps) => {
      const m: Record<string, number> = {};
      ps.forEach((p) => {
        m[p.category] = (m[p.category] || 0) + 1;
      });
      setCounts(m);
    }).catch(() => {});
  }, []);

  const filteredCategories = categories.filter(
    (c) => c.slug !== currentCategory?.toLowerCase() && (counts[c.name] ?? 0) > 0
  );

  return (
    <section className="px-4 md:px-8 lg:px-12 py-10 border-t border-border/50">
      <h2 className="text-lg font-bold text-foreground mb-1">Explore More Categories</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Discover trending products across all categories at Gen Z Store
      </p>
      <div className="flex flex-wrap gap-2">
        {filteredCategories.map((cat) => (
          <Link
            key={cat.slug}
            to={`/category/${cat.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border/60 bg-card text-sm font-medium text-foreground hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
          >
            <span>{cat.emoji}</span>
            {cat.name}
          </Link>
        ))}
        <Link
          to="/category/shop"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-all duration-200"
        >
          🛍️ View All Products
        </Link>
      </div>
    </section>
  );
};

export default ExploreCategoriesSection;
