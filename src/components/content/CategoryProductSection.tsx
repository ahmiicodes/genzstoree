import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import {
  Carousel, CarouselContent, CarouselItem,
} from "@/components/ui/carousel";

interface CategorySectionProps {
  title: string;
  category: string;
  viewAllSlug: string;
}

const CategoryProductSection = ({ title, category, viewAllSlug }: CategorySectionProps) => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(all => {
      const filtered = all.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
      setProducts(filtered.slice(0, 10));
    });
  }, [category]);

  if (products.length === 0) return null;

  return (
    <section className="w-full mb-10 px-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-base md:text-lg font-bold text-foreground">{title}</h2>
        <Link to={`/category/${viewAllSlug}`} className="text-xs text-primary font-semibold hover:underline">
          View All →
        </Link>
      </div>
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <CarouselContent>
          {products.map((product) => (
            <CarouselItem key={product.id} className="basis-[45%] md:basis-1/3 lg:basis-1/5 pr-3">
              <Link to={`/product/${product.id}`} className="group block">
                <div className="bold-card overflow-hidden">
                  <div className="aspect-square overflow-hidden relative">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm">No Image</div>
                    )}
                    {product.discount_percent && (
                      <div className="absolute top-2 left-2 sale-tag">
                        {product.discount_percent}% OFF
                      </div>
                    )}
                    {/* Quick view overlay */}
                    <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="bg-background/90 backdrop-blur-sm text-foreground text-xs font-semibold px-4 py-2 rounded-full translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        View Details
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-foreground">{product.price}</p>
                      {product.discount_percent && (
                        <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                          -{product.discount_percent}%
                        </span>
                      )}
                    </div>
                    {product.original_price && (
                      <span className="text-xs text-muted-foreground line-through block">{product.original_price}</span>
                    )}
                    <h3 className="text-xs text-muted-foreground truncate">{product.name}</h3>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default CategoryProductSection;
