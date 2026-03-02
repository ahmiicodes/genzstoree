import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { categories } from "@/lib/productStore";

import catWomenUnstitched from "@/assets/cat-women-unstitched.jpg";
import catWomenStitched from "@/assets/cat-women-stitched.jpg";
import catMens from "@/assets/cat-mens.jpg";
import catKids from "@/assets/cat-kids.jpg";
import catPerfumes from "@/assets/cat-perfumes.jpg";
import catJewellery from "@/assets/cat-jewellery.jpg";
import catBeauty from "@/assets/cat-beauty.jpg";
import catBags from "@/assets/cat-bags.jpg";
import catHome from "@/assets/cat-home.jpg";
import catElectronics from "@/assets/cat-electronics.jpg";
import catHealth from "@/assets/cat-health.jpg";

const categoryImages: Record<string, string> = {
  "Women's Unstitched": catWomenUnstitched,
  "Women's Stitched": catWomenStitched,
  "Men's Clothing": catMens,
  "Kids & Baby": catKids,
  "Perfumes": catPerfumes,
  "Jewellery": catJewellery,
  "Beauty": catBeauty,
  "Bags & Accessories": catBags,
  "Home & Gifts": catHome,
  "Electronics": catElectronics,
  "Health & Wellness": catHealth,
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
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base font-bold text-foreground">Shop by Category</h2>
        <div className="flex gap-1.5">
          <button onClick={() => scroll("left")} className="p-2 rounded-full border border-border hover:border-gold hover:bg-gold/5 text-muted-foreground hover:text-gold transition-all duration-300">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => scroll("right")} className="p-2 rounded-full border border-border hover:border-gold hover:bg-gold/5 text-muted-foreground hover:text-gold transition-all duration-300">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-2"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {categories.map((cat) => (
          <Link
            key={cat}
            to={`/category/${cat.toLowerCase().replace(/\s+&\s+/g, "-").replace(/'/g, "")}`}
            className="flex flex-col items-center gap-2.5 min-w-[85px] group"
          >
            <div className="w-[68px] h-[68px] md:w-[76px] md:h-[76px] rounded-2xl border border-border overflow-hidden transition-all duration-500 group-hover:border-gold/40 group-hover:shadow-[0_0_20px_-5px_hsl(40_60%_55%/0.2)] group-hover:scale-110 group-hover:-translate-y-1">
              <img
                src={categoryImages[cat]}
                alt={cat}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
            </div>
            <span className="text-[11px] text-center text-muted-foreground group-hover:text-gold font-medium transition-colors duration-300 leading-tight max-w-[85px]">
              {cat}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoryChain;
