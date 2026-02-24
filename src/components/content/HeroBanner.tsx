import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import heroBanner from "@/assets/hero-banner.jpg";

const HeroBanner = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(all => {
      const women = all.filter(p =>
        (p.category.toLowerCase().includes("women") || p.category.toLowerCase().includes("unstitched") || p.category.toLowerCase().includes("stitched"))
        && p.image
      );
      setProducts(women.slice(0, 6));
    });
  }, []);

  return (
    <section className="w-full mb-8 px-6">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-4">
        {/* Left: banner image with overlay */}
        <div className="relative rounded-2xl overflow-hidden min-h-[280px] lg:min-h-[360px]">
          <img
            src={heroBanner}
            alt="Shop the latest trends"
            className="w-full h-full object-cover absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
          <div className="relative z-10 flex flex-col justify-end h-full p-8">
            <p className="text-gold text-xs tracking-[0.3em] uppercase font-light mb-3 animate-fade-in opacity-0 stagger-1">
              Trending Now
            </p>
            <h1 className="font-display text-2xl md:text-4xl font-semibold text-foreground leading-[1.1] mb-3 animate-fade-in opacity-0 stagger-2">
              Pakistan's Best
              <br />
              <span className="gold-shimmer">Deals & Styles</span>
            </h1>
            <p className="text-foreground/70 text-sm font-light max-w-sm mb-5 animate-fade-in opacity-0 stagger-3">
              Fashion, beauty, electronics & more — delivered to your doorstep.
            </p>
            <div className="animate-fade-in opacity-0 stagger-4">
              <Link
                to="/category/shop"
                className="inline-flex items-center gap-2 bg-gold text-primary-foreground px-5 py-2.5 text-sm font-medium tracking-wider uppercase hover:bg-gold-dark transition-all duration-500 rounded-xl"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>

        {/* Right: product image grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {products.slice(0, 6).map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="group relative rounded-xl overflow-hidden border border-border/50 hover:border-gold/40 transition-all duration-300"
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                {p.discount_percent && (
                  <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[9px] font-bold bg-destructive text-destructive-foreground rounded">
                    {p.discount_percent}% OFF
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/80 to-transparent p-2">
                  <p className="text-xs font-semibold text-foreground">{p.price}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-muted/30 border border-border/50 animate-pulse" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroBanner;
