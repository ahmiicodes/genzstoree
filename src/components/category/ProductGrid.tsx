import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Pagination from "./Pagination";
import { getProducts, formatPrice, type Product } from "@/lib/productStore";
import { Flame, ShoppingBag } from "lucide-react";

const ProductGrid = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(setProducts);
  }, []);

  return (
    <section className="w-full px-6 mb-16">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
        {products.map((product, i) => (
          <Link key={product.id} to={`/product/${product.id}`} className="group block" style={{ animationDelay: `${i * 0.03}s` }}>
            <div className="bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300 animate-fade-in opacity-0">
              <div className="aspect-square overflow-hidden relative">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm">No Image</div>
                )}
                {product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-md flex items-center gap-1">
                    <Flame size={10} />
                    {product.discount_percent}% OFF
                  </div>
                )}
                {product.is_new && !product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold tracking-widest uppercase bg-primary text-primary-foreground rounded-md">
                    New
                  </div>
                )}
                {/* Quick view overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/80 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                    <ShoppingBag size={10} />
                    Quick View
                  </span>
                </div>
              </div>
              <div className="p-3 space-y-1">
                {/* Price prominent */}
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-bold text-primary">{formatPrice(product.price)}</span>
                  {product.original_price && (
                    <span className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</span>
                  )}
                </div>
                {product.discount_percent && (
                  <span className="inline-block text-[9px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                    SAVE {product.discount_percent}%
                  </span>
                )}
                <h3 className="text-xs text-muted-foreground truncate">{product.name}</h3>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {products.length > 0 && <Pagination />}
    </section>
  );
};

export default ProductGrid;
