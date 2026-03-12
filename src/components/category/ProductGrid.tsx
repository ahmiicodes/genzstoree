import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Pagination from "./Pagination";
import { getProducts, formatPrice, type Product } from "@/lib/productStore";
import { Flame, ShoppingBag } from "lucide-react";

const formatDigitalPrice = (price: string | null | undefined): string => {
  if (!price) return "";
  const num = price.replace(/[^0-9]/g, "");
  if (!num) return price;
  return `₹ ${Number(num).toLocaleString("en-IN")}`;
};

// Map URL slugs to database category values
const slugToCategoryMap: Record<string, string[]> = {
  "eid-collection": ["Eid Collection"],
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

const ProductGrid = () => {
  const { category } = useParams();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    getProducts().then(all => {
      const slug = category?.toLowerCase() || "shop";
      if (slug === "shop") {
        setProducts(all);
      } else {
        const matchCategories = slugToCategoryMap[slug];
        if (matchCategories) {
          setProducts(all.filter(p => 
            matchCategories.some(cat => p.category.toLowerCase() === cat.toLowerCase())
          ));
        } else {
          // Fallback: try matching slug against category name
          setProducts(all.filter(p => 
            p.category.toLowerCase().replace(/[^a-z0-9]/g, '-').includes(slug) ||
            p.category.toLowerCase().includes(slug.replace(/-/g, ' '))
          ));
        }
      }
    });
  }, [category]);

  return (
    <section className="w-full px-6 mb-16">
      {products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground text-lg">No products found in this category.</p>
          <Link to="/category/shop" className="text-primary text-sm font-semibold mt-2 inline-block hover:underline">
            Browse all products →
          </Link>
        </div>
      ) : (
        <>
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
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/80 to-transparent p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                        <ShoppingBag size={10} />
                        Quick View
                      </span>
                    </div>
                  </div>
                  <div className="p-3 space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-bold text-primary">{product.category === "Digital Gifts" ? formatDigitalPrice(product.price) : formatPrice(product.price)}</span>
                      {product.original_price && (
                        <span className="text-xs text-muted-foreground line-through">{product.category === "Digital Gifts" ? formatDigitalPrice(product.original_price) : formatPrice(product.original_price)}</span>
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
        </>
      )}
    </section>
  );
};

export default ProductGrid;
