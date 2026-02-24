import { Link, useParams } from "react-router-dom";

const tabs = [
  { label: "All", slug: "shop" },
  { label: "Women", slug: "women" },
  { label: "Men", slug: "men" },
  { label: "Beauty & Fashion", slug: "beauty" },
  { label: "Electronics", slug: "electronics" },
  { label: "Home", slug: "home" },
  { label: "Kids", slug: "kids" },
];

const CategoryTabs = () => {
  const { category } = useParams();
  const current = category || "shop";

  return (
    <div className="w-full px-6 mb-6">
      <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "none" }}>
        {tabs.map((tab) => {
          const isActive = current.toLowerCase() === tab.slug;
          return (
            <Link
              key={tab.slug}
              to={`/category/${tab.slug}`}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                isActive
                  ? "bg-gold text-primary-foreground border-gold"
                  : "bg-transparent text-muted-foreground border-border hover:border-gold/50 hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryTabs;
