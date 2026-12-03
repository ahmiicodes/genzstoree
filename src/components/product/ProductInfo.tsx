import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import {
  getProductBySlugOrId,
  formatPKR,
  parsePriceToNumber,
  bundleUnitPrice,
  bundleTotal,
  bundleDiscountPct,
  bundleIsMarginSafe,
  type Product,
} from "@/lib/productStore";
import { useCart } from "@/lib/cartStore";
import { Flame, Truck, ShieldCheck, RotateCcw, ShoppingBag, Check, Star, Banknote, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import ProductDescription from "./ProductDescription";

// WhatsApp is support-only. Orders go through the website into the admin panel.
const SUPPORT_WHATSAPP_URL = "https://wa.me/923263820112?text=Hi%20Gen%20Z%20Storee%20support%2C%20I%20have%20a%20question%20about%20a%20product.";

interface ProductInfoProps {
  bundleTier?: 1 | 2 | 3;
  onBundleTierChange?: (tier: 1 | 2 | 3) => void;
}

const ProductInfo = ({ bundleTier: controlledTier, onBundleTierChange }: ProductInfoProps) => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  // Swatch dots for the colour buttons.
  const colorHex: Record<string, string> = { Blue: "#2563eb", Black: "#171717", Brown: "#7c4a21", Maroon: "#7f1d1d", Mustard: "#d9a404" };
  const [internalTier, setInternalTier] = useState<1 | 2 | 3>(1);
  const bundleTier = controlledTier ?? internalTier;
  const setBundleTier = (tier: 1 | 2 | 3) => {
    setInternalTier(tier);
    onBundleTierChange?.(tier);
  };
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (productId) {
      getProductBySlugOrId(productId).then((p) => {
        setProduct(p);
        if (p?.sizes && p.sizes.length > 0) {
          setSelectedSize(p.sizes[0].size);
        }
        if (p?.colors && p.colors.length > 0) {
          setSelectedColor(p.colors[0]);
        }
      });
    }
  }, [productId]);

  const isDigital = product?.category === "Digital Gifts";
  const productName = product?.name || "Product";
  const productCategory = product?.category || "Shop";
  const productDescription = product?.description || "High quality product available at Gen Z Storee.";
  const originalPrice = product?.original_price ? formatPKR(product.original_price) : null;
  const discountPercent = product?.discount_percent;

  // Bundle pricing (physical products only). Tier 1 is the single-item price.
  const sellingPrice = product ? parsePriceToNumber(product.price) : 0;
  const unitPrice = product && !isDigital ? bundleUnitPrice(product, bundleTier) : sellingPrice;
  const productPrice = formatPKR(unitPrice);
  const bundleTotalPrice = product && !isDigital ? bundleTotal(product, bundleTier) : sellingPrice;
  const bundleSaving = product && !isDigital
    ? Math.max(0, sellingPrice * bundleTier - bundleTotalPrice)
    : 0;

  // Stock — the verified Markaz quantity when we have it, else the stored stock.
  // A low-stock note shows only when stock is genuinely low (< 100 units).
  const stockQty = product ? (product.markaz_stock_qty ?? product.stock) : null;
  const isLowStock = stockQty !== null && stockQty !== undefined && stockQty > 0 && stockQty < 100;

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image || "",
      category: product.category,
      bundle_tier: isDigital ? 1 : bundleTier,
      unit_price_override: isDigital ? undefined : unitPrice,
      color: isDigital ? undefined : (selectedColor || undefined),
    });
    setJustAdded(true);
    toast.success("Added to bag!", { description: isDigital ? product.name : `${product.name} — Buy ${bundleTier}` });
    setTimeout(() => setJustAdded(false), 2000);
  };

  const handleOrderNow = () => {
    if (!product) return;
    // Digital products are ordered from their own page (DigitalGiftDetail
    // renders the WhatsApp funnel); /order/digital no longer exists.
    const orderPath = isDigital ? `/product/${product.slug || product.id}` : "/order";
    const params = new URLSearchParams({ product: product.id });
    if (selectedSize) params.set("size", selectedSize);
    if (selectedColor) params.set("color", selectedColor);
    if (!isDigital && bundleTier > 1) params.set("bundle", String(bundleTier));
    navigate(`${orderPath}?${params.toString()}`);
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
          {originalPrice && bundleTier === 1 && (
            <span className="text-base text-muted-foreground line-through">{originalPrice}</span>
          )}
          {discountPercent && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold bg-destructive text-destructive-foreground rounded-lg">
              <Flame size={12} />
              {discountPercent}% OFF
            </span>
          )}
        </div>
        {!isDigital && product && bundleTier > 1 && (
          <p className="text-sm font-semibold text-foreground">
            Total for Buy {bundleTier}: <span className="text-primary">{formatPKR(bundleTotalPrice)}</span>
            {bundleSaving > 0 && (
              <span className="text-green-600 dark:text-green-400 ml-2">You save {formatPKR(bundleSaving)}</span>
            )}
          </p>
        )}
      </div>

      {/* Short description */}
      <p className="text-sm text-foreground/70 leading-relaxed line-clamp-2">{productDescription}</p>

      {/* Bundle selector — physical products only */}
      {!isDigital && product && (
        <div className="space-y-3">
          <p className="text-sm font-bold text-foreground">Bundle &amp; Save — Cash on Delivery</p>
          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 3] as const).filter((tier) => tier === 1 || bundleDiscountPct(product, tier) > 0).map((tier) => {
              const safe = tier === 1 ? true : bundleIsMarginSafe(product, tier);
              const tierUnit = bundleUnitPrice(product, tier);
              const tierTotal = bundleTotal(product, tier);
              const tierSaving = Math.max(0, sellingPrice * tier - tierTotal);
              const isSelected = bundleTier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => safe && setBundleTier(tier)}
                  disabled={!safe}
                  aria-pressed={isSelected}
                  className={`rounded-xl border-2 px-2 py-3 text-center transition-all duration-200 ${
                    isSelected
                      ? "border-primary bg-primary/10 text-foreground"
                      : safe
                        ? "border-border hover:border-primary/50 text-foreground"
                        : "border-border/30 text-muted-foreground/50 cursor-not-allowed bg-muted/20"
                  }`}
                >
                  <span className="block text-sm font-bold">Buy {tier}</span>
                  {(tier === 2 || tier === 3) && (
                    <span className="block text-[10px] font-bold text-destructive mt-0.5">
                      {bundleDiscountPct(product, tier)}% OFF
                    </span>
                  )}
                  <span className="block text-xs font-semibold text-primary mt-1">{formatPKR(tierUnit)} each</span>
                  <span className="block text-[11px] text-muted-foreground mt-0.5">
                    Total {formatPKR(tierTotal)}
                  </span>
                  {tier > 1 && tierSaving > 0 && (
                    <span className="block text-[10px] font-semibold text-green-600 dark:text-green-400">
                      Save {formatPKR(tierSaving)}
                    </span>
                  )}
                  {!safe && (
                    <span className="block text-[10px] font-semibold text-muted-foreground mt-0.5">
                      Unavailable — below cost
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Bundle price is per item. Pay in cash when your order arrives — no advance payment.
          </p>
        </div>
      )}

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

      {/* Colour Selector */}
      {product?.colors && product.colors.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-bold text-foreground">Select Colour</p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => {
              const isSelected = selectedColor === c;
              return (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/50 text-foreground hover:bg-primary/5"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                    style={{ backgroundColor: colorHex[c] || "#888888" }}
                  />
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stock — a low-stock note only when stock is genuinely low.
          Otherwise a plain In Stock. Never invent scarcity. */}
      {product && (!product.sizes || product.sizes.length === 0) && stockQty !== null && stockQty !== undefined && (
        <div className="flex items-center gap-2">
          {stockQty <= 0 ? (
            <span className="text-xs font-semibold text-destructive">✕ Out of Stock</span>
          ) : isLowStock ? (
            <span className="text-xs font-semibold text-destructive">Only {stockQty} left in stock — order soon</span>
          ) : (
            <span className="text-xs font-semibold text-primary">✓ In Stock</span>
          )}
        </div>
      )}

      {/* Trust badges - compact row (hidden for digital products) */}
      {product?.category !== "Digital Gifts" && (
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: Truck, title: "Delivery Included", sub: "In the listed price · 3–5 days" },
            { icon: Banknote, title: "Cash on Delivery", sub: "No advance payment" },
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

      {/* Action Buttons — Order Now is the primary action. This is a COD
          store, so the CTA says so and carries the total for the chosen tier. */}
      <div className="space-y-3 pt-2">
        <Button
          onClick={handleOrderNow}
          className="w-full h-13 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-base shadow-[0_4px_20px_hsl(142_70%_45%/0.4)] hover:shadow-[0_8px_30px_hsl(142_70%_45%/0.5)] hover:-translate-y-0.5 transition-all duration-300"
        >
          <Flame size={18} />
          {isDigital ? "Order Now" : `Order Now — Cash on Delivery · ${formatPKR(bundleTotalPrice)}`}
        </Button>

        {!isDigital && bundleTier > 1 && bundleSaving > 0 && (
          <p className="text-xs text-center font-semibold text-green-600 dark:text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
            You save {formatPKR(bundleSaving)} with Buy {bundleTier} — total {formatPKR(bundleTotalPrice)}, pay in cash on delivery.
          </p>
        )}

        <Button
          onClick={handleAddToCart}
          disabled={justAdded}
          className="w-full h-13 rounded-xl font-bold text-base transition-all duration-300"
          variant="outline"
        >
          {justAdded ? (
            <span className="flex items-center gap-2 text-primary">
              <Check size={18} /> Added to Bag!
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <ShoppingBag size={18} />
              Add to Cart — {productPrice}
              {!isDigital && bundleTier > 1 ? ` × ${bundleTier}` : ""}
            </span>
          )}
        </Button>

        {!isDigital && (
          <p className="text-xs text-center text-muted-foreground">
            Pay in cash when your order arrives • Delivery across Pakistan in 3–5 days • 7-day easy returns
          </p>
        )}
        <p className="text-xs text-center text-muted-foreground">
          Questions?{" "}
          <a
            href={SUPPORT_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <MessageCircle size={12} /> WhatsApp support
          </a>{" "}
          — support only, orders are placed on this website.
        </p>
      </div>

      {/* Accordion description/details/delivery */}
      <ProductDescription />
    </div>
  );
};

export default ProductInfo;
