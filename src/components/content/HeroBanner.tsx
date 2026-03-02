import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { ArrowRight, Sparkles, Truck, ShieldCheck } from "lucide-react";
import FloatingParticles from "@/components/FloatingParticles";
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

  const trustBadges = [
    { icon: Truck, text: "Free Delivery" },
    { icon: ShieldCheck, text: "100% Original" },
    { icon: Sparkles, text: "500+ Products" },
  ];

  return (
    <section className="w-full mb-12 relative">
      {/* Full-width cinematic hero */}
      <div className="relative min-h-[520px] lg:min-h-[600px] overflow-hidden">
        {/* Background image */}
        <img
          src={heroBanner}
          alt="Shop the latest trends"
          className="absolute inset-0 w-full h-full object-cover scale-105 animate-[hero-zoom_20s_ease-in-out_infinite_alternate]"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />

        {/* Floating particles */}
        <FloatingParticles count={15} />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center h-full min-h-[520px] lg:min-h-[600px] px-6 md:px-12 lg:px-20 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/30 bg-gold/5 backdrop-blur-sm w-fit mb-6 animate-fade-in opacity-0 stagger-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-soft" />
            <span className="text-gold text-xs tracking-[0.2em] uppercase font-light">Trending Now</span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-[1.08] mb-5 animate-fade-in opacity-0 stagger-2">
            Pakistan's Best
            <br />
            <span className="gold-shimmer">Deals & Styles</span>
          </h1>

          <p className="text-foreground/60 text-sm md:text-base font-light max-w-lg mb-8 leading-relaxed animate-fade-in opacity-0 stagger-3">
            Fashion, beauty, electronics & more — curated deals delivered to your doorstep with Cash on Delivery.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-10 animate-fade-in opacity-0 stagger-4">
            <Link
              to="/category/shop"
              className="inline-flex items-center gap-2 bg-gold text-primary-foreground px-7 py-3 text-sm font-medium tracking-wider uppercase rounded-xl hover:bg-gold-dark transition-all duration-500 hover:shadow-[0_0_40px_hsl(var(--gold)/0.3)] hover:gap-3"
            >
              Shop Now
              <ArrowRight size={16} />
            </Link>
            <a
              href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20place%20an%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-light tracking-wider uppercase text-foreground/70 border border-border/50 rounded-xl hover:border-gold/40 hover:text-gold transition-all duration-500 backdrop-blur-sm"
            >
              WhatsApp Order
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-6 animate-fade-in opacity-0 stagger-5">
            {trustBadges.map((badge) => (
              <div key={badge.text} className="flex items-center gap-2 text-foreground/50">
                <badge.icon size={14} className="text-gold" />
                <span className="text-xs font-light">{badge.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product strip below hero */}
      {products.length > 0 && (
        <div className="px-6 -mt-16 relative z-20">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">
            {products.slice(0, 6).map((p, i) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="group relative rounded-xl overflow-hidden border border-border/50 hover:border-gold/40 transition-all duration-500 bg-card/80 backdrop-blur-sm hover:shadow-[0_10px_40px_-10px_hsl(var(--gold)/0.15)] hover:-translate-y-1"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                {p.discount_percent && (
                  <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[9px] font-bold bg-destructive text-destructive-foreground rounded">
                    {p.discount_percent}% OFF
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 to-transparent p-2">
                  <p className="text-xs font-semibold text-foreground">{p.price}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default HeroBanner;
