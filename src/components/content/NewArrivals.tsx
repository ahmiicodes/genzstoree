import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { priceDisplayFor, useRegion } from "@/lib/region";
import { Sparkles } from "lucide-react";
import ProductImage from "@/components/product/ProductImage";

const NewArrivals = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const { region } = useRegion();

  useEffect(() => {
    getProducts().then(all => {
      // Physical products only — digital gifts have their own section and
      // would otherwise fill this list (they are the newest rows).
      const withImages = all.filter(p => p.image && p.category !== "Digital Gifts");
      // newest first (already sorted by created_at desc)
      setProducts(withImages.slice(0, 8));
    });
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="w-full mb-12 px-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gold/10">
            <Sparkles className="w-5 h-5 text-gold" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-foreground">New Arrivals</h2>
            <p className="text-xs text-muted-foreground">Fresh drops just for you</p>
          </div>
        </div>
        <Link to="/category/shop" className="text-xs text-gold font-semibold hover:underline">
          View All
        </Link>
      </div>

      {/* Masonry-ish grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-auto">
        {products.map((product, i) => {
          // Make first and fifth items span 2 rows for masonry effect
          const isLarge = i === 0 || i === 4;
          const pd = priceDisplayFor(product, region);
          return (
            <Link
              key={product.id}
              to={`/product/${product.slug || product.id}`}
              className={`group block ${isLarge ? "row-span-2" : ""}`}
            >
              <div className="bold-card overflow-hidden h-full">
                <div className={`overflow-hidden relative ${isLarge ? "aspect-[3/5]" : "aspect-square"}`}>
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute top-2 left-2">
                    <span className="sale-tag text-[10px]">NEW</span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                    <p className="text-sm font-bold text-white">{pd.isFree ? "FREE" : pd.saleText}</p>
                    <h3 className="text-xs text-white/80 truncate">{product.name}</h3>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

export default NewArrivals;
