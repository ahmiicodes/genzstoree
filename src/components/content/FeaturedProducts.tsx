import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, formatPrice, formatUSD, type Product } from "@/lib/productStore";
import { ArrowRight, ShoppingBag, Flame } from "lucide-react";

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(all => {
      const withImages = all.filter(p => p.image);
      // Mix products from different categories
      const byCategory: Record<string, Product[]> = {};
      withImages.forEach(p => {
        if (!byCategory[p.category]) byCategory[p.category] = [];
        byCategory[p.category].push(p);
      });
      const categories = Object.keys(byCategory);
      const mixed: Product[] = [];
      let idx = 0;
      while (mixed.length < 8 && idx < withImages.length) {
        for (const cat of categories) {
          if (mixed.length >= 8) break;
          if (byCategory[cat][idx]) mixed.push(byCategory[cat][idx]);
        }
        idx++;
      }
      setProducts(mixed);
    });
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/10 border border-destructive/20 mb-3">
              <Flame size={12} className="text-destructive" />
              <span className="text-destructive text-xs font-bold tracking-wider uppercase">Trending Now</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Featured Products
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Grab before they're gone — limited stock!
            </p>
          </div>
          <Link
            to="/category/shop"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 text-sm shadow-[0_4px_16px_hsl(var(--primary)/0.3)]"
          >
            View All
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="group bold-card"
            >
              <div className="aspect-square overflow-hidden relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Discount badge */}
                {product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2.5 py-1 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-lg flex items-center gap-1">
                    <Flame size={10} />
                    {product.discount_percent}% OFF
                  </div>
                )}
                {product.is_new && !product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2.5 py-1 text-[10px] font-bold tracking-widest uppercase bg-primary text-primary-foreground rounded-lg">
                    NEW
                  </div>
                )}
                {/* Quick order overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/90 to-transparent p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <ShoppingBag size={12} />
                    Quick View
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-foreground truncate mb-2 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-primary font-bold text-base">{product.category === "Digital Gifts" ? formatUSD(product.price) : formatPrice(product.price)}</span>
                  {product.original_price && (
                    <span className="text-muted-foreground text-xs line-through">
                      {product.category === "Digital Gifts" ? formatUSD(product.original_price) : formatPrice(product.original_price)}
                    </span>
                  )}
                </div>
                {product.discount_percent && (
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-2 py-0.5 rounded-md">
                      SAVE {product.discount_percent}%
                    </span>
                    <span className="text-[10px] text-muted-foreground">Limited offer</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile view all */}
        <div className="text-center mt-8 md:hidden">
          <Link
            to="/category/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl text-sm shadow-[0_4px_16px_hsl(var(--primary)/0.3)]"
          >
            View All Products
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
