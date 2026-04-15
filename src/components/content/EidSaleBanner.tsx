import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";

const SaleBanner = () => {
  return (
    <section className="px-4 md:px-6 py-4">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-accent p-8 md:p-12 text-primary-foreground">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-50" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold mb-3">
              <Sparkles size={12} />
              LIMITED TIME OFFER
            </div>
            <h2 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
              🔥 Mega Sale Live Now
            </h2>
            <p className="text-sm md:text-base opacity-90 mt-2 max-w-md">
              Up to <span className="font-black text-lg">50% OFF</span> on trending fashion, perfumes & accessories. Hurry, stock is limited!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              asChild
              className="bg-white text-primary hover:bg-white/90 font-bold rounded-xl px-8 h-12 text-sm shadow-lg"
            >
              <Link to="/category/trending-collection" className="flex items-center gap-2">
                <Flame size={16} />
                Shop Trending Collection
                <ArrowRight size={14} />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/40 !text-white hover:bg-white/10 font-bold rounded-xl px-8 h-12 text-sm"
            >
              <Link to="/category/shop" className="flex items-center gap-2 !text-white">
                View All Products
                <ArrowRight size={14} />
              </Link>
            </Button>
          </div>
        </div>

        <Flame className="absolute -right-4 -top-4 w-24 h-24 opacity-10 rotate-12" />
        <Sparkles className="absolute -left-4 -bottom-4 w-20 h-20 opacity-10 -rotate-12" />
      </div>
    </section>
  );
};

export default SaleBanner;
