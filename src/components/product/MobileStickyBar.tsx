import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductBySlugOrId, formatPKR, parsePriceToNumber, bundleUnitPrice, type Product } from "@/lib/productStore";
import { useCart } from "@/lib/cartStore";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

const MobileStickyBar = ({ bundleTier = 1 }: { bundleTier?: 1 | 2 | 3 }) => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (productId) {
      getProductBySlugOrId(productId).then(setProduct);
    }
  }, [productId]);

  if (!product) return null;

  const isDigital = product.category === "Digital Gifts";
  const tier: 1 | 2 | 3 = isDigital ? 1 : bundleTier;
  const unitPrice = isDigital ? product.price : bundleUnitPrice(product, tier);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "",
      category: product.category,
      bundle_tier: tier,
      unit_price_override: isDigital ? undefined : bundleUnitPrice(product, tier),
    });
    toast.success("Added to bag!", { description: product.name });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-background/95 backdrop-blur-xl border-t border-border/50 px-4 py-3 safe-area-bottom">
      <div className="flex items-center gap-3">
        {/* Price */}
        <div className="flex-shrink-0">
          <p className="text-lg font-bold text-primary leading-tight">{formatPKR(unitPrice)}</p>
                    {tier > 1 && (
            <p className="text-xs font-semibold text-muted-foreground">Buy {tier} bundle</p>
          )}
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          className="flex-shrink-0 min-w-11 min-h-11 p-3 rounded-xl border border-border bg-muted/50 hover:bg-muted transition-colors"
          aria-label="Add to cart"
        >
          <ShoppingBag size={18} className="text-foreground" />
        </button>

        {/* Order Now */}
        <button
          onClick={() => {
            const params = new URLSearchParams({ product: product.id });
            if (!isDigital && tier > 1) params.set("bundle", String(tier));
            // Digital products are ordered from their own page (DigitalGiftDetail
            // renders the WhatsApp funnel); /order/digital no longer exists.
            navigate(isDigital ? `/product/${product.slug || product.id}` : `/order?${params.toString()}`);
          }}
          className="flex-1 h-12 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm shadow-lg transition-all duration-300"
        >
          Order — {formatPKR(parsePriceToNumber(unitPrice) * tier)} COD
        </button>
      </div>
    </div>
  );
};

export default MobileStickyBar;
