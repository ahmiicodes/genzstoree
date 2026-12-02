import { useState, useEffect } from "react";
import {
  Carousel, CarouselContent, CarouselItem,
} from "@/components/ui/carousel";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { priceDisplayFor, useRegion } from "@/lib/region";
import { TrendingUp } from "lucide-react";
import ProductImage from "@/components/product/ProductImage";

interface ProductCarouselProps {
  title?: string;
  subtitle?: string;
  viewAllLink?: string;
  filterCategory?: string;
  excludeProductId?: string;
}

const ProductCarousel = ({ title = "Trending Products", subtitle = "Curated For You", viewAllLink = "/category/shop", filterCategory, excludeProductId }: ProductCarouselProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const { region } = useRegion();

  useEffect(() => {
    getProducts().then((data) => {
      let filtered = data;
      if (excludeProductId) filtered = filtered.filter(p => p.id !== excludeProductId);
      if (filterCategory) filtered = filtered.filter(p => p.category === filterCategory);
      setProducts(filtered.slice(0, 12));
    });
  }, [filterCategory, excludeProductId]);

  if (products.length === 0) return null;

  return (
    <section className="w-full mb-12 px-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gold/10">
            <TrendingUp className="w-4 h-4 text-gold" />
          </div>
          <h2 className="text-base md:text-lg font-bold text-foreground">{title}</h2>
        </div>
        <Link to={viewAllLink} className="text-xs text-gold font-semibold hover:underline">
          View All →
        </Link>
      </div>
      <Carousel opts={{ align: "start", loop: false }} className="w-full">
        <CarouselContent>
          {products.map((product) => { const pd = priceDisplayFor(product, region); return (
            <CarouselItem key={product.id} className="basis-[45%] md:basis-1/3 lg:basis-1/5 pr-3">
              <Link to={`/product/${product.slug || product.id}`} className="group block">
                <div className="bold-card overflow-hidden">
                  <div className="aspect-square overflow-hidden relative">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                    />
                    {pd.isFree && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-green-500 text-white rounded-md">
                        FREE
                      </div>
                    )}
                    {product.discount_percent && (
                      <div className="absolute top-2 left-2 sale-tag">
                        {product.discount_percent}% OFF
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gold/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="bg-background/90 backdrop-blur-sm text-foreground text-xs font-semibold px-4 py-2 rounded-full translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        View Details
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-bold ${pd.isFree ? "text-green-500" : "text-foreground"}`}>{pd.saleText}</p>
                      {product.discount_percent && (
                        <span className="text-[10px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                          -{product.discount_percent}%
                        </span>
                      )}
                    </div>
                    {pd.regularText && (
                      <span className="text-xs text-muted-foreground line-through block">{pd.regularText}</span>
                    )}
                    <h3 className="text-xs text-muted-foreground truncate">{product.name}</h3>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          );
          })}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default ProductCarousel;
