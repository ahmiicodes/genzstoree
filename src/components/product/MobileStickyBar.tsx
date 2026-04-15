import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";
import { useCart } from "@/lib/cartStore";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";

const MobileStickyBar = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  if (!product) return null;

  const whatsappNumber = "923124027080";
  const message = encodeURIComponent(`Hi! I'd like to order:\n\nProduct: ${product.name}\nPrice: ${formatPrice(product.price)}\n\nPlease share delivery details. I'll pay Cash on Delivery.`);

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "",
      category: product.category,
    });
    toast.success("Added to bag!", { description: product.name });
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-background/95 backdrop-blur-xl border-t border-border/50 px-4 py-3 safe-area-bottom">
      <div className="flex items-center gap-3">
        {/* Price */}
        <div className="flex-shrink-0">
          <p className="text-lg font-bold text-primary leading-tight">{formatPrice(product.price)}</p>
          {product.original_price && (
            <p className="text-[10px] text-muted-foreground line-through">{formatPrice(product.original_price)}</p>
          )}
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          className="flex-shrink-0 p-3 rounded-xl border border-border bg-muted/50 hover:bg-muted transition-colors"
          aria-label="Add to cart"
        >
          <ShoppingBag size={18} className="text-foreground" />
        </button>

        {/* Order Now */}
        <button
          onClick={() => {
            const isDigital = product.category === "Digital Gifts";
            navigate(`${isDigital ? "/order/digital" : "/order"}?product=${product.id}`);
          }}
          className="flex-1 h-12 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm shadow-[0_4px_20px_hsl(142_70%_45%/0.4)] transition-all duration-300"
        >
          🔥 Order Now — 50% OFF Sale!
        </button>
      </div>
    </div>
  );
};

export default MobileStickyBar;
