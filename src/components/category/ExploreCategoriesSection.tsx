import { Link } from "react-router-dom";

const categories = [
  { name: "Women's Unstitched", slug: "womens-unstitched", emoji: "👗" },
  { name: "Women's Stitched", slug: "womens-stitched", emoji: "👘" },
  { name: "Men's Clothing", slug: "mens-clothing", emoji: "👔" },
  { name: "Perfumes", slug: "perfumes", emoji: "🧴" },
  { name: "Jewellery", slug: "jewellery", emoji: "💎" },
  { name: "Electronics", slug: "electronics", emoji: "🎧" },
  { name: "Beauty & Health", slug: "beauty-health", emoji: "✨" },
  { name: "Mobile Accessories", slug: "mobile-accessories", emoji: "📱" },
  { name: "Home & Gifts", slug: "home-gifts", emoji: "🏠" },
  { name: "Bags & Clutches", slug: "bags-clutches", emoji: "👜" },
  { name: "Kids & Baby", slug: "kids-baby", emoji: "🧸" },
  { name: "Digital Gifts", slug: "digital-gifts", emoji: "🎁" },
];

interface ExploreCategoriesSectionProps {
  currentCategory?: string;
}

const ExploreCategoriesSection = ({ currentCategory }: ExploreCategoriesSectionProps) => {
  const filteredCategories = categories.filter(
    (c) => c.slug !== currentCategory?.toLowerCase()
  );

  return (
    <section className="px-4 md:px-8 lg:px-12 py-10 border-t border-border/50">
      <h2 className="text-lg font-bold text-foreground mb-1">Explore More Categories</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Discover trending products across all categories at Gen Z Store Pakistan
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
