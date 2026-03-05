import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { ArrowRight } from "lucide-react";

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(all => {
      const withImages = all.filter(p => p.image);
      setProducts(withImages.slice(0, 8));
    });
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            Featured Products
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Discover our handpicked selection of premium products
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
            <Link
              key={product.id}
              to={`/product/${product.id}`}
              className="group bold-card"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-foreground truncate mb-1 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-primary font-bold text-sm">{product.price}</span>
                  {product.original_price && (
                    <span className="text-muted-foreground text-xs line-through">
                      {product.original_price}
                    </span>
                  )}
                </div>
                {product.discount_percent && (
                  <span className="inline-block mt-2 sale-tag text-[10px]">
                    {product.discount_percent}% OFF
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link
            to="/category/shop"
            className="inline-flex items-center gap-2 px-6 py-3 border border-border rounded-xl text-sm font-medium text-foreground hover:border-primary hover:text-primary transition-all duration-300"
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
