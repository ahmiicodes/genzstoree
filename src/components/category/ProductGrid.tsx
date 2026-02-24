import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Pagination from "./Pagination";
import { getProducts, type Product } from "@/lib/productStore";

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
            <div className="bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg transition-shadow duration-300 animate-fade-in opacity-0">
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
                  <div className="absolute top-2 right-2 px-2 py-0.5 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-md">
                    {product.discount_percent}% OFF
                  </div>
                )}
                {product.is_new && !product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-medium tracking-widest uppercase bg-gold text-primary-foreground rounded-md">
                    New
                  </div>
                )}
              </div>
              <div className="p-3 space-y-1">
                <p className="text-sm font-semibold text-foreground">{product.price}</p>
                {product.original_price && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground line-through">{product.original_price}</span>
                    {product.discount_percent && (
                      <span className="text-xs font-semibold text-destructive">{product.discount_percent}%</span>
                    )}
                  </div>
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
