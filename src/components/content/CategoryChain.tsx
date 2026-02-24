import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { categories } from "@/lib/productStore";

const categoryIcons: Record<string, string> = {
  "Women's Unstitched": "👗",
  "Women's Stitched": "👘",
  "Men's Clothing": "🧥",
  "Kids & Baby": "🧸",
  "Perfumes": "🧴",
  "Jewellery": "💍",
  "Beauty": "💄",
  "Bags & Accessories": "👜",
  "Home & Gifts": "🏠",
  "Electronics": "📱",
  "Health & Wellness": "💊",
};

const CategoryChain = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === "left" ? -200 : 200, behavior: "smooth" });
    }
  };

  return (
    <section className="w-full mb-10 px-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-foreground tracking-wide">All Categories</h2>
        <div className="flex gap-1">
          <button onClick={() => scroll("left")} className="p-1.5 rounded-full border border-border hover:border-gold/50 text-muted-foreground hover:text-gold transition-colors">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => scroll("right")} className="p-1.5 rounded-full border border-border hover:border-gold/50 text-muted-foreground hover:text-gold transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {categories.map((cat) => (
          <Link
            key={cat}
            to={`/category/${cat.toLowerCase().replace(/\s+&\s+/g, "-").replace(/'/g, "")}`}
            className="flex flex-col items-center gap-2 min-w-[80px] group"
          >
            <div className="w-16 h-16 md:w-[72px] md:h-[72px] rounded-full border-2 border-border group-hover:border-gold/60 bg-card flex items-center justify-center text-2xl transition-all duration-300 group-hover:shadow-[0_0_20px_hsl(var(--gold)/0.15)] group-hover:scale-105">
              {categoryIcons[cat] || "📦"}
            </div>
            <span className="text-[11px] text-center text-muted-foreground group-hover:text-foreground transition-colors leading-tight max-w-[80px]">
              {cat}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoryChain;
