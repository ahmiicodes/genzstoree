import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";
import { useCart } from "@/lib/cartStore";
import { Flame, Truck, ShieldCheck, RotateCcw, Clock, ShoppingBag, Check } from "lucide-react";
import { toast } from "sonner";

const ProductInfo = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const whatsappNumber = "923000000000";
  const productName = product?.name || "Product";
  const productPrice = formatPrice(product?.price) || "";
  const productCategory = product?.category || "Shop";
  const productDescription = product?.description || "High quality product available at Gen Z Store.";
  const originalPrice = product?.original_price ? formatPrice(product.original_price) : null;
  const discountPercent = product?.discount_percent;
  const message = encodeURIComponent(`Hi! I'd like to order:\n\nProduct: ${productName}\nPrice: ${productPrice}\n\nPlease share delivery details. I'll pay Cash on Delivery.`);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "",
      category: product.category,
    });
    setJustAdded(true);
    toast.success("Added to bag!", { description: product.name });
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="hidden lg:block">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to={`/category/${productCategory.toLowerCase()}`}>{productCategory}</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage>{productName}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Product title and pricing */}
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">{productCategory}</p>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">{productName}</h1>

        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl font-bold text-primary">{productPrice}</span>
          {originalPrice && (
            <span className="text-lg text-muted-foreground line-through">{originalPrice}</span>
          )}
          {discountPercent && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-destructive text-destructive-foreground rounded-lg">
              <Flame size={12} />
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {discountPercent && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/20">
            <Clock size={14} className="text-destructive animate-pulse" />
            <span className="text-xs font-semibold text-destructive">🔥 Sale ends soon — Don't miss out!</span>
          </div>
        )}
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-muted/50 border border-border/50">
          <Truck size={16} className="text-primary" />
          <div>
            <p className="text-xs font-semibold text-foreground">3-5 Days Delivery</p>
            <p className="text-[10px] text-muted-foreground">All over Pakistan</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-muted/50 border border-border/50">
          <ShieldCheck size={16} className="text-primary" />
          <div>
            <p className="text-xs font-semibold text-foreground">Cash on Delivery</p>
            <p className="text-[10px] text-muted-foreground">No advance payment</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-muted/50 border border-border/50">
          <RotateCcw size={16} className="text-primary" />
          <div>
            <p className="text-xs font-semibold text-foreground">7-Day Returns</p>
            <p className="text-[10px] text-muted-foreground">Easy exchange policy</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-muted/50 border border-border/50">
          <ShieldCheck size={16} className="text-primary" />
          <div>
            <p className="text-xs font-semibold text-foreground">100% Original</p>
            <p className="text-[10px] text-muted-foreground">Guaranteed quality</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2 py-4 border-t border-border">
        <h3 className="text-sm font-semibold text-foreground">Description</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{productDescription}</p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        {/* Add to Cart */}
        <Button
          onClick={handleAddToCart}
          disabled={justAdded}
          className="w-full h-14 rounded-xl font-bold text-base transition-all duration-300"
          variant={justAdded ? "outline" : "default"}
        >
          {justAdded ? (
            <span className="flex items-center gap-2 text-primary">
              <Check size={18} /> Added to Bag!
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ShoppingBag size={18} />
              Add to Cart — {productPrice}
            </span>
          )}
        </Button>

        {/* WhatsApp Order Button */}
        <a
          href={`https://wa.me/${whatsappNumber}?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button
            className="w-full h-14 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-base shadow-[0_4px_20px_hsl(142_70%_45%/0.4)] hover:shadow-[0_8px_30px_hsl(142_70%_45%/0.5)] hover:-translate-y-0.5 transition-all duration-300"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Order via WhatsApp
          </Button>
        </a>

        <p className="text-xs text-center text-muted-foreground">
          💬 Order on WhatsApp or add to cart • Pay when your order arrives 🇵🇰
        </p>

        <div className="text-center px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-xs font-medium text-primary">🚚 Free delivery on orders above Rs. 3,000</p>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;
