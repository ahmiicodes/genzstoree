import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product, i) => (
          <Link key={product.id} to={`/product/${product.id}`} className="group block" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="luxury-card animate-fade-in opacity-0">
              <div className="aspect-[3/4] overflow-hidden relative rounded-t-2xl">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-luxury group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm">No Image</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                {product.is_new && (
                  <div className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-medium tracking-widest uppercase bg-gold text-primary-foreground">
                    New
                  </div>
                )}
              </div>
              <div className="p-4 space-y-1.5">
                <p className="text-[10px] text-gold tracking-[0.2em] uppercase font-light">{product.category}</p>
                <h3 className="text-sm font-medium text-foreground truncate">{product.name}</h3>
                <p className="text-sm text-foreground/70 font-light">{product.price}</p>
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
