import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Phone, MapPin, Sparkles, Flame, ShieldCheck, Truck, Gift, ArrowLeft, Check } from "lucide-react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";

const PAKISTAN_CITIES = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan",
  "Peshawar", "Quetta", "Sialkot", "Gujranwala", "Bahawalpur", "Sargodha",
  "Hyderabad", "Sukkur", "Abbottabad", "Mardan", "Sahiwal", "Okara",
  "Jhang", "Dera Ghazi Khan", "Gujrat", "Kasur", "Rahim Yar Khan",
  "Sheikhupura", "Chiniot", "Jhelum", "Wah Cantt", "Other"
];

const OrderForm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = searchParams.get("product");
  const selectedSize = searchParams.get("size") || "";
  const [product, setProduct] = useState<Product | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    altPhone: "",
    city: "",
    area: "",
    address: "",
    landmark: "",
  });

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const isValid = form.name.trim() && form.phone.trim() && form.city && form.address.trim();

  const handleSubmit = () => {
    if (!isValid || !product) return;

    const salePrice = formatPrice(product.price);
    const originalPrice = product.original_price ? formatPrice(product.original_price) : null;
    const discountPct = product.discount_percent || 0;

    // Calculate savings
    const salePriceNum = Number(product.price.replace(/[^0-9.]/g, ""));
    const originalPriceNum = product.original_price ? Number(product.original_price.replace(/[^0-9.]/g, "")) : salePriceNum;
    const savings = originalPriceNum - salePriceNum;

    const orderText =
      `---------------------------------------\n` +
      `       NEW ORDER - GEN Z STORE\n` +
      `---------------------------------------\n\n` +

      `PRODUCT DETAILS\n` +
      `  Product: ${product.name}\n` +
      (selectedSize ? `  Size: ${selectedSize}\n` : "") +
      `  Price: ${salePrice}\n` +
      (originalPrice
        ? `  Original: ${originalPrice}\n` +
          `  Discount: ${discountPct}% OFF (You Save PKR ${savings.toLocaleString()})\n`
        : "") +
      `\n` +

      `CUSTOMER DETAILS\n` +
      `  Name: ${form.name}\n` +
      `  Phone: ${form.phone}\n` +
      (form.altPhone ? `  Alt Phone: ${form.altPhone}\n` : "") +
      `\n` +

      `DELIVERY ADDRESS\n` +
      `  City: ${form.city}\n` +
      (form.area ? `  Area: ${form.area}\n` : "") +
      `  Address: ${form.address}\n` +
      (form.landmark ? `  Landmark: ${form.landmark}\n` : "") +
      `\n` +

      `PAYMENT: Cash on Delivery\n` +
      `---------------------------------------`;

    window.open(`https://wa.me/923124027080?text=${encodeURIComponent(orderText)}`, '_blank');
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Place Your Order — Gen Z Store" description="Complete your order at Gen Z Store. Cash on Delivery across Pakistan." noindex />
      <Header />

      <main className="pt-4 pb-16">
        <div className="max-w-2xl mx-auto px-4">

          {/* Back button */}
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft size={16} />
            Back to product
          </button>

          {/* Eid Sale Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-accent mb-6 p-6 text-primary-foreground">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-50" />
            <div className="relative z-10 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold mb-3">
                <Sparkles size={12} />
                LIMITED TIME OFFER
              </div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                🌙 Eid Special Sale is LIVE!
              </h2>
              <p className="text-sm opacity-90 mt-2">Extra discounts on all products • Hurry, stock is limited!</p>
            </div>
            <Flame className="absolute -right-3 -top-3 w-20 h-20 opacity-10 rotate-12" />
            <Gift className="absolute -left-3 -bottom-3 w-16 h-16 opacity-10 -rotate-12" />
          </div>

          {/* Product Summary Card */}
          {product && (() => {
            const salePriceNum = Number(product.price.replace(/[^0-9.]/g, ""));
            const originalPriceNum = product.original_price ? Number(product.original_price.replace(/[^0-9.]/g, "")) : salePriceNum;
            const savings = originalPriceNum - salePriceNum;
            return (
              <div className="rounded-2xl border border-border bg-card p-4 mb-6">
                <div className="flex gap-4 items-start">
                  {product.image && (
                    <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 border border-border">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-primary font-semibold uppercase tracking-wider">{product.category}</p>
                    <h3 className="font-bold text-foreground text-sm leading-tight mt-0.5">{product.name}</h3>
                    {selectedSize && (
                      <p className="text-xs font-semibold text-foreground/70 mt-1">Size: <span className="text-primary">{selectedSize}</span></p>
                    )}
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-xl font-black text-primary">{formatPrice(product.price)}</span>
                      {product.original_price && (
                        <span className="text-sm text-muted-foreground line-through">{formatPrice(product.original_price)}</span>
                      )}
                    </div>
                  </div>
                </div>
                {/* Discount breakdown */}
                {product.discount_percent && savings > 0 && (
                  <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Flame size={14} className="text-destructive" />
                      <span className="text-xs font-bold text-destructive">{product.discount_percent}% Eid Discount Applied</span>
                    </div>
                    <span className="text-xs font-black text-green-600 dark:text-green-400 bg-green-500/10 px-2.5 py-1 rounded-lg">
                      You Save Rs. {savings.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {!submitted ? (
            <>
              {/* Contact Details */}
              <div className="rounded-2xl border border-border bg-card p-6 mb-4">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone size={18} className="text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">Contact Details</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-sm text-foreground/80">Your Name *</Label>
                    <Input id="name" value={form.name} onChange={e => handleChange("name", e.target.value)} placeholder="Your Name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm text-foreground/80">Phone Number *</Label>
                    <Input id="phone" type="tel" value={form.phone} onChange={e => handleChange("phone", e.target.value)} placeholder="+92 3XX XXXXXXX" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="altPhone" className="text-sm text-foreground/80">Doosra Mobile Number (Optional)</Label>
                    <Input id="altPhone" type="tel" value={form.altPhone} onChange={e => handleChange("altPhone", e.target.value)} placeholder="Doosra Mobile Number (Optional)" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                </div>
              </div>

              {/* Address Details */}
              <div className="rounded-2xl border border-border bg-card p-6 mb-4">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin size={18} className="text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">Address Details</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="city" className="text-sm text-foreground/80">City *</Label>
                    <Select value={form.city} onValueChange={v => handleChange("city", v)}>
                      <SelectTrigger className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12">
                        <SelectValue placeholder="City" />
                      </SelectTrigger>
                      <SelectContent>
                        {PAKISTAN_CITIES.map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="area" className="text-sm text-foreground/80">Sector / Block / Area Name</Label>
                    <Input id="area" value={form.area} onChange={e => handleChange("area", e.target.value)} placeholder="Sector / Block / Area Name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="address" className="text-sm text-foreground/80">Full Address *</Label>
                    <Textarea id="address" value={form.address} onChange={e => handleChange("address", e.target.value)} placeholder="House #, Street #, Colony / Society Name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 min-h-[80px]" />
                  </div>
                  <div>
                    <Label htmlFor="landmark" className="text-sm text-foreground/80">Mashoor Jagah (Optional)</Label>
                    <Input id="landmark" value={form.landmark} onChange={e => handleChange("landmark", e.target.value)} placeholder="Mashoor Jagah (Optional)" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {[
                  { icon: Truck, label: "Free Delivery 3K+" },
                  { icon: ShieldCheck, label: "Cash on Delivery" },
                  { icon: Gift, label: "Eid Discounts" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/30 border border-border/40 text-center">
                    <Icon size={18} className="text-primary" />
                    <span className="text-[10px] font-semibold text-foreground/80 leading-tight">{label}</span>
                  </div>
                ))}
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={!isValid}
                className="w-full h-14 rounded-2xl font-black text-base bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white shadow-[0_6px_30px_hsl(142_70%_45%/0.5)] hover:shadow-[0_10px_40px_hsl(142_70%_45%/0.6)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Confirm Order via WhatsApp
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">
                💳 Cash on Delivery — Pay when your order arrives 🇵🇰
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-black text-foreground mb-2">Order Sent! 🎉</h3>
              <p className="text-muted-foreground mb-1">Your order details have been sent to WhatsApp.</p>
              <p className="text-sm text-muted-foreground mb-6">We'll confirm and ship within 24 hours. Payment: Cash on Delivery 🇵🇰</p>
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/">Continue Shopping</Link>
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderForm;
