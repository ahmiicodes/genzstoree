import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { ArrowRight, Truck, ShieldCheck, Star } from "lucide-react";
import heroBanner from "@/assets/hero-banner.jpg";
import ProductImage from "@/components/product/ProductImage";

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
    { icon: Truck, text: "Delivery in 3–5 Days" },
    { icon: ShieldCheck, text: "Quality Checked" },
    { icon: Star, text: "Cash on Delivery" },
  ];

  return (
    <section className="w-full mb-12 relative">
      <div className="relative min-h-[520px] lg:min-h-[600px] overflow-hidden rounded-none md:rounded-3xl md:mx-6">
        <img
          src={heroBanner}
          alt="Shop the latest trends"
          className="absolute inset-0 w-full h-full object-cover scale-105 animate-[hero-zoom_20s_ease-in-out_infinite_alternate]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />

        <div className="relative z-10 flex flex-col justify-center h-full min-h-[520px] lg:min-h-[600px] px-6 md:px-12 lg:px-20 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold/20 bg-gold/5 backdrop-blur-sm w-fit mb-6 animate-fade-in opacity-0 stagger-1">
            <span className="w-2 h-2 rounded-full bg-gold animate-pulse-soft" />
            <span className="text-gold text-xs tracking-[0.15em] uppercase font-semibold">🔥 Trending Now</span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-[1.08] mb-5 animate-fade-in opacity-0 stagger-2">
           Pakistan's Best
            <br />
            <span className="gradient-text">Deals & Styles</span>
          </h1>

          <p className="text-foreground/60 text-sm md:text-base font-light max-w-lg mb-8 leading-relaxed animate-fade-in opacity-0 stagger-3">
            Fashion, beauty, electronics & more — curated deals delivered to your doorstep across Pakistan. Pay in cash on delivery.
          </p>

          <div className="flex flex-wrap items-center gap-4 mb-10 animate-fade-in opacity-0 stagger-4">
            <Link
              to="/category/shop"
              className="btn-gradient inline-flex items-center gap-2 text-sm tracking-wider uppercase hover:gap-3"
            >
              Shop Now
              <ArrowRight size={16} />
            </Link>
            <a
              href="https://wa.me/923263820112?text=Hi!%20I%20need%20help%20with%20my%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3 text-sm font-medium tracking-wider uppercase text-foreground border border-border rounded-xl hover:border-gold hover:text-gold transition-all duration-300"
            >
              Chat with Support
            </a>
          </div>

          <div className="flex flex-wrap gap-6 animate-fade-in opacity-0 stagger-5">
            {trustBadges.map((badge) => (
              <div key={badge.text} className="flex items-center gap-2 text-foreground/60">
                <badge.icon size={16} className="text-gold" />
                <span className="text-xs font-medium">{badge.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {products.length > 0 && (
        <div className="px-6 -mt-16 relative z-20">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">
            {products.slice(0, 6).map((p, i) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="group relative rounded-2xl overflow-hidden border border-border hover:border-gold/30 transition-all duration-500 bg-card shadow-lg hover:shadow-xl hover:-translate-y-2"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <ProductImage
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                </div>
                {p.discount_percent && (
                  <div className="absolute top-2 left-2 sale-tag">
                    {p.discount_percent}% OFF
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                  <p className="text-xs font-bold text-white">{p.price}</p>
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
