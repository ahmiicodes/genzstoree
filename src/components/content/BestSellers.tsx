import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { pickRandomForSection, getShuffleBucket } from "@/lib/homepageShuffle";
import { priceDisplayFor, useRegion } from "@/lib/region";
import { ArrowRight } from "lucide-react";
import ProductImage from "@/components/product/ProductImage";

const BestSellers = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const { region } = useRegion();

  useEffect(() => {
    // Random 6, reshuffled every 10 minutes (same set for all visitors
    // in the same 10-minute window — see homepageShuffle.ts). Note: this
    // section is labelled "Best Sellers" but there is no sales data
    // behind it yet — it picks from the same discounted physical pool
    // as before, just in random order now.
    let bucket = getShuffleBucket();
    const load = () =>
      getProducts().then((all) => {
        // Physical products only — digital gifts have their own section and
        // would otherwise dominate this list (all 27 paid ones are 50% off).
        const withImages = all.filter((p) => p.image && p.category !== "Digital Gifts");
        const discounted = withImages.filter((p) => p.discount_percent && p.discount_percent > 0);
        const pool = discounted.length > 0 ? discounted : withImages;
        setProducts(pickRandomForSection(pool, "bestsellers", 6));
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
    <section className="py-12 md:py-16" aria-label="Best Selling Products">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
              Best Sellers
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Our customers' top picks across Pakistan
            </p>
          </div>
          <Link
            to="/category/shop"
            className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            View all products
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {products.map((product, i) => { const pd = priceDisplayFor(product, region); return (
            <Link
              key={product.id}
              to={`/product/${product.slug || product.id}`}
              className="group bold-card overflow-hidden"
            >
              <div className="aspect-[4/5] overflow-hidden relative">
                <ProductImage
                  src={product.image}
                  alt={`${product.name} - Buy`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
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
                <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center text-xs font-bold text-foreground border border-border/50">
                  #{i + 1}
                </div>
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
                        <span className="text-muted-foreground text-xs line-through">{pd.regularText}</span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Link>
          );
          })}
        </div>

        <div className="text-center mt-8 md:hidden">
          <Link to="/category/shop" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            View all products <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BestSellers;
