import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getProducts, formatPKR, parsePriceToNumber, type Product } from "@/lib/productStore";
import { categorySlug } from "@/lib/categoryMap";
import ProductImage from "@/components/product/ProductImage";

// Categories that actually have products, in the order they appear on the
// homepage. Empty categories are left out entirely — no dead tiles.
const CATEGORY_ORDER = [
  "Tech Gadgets",
  "Fashion & Apparel",
  "Bags & Accessories",
  "Home & Kitchen",
  "Perfumes",
  "Digital Gifts",
];

interface CategoryTile {
  name: string;
  count: number;
  image: string;
  fromPrice: number;
}

const ShopByCategory = () => {
  const [tiles, setTiles] = useState<CategoryTile[]>([]);

  useEffect(() => {
    getProducts().then((all) => {
      const byCategory = new Map<string, Product[]>();
      all.forEach((p) => {
        if (!byCategory.has(p.category)) byCategory.set(p.category, []);
        byCategory.get(p.category)!.push(p);
      });
      setTiles(
        CATEGORY_ORDER.filter((name) => byCategory.has(name)).map((name) => ({
          name,
          count: byCategory.get(name)!.length,
          image: byCategory.get(name)!.find((p) => p.image)?.image ?? "",
          fromPrice: Math.min(...byCategory.get(name)!.map((p) => parsePriceToNumber(p.price)).filter((n) => n > 0)),
        }))
      );
    });
  }, []);

  if (tiles.length === 0) return null;

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto">
        <div className="mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            Shop by Category
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Find what you need, from tech gadgets to winter fashion and digital gifts.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {tiles.map((tile) => (
            <Link
              key={tile.name}
              to={`/category/${categorySlug(tile.name)}`}
              className="group bold-card overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden relative">
                {tile.image ? (
                  <ProductImage
                    src={tile.image}
                    alt={tile.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full bg-muted" />
                )}
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-white font-bold text-base md:text-lg leading-tight">
                      {tile.name}
                    </h3>
                    <p className="text-white/80 text-xs mt-0.5">
                      {tile.count} {tile.count === 1 ? "product" : "products"}
                      {Number.isFinite(tile.fromPrice) && <> · from {formatPKR(tile.fromPrice)} COD</>}
                    </p>
                  </div>
                  <span className="shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight size={15} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByCategory;
