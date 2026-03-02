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

// Vibrant gradient colors per category
const categoryColors: Record<string, string> = {
  "Women's Unstitched": "from-pink-500/20 to-rose-500/20 border-pink-300/40",
  "Women's Stitched": "from-fuchsia-500/20 to-purple-500/20 border-fuchsia-300/40",
  "Men's Clothing": "from-blue-500/20 to-indigo-500/20 border-blue-300/40",
  "Kids & Baby": "from-amber-400/20 to-orange-500/20 border-amber-300/40",
  "Perfumes": "from-violet-500/20 to-purple-500/20 border-violet-300/40",
  "Jewellery": "from-yellow-400/20 to-amber-500/20 border-yellow-300/40",
  "Beauty": "from-rose-400/20 to-pink-500/20 border-rose-300/40",
  "Bags & Accessories": "from-emerald-500/20 to-teal-500/20 border-emerald-300/40",
  "Home & Gifts": "from-cyan-500/20 to-sky-500/20 border-cyan-300/40",
  "Electronics": "from-slate-500/20 to-gray-500/20 border-slate-300/40",
  "Health & Wellness": "from-green-500/20 to-lime-500/20 border-green-300/40",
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
          <button onClick={() => scroll("left")} className="p-2 rounded-full border-2 border-border hover:border-primary hover:bg-primary/5 text-muted-foreground hover:text-primary transition-all duration-300">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => scroll("right")} className="p-2 rounded-full border-2 border-border hover:border-primary hover:bg-primary/5 text-muted-foreground hover:text-primary transition-all duration-300">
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
            <div className={`w-[68px] h-[68px] md:w-[76px] md:h-[76px] rounded-2xl border-2 ${categoryColors[cat] || 'border-border'} bg-gradient-to-br ${categoryColors[cat] || ''} overflow-hidden transition-all duration-500 group-hover:shadow-lg group-hover:scale-110 group-hover:-translate-y-1`}>
              <img
                src={categoryImages[cat]}
                alt={cat}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
            </div>
            <span className="text-[11px] text-center text-muted-foreground group-hover:text-primary font-medium transition-colors duration-300 leading-tight max-w-[85px]">
              {cat}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategoryChain;
