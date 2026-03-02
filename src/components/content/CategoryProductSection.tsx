import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import {
  Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious,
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
        <h2 className="text-base md:text-lg font-semibold text-foreground">{title}</h2>
        <Link to={`/category/${viewAllSlug}`} className="text-xs text-gold hover:underline font-medium">
          View All
        </Link>
      </div>
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <CarouselContent>
          {products.map((product) => (
            <CarouselItem key={product.id} className="basis-[45%] md:basis-1/3 lg:basis-1/5 pr-3">
              <Link to={`/product/${product.id}`} className="group block">
                <div className="bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-[0_10px_40px_-10px_hsl(var(--gold)/0.1)] hover:border-gold/30 transition-all duration-500 hover:-translate-y-1">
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
                      <div className="absolute top-2 right-2 px-2 py-0.5 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-md">
                        {product.discount_percent}% OFF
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
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default CategoryProductSection;
