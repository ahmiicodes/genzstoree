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

        {/* WhatsApp Order */}
        <a
          href={`https://wa.me/${whatsappNumber}?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 h-12 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm shadow-[0_4px_20px_hsl(142_70%_45%/0.4)] transition-all duration-300"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Order Now — COD
        </a>
      </div>
    </div>
  );
};

export default MobileStickyBar;
