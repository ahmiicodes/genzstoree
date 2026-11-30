import { useState, useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Pagination from "./Pagination";
import { getProducts, formatPrice, parsePriceToNumber, type Product } from "@/lib/productStore";
import { PRICE_RANGES, type SortOption } from "./FilterSortBar";

// Product cards link to the SEO slug URL; the UUID still resolves as a fallback.
import ProductImage from "@/components/product/ProductImage";

// Map URL slugs to database category values
const slugToCategoryMap: Record<string, string[]> = {
  "trending-collection": ["Trending Collection"],
  "eid-collection": ["Trending Collection"],
  "fashion-apparel": ["Fashion & Apparel"],
  "womens-unstitched": ["Women's Unstitched"],
  "womens-stitched": ["Women's Stitched"],
  "mens-clothing": ["Men's Clothing"],
  "perfumes": ["Perfumes"],
  "jewellery": ["Jewellery"],
  "electronics": ["Electronics"],
  "beauty-health": ["Beauty & Health"],
  "mobile-accessories": ["Mobile Accessories"],
  "home-gifts": ["Home & Gifts"],
  "bags-clutches": ["Bags & Clutches"],
  "kids-baby": ["Kids & Baby"],
  "digital-gifts": ["Digital Gifts"],
  "women": ["Women's Unstitched", "Women's Stitched"],
  "men": ["Men's Clothing"],
  "kids": ["Kids & Baby"],
};

interface ProductGridProps {
  sortBy?: SortOption;
  priceRangeId?: string | null;
  /** Reports the number of products actually shown, after all filters. */
  onCountChange?: (count: number) => void;
}

const ProductGrid = ({ sortBy = "featured", priceRangeId = null, onCountChange }: ProductGridProps) => {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(all => {
      const slug = category?.toLowerCase() || "shop";
      let listed: Product[];
      if (slug === "shop") {
        listed = all;
      } else {
        const matchCategories = slugToCategoryMap[slug];
        if (matchCategories) {
          listed = all.filter(p =>
            matchCategories.some(cat => p.category.toLowerCase() === cat.toLowerCase())
          );
        } else {
          // Fallback: try matching slug against category name
          listed = all.filter(p =>
            p.category.toLowerCase().replace(/[^a-z0-9]/g, '-').includes(slug) ||
            p.category.toLowerCase().includes(slug.replace(/-/g, ' '))
          );
        }
      }
      // Search from the header: match product name or category.
      if (query) {
        listed = listed.filter(p =>
          p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
        );
      }
      // Price filter from the filter bar.
      if (priceRangeId) {
        const range = PRICE_RANGES.find(r => r.id === priceRangeId);
        if (range) {
          listed = listed.filter(p => {
            const price = parsePriceToNumber(p.price);
            return price >= range.min && (range.max === null || price < range.max);
          });
        }
      }
      // Sort from the filter bar.
      if (sortBy === "price-low") {
        listed = [...listed].sort((a, b) => parsePriceToNumber(a.price) - parsePriceToNumber(b.price));
      } else if (sortBy === "price-high") {
        listed = [...listed].sort((a, b) => parsePriceToNumber(b.price) - parsePriceToNumber(a.price));
      } else if (sortBy === "newest") {
        listed = [...listed].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      } else if (sortBy === "name") {
        listed = [...listed].sort((a, b) => a.name.localeCompare(b.name));
      }
      setProducts(listed);
      onCountChange?.(listed.length);
    });
  }, [category, query, sortBy, priceRangeId, onCountChange]);

  return (
    <section className="w-full px-6 mb-16">
      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">
            {query ? `No products match “${query}”.` : priceRangeId ? "No products in this price range." : "No products found in this category."}
          </p>
          <Link to="/category/shop" className="text-primary text-sm font-semibold mt-2 inline-block hover:underline">
            Browse all products
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
            {products.map((product) => (
              <Link key={product.id} to={`/product/${product.slug || product.id}`} className="group block">
                <div className="bg-card rounded-xl border border-border/50 overflow-hidden hover:shadow-lg hover:border-primary/20 transition-all duration-300">
                  <div className="aspect-square overflow-hidden relative">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    {product.discount_percent && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 text-[11px] font-bold bg-destructive text-destructive-foreground rounded-md">
                        {product.discount_percent}% OFF
                      </div>
                    )}
                    {product.is_new && !product.discount_percent && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded-md">
                        New
                      </div>
                    )}
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-primary">{formatPrice(product.price)}</span>
                      {product.original_price && (
                        <span className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</span>
                      )}
                    </div>
                    <h3 className="text-xs text-muted-foreground truncate">{product.name}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {products.length > 0 && <Pagination />}
        </>
      )}
    </section>
  );
};

export default ProductGrid;
