import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";
import { useCart } from "@/lib/cartStore";
import { Flame, Truck, ShieldCheck, RotateCcw, Clock, ShoppingBag, Check, Star } from "lucide-react";
import { toast } from "sonner";
import ProductDescription from "./ProductDescription";

const ProductInfo = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (productId) {
      getProductById(productId).then((p) => {
        setProduct(p);
        if (p?.sizes && p.sizes.length > 0) {
          setSelectedSize(p.sizes[0].size);
        }
      });
    }
  }, [productId]);

  const whatsappNumber = "923124027080";
  const productName = product?.name || "Product";
  const productPrice = formatPrice(product?.price) || "";
  const productCategory = product?.category || "Shop";
  const productDescription = product?.description || "High quality product available at Gen Z Store.";
  const originalPrice = product?.original_price ? formatPrice(product.original_price) : null;
  const discountPercent = product?.discount_percent;
  const message = encodeURIComponent(`Hi! I'd like to order:\n\nProduct: ${productName}\nPrice: ${productPrice}\n\nPlease share delivery details. I'll pay Secure global checkout.`);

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
    <div className="space-y-5">
      {/* Breadcrumb - desktop */}
      <div className="hidden lg:block">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to="/" className="text-muted-foreground hover:text-foreground">Home</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild><Link to={`/category/${productCategory.toLowerCase()}`} className="text-muted-foreground hover:text-foreground">{productCategory}</Link></BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage className="text-foreground font-medium">{productName}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Category & Title */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-primary font-semibold">{productCategory}</p>
        <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-foreground leading-tight">{productName}</h1>
      </div>

      {/* Price block */}
      <div className="space-y-3">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-2xl md:text-3xl font-bold text-foreground">{productPrice}</span>
          {originalPrice && (
            <span className="text-base text-muted-foreground line-through">{originalPrice}</span>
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

      {/* Short description */}
      <p className="text-sm text-foreground/70 leading-relaxed line-clamp-2">{productDescription}</p>

      {/* Size Selector */}
      {product?.sizes && product.sizes.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-foreground">Select Size</p>
            {selectedSize && (() => {
              const sizeInfo = product.sizes.find(s => s.size === selectedSize);
              const stockCount = sizeInfo?.stock ?? 0;
              return stockCount <= 5 && stockCount > 0 ? (
                <span className="text-[11px] font-semibold text-destructive">Only {stockCount} left!</span>
              ) : stockCount === 0 ? (
                <span className="text-[11px] font-semibold text-muted-foreground">Out of stock</span>
              ) : null;
            })()}
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => {
              const isOutOfStock = s.stock === 0;
              const isSelected = selectedSize === s.size;
              return (
                <button
                  key={s.size}
                  onClick={() => !isOutOfStock && setSelectedSize(s.size)}
                  disabled={isOutOfStock}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : isOutOfStock
                      ? "border-border/30 text-muted-foreground/40 line-through cursor-not-allowed bg-muted/20"
                      : "border-border hover:border-primary/50 text-foreground hover:bg-primary/5"
                  }`}
                >
                  {s.size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stock indicator for non-sized products */}
      {product?.stock !== null && product?.stock !== undefined && (!product?.sizes || product.sizes.length === 0) && (
        <div className="flex items-center gap-2">
          {product.stock > 0 ? (
            <span className="text-xs font-semibold text-primary">✓ In Stock ({product.stock} available)</span>
          ) : (
            <span className="text-xs font-semibold text-destructive">✕ Out of Stock</span>
          )}
        </div>
      )}

      {/* Trust badges - compact row (hidden for digital products) */}
      {product?.category !== "Digital Gifts" && (
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: Truck, title: "3-5 Days Delivery", sub: "All over" },
            { icon: ShieldCheck, title: "Secure global checkout", sub: "No advance payment" },
            { icon: RotateCcw, title: "7-Day Returns", sub: "Easy exchange" },
            { icon: ShieldCheck, title: "100% Original", sub: "Quality guaranteed" },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-muted/40 border border-border/40">
              <Icon size={15} className="text-primary flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-foreground leading-tight">{title}</p>
                <p className="text-[10px] text-muted-foreground">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3 pt-2">
        <Button
          onClick={handleAddToCart}
          disabled={justAdded}
          className="w-full h-13 rounded-xl font-bold text-base transition-all duration-300"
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

        <Button
          onClick={() => {
            const isDigital = product?.category === "Digital Gifts";
            const orderPath = isDigital ? "/order/digital" : "/order";
            navigate(`${orderPath}?product=${productId}${selectedSize ? `&size=${encodeURIComponent(selectedSize)}` : ''}`);
          }}
          className="w-full h-13 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-base shadow-[0_4px_20px_hsl(142_70%_45%/0.4)] hover:shadow-[0_8px_30px_hsl(142_70%_45%/0.5)] hover:-translate-y-0.5 transition-all duration-300 mt-3"
        >
          <Flame size={18} />
          🔥 Order Now — 50% OFF Sale!
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          💬 Order on WhatsApp or add to cart • Pay when your order arrives 🇵🇰
        </p>

        <div className="text-center px-3 py-2 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-xs font-medium text-primary">🚚 Free delivery on orders above Rs. 3,000</p>
        </div>
      </div>

      {/* Accordion description/details/delivery */}
      <ProductDescription />
    </div>
  );
};

export default ProductInfo;
