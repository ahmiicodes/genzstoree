import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { pickRandomForSection, getShuffleBucket } from "@/lib/homepageShuffle";
import { priceDisplayFor, useRegion } from "@/lib/region";
import { ArrowRight } from "lucide-react";
import ProductImage from "@/components/product/ProductImage";

const FeaturedProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const { region } = useRegion();

  useEffect(() => {
    // Random 8, reshuffled every 10 minutes (same set for all visitors
    // in the same 10-minute window — see homepageShuffle.ts). Re-checks
    // on a timer so an open page rolls to the new set without a reload.
    let bucket = getShuffleBucket();
    const load = () =>
      getProducts().then((all) => {
        const withImages = all.filter((p) => p.image);
        setProducts(pickRandomForSection(withImages, "featured", 8));
      });
    load();
    const timer = setInterval(() => {
      const next = getShuffleBucket();
      if (next !== bucket) {
        bucket = next;
        load();
      }
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Featured Products
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Trending across categories, with delivery included in the price.
            </p>
          </div>
          <Link
            to="/category/shop"
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 text-sm shadow-[0_4px_16px_hsl(var(--primary)/0.3)]"
          >
            View all products
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => { const pd = priceDisplayFor(product, region); return (
            <Link
              key={product.id}
              to={`/product/${product.slug || product.id}`}
              className="group bold-card"
            >
              <div className="aspect-square overflow-hidden relative">
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {/* Discount badge — the red badge already says sale; no icon needed. */}
                {pd.isFree && (
                  <div className="absolute top-2 left-2 px-2.5 py-1 text-[11px] font-bold bg-green-500 text-white rounded-lg">
                    FREE
                  </div>
                )}
                {product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2.5 py-1 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-lg">
                    {product.discount_percent}% OFF
                  </div>
                )}
                {product.is_new && !product.discount_percent && (
                  <div className="absolute top-2 left-2 px-2.5 py-1 text-[10px] font-bold bg-primary text-primary-foreground rounded-lg">
                    New
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-foreground truncate mb-2 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                <div className="flex items-baseline gap-2">
                  {pd.isFree ? (
                    <span className="text-green-500 font-bold text-base">FREE</span>
                  ) : (
                    <>
                      <span className="text-primary font-bold text-base">{pd.saleText}</span>
                      {pd.regularText && (
                        <span className="text-muted-foreground text-xs line-through">
                          {pd.regularText}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Link>
          );
          })}
        </div>

        {/* Mobile view all */}
        <div className="text-center mt-8 md:hidden">
          <Link
            to="/category/shop"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl text-sm shadow-[0_4px_16px_hsl(var(--primary)/0.3)]"
          >
            View all products
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
