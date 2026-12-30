import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Phone, MapPin, Flame, ShieldCheck, Truck, Gift, ArrowLeft, Check, Banknote, MessageCircle } from "lucide-react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  getProductBySlugOrId,
  formatPKR,
  parsePriceToNumber,
  bundleUnitPrice,
  bundleTotal,
  bundleDiscountPct,
  bundleIsMarginSafe,
  costSnapshotFor,
  type Product,
} from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Physical products are Pakistan-only, Cash on Delivery only.
// WhatsApp is support-only — orders are placed on this website.
const COUNTRIES = ["Pakistan"];
const SUPPORT_WHATSAPP_URL = "https://wa.me/923263820112?text=Hi%20Gen%20Z%20Storee%20support%2C%20I%20need%20help%20with%20my%20order.";

const OrderForm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = searchParams.get("product");
  const selectedSize = searchParams.get("size") || "";
  const selectedColor = searchParams.get("color") || "";
  const bundleParam = searchParams.get("bundle");
  const initialTier: 1 | 2 | 3 = bundleParam === "2" ? 2 : bundleParam === "3" ? 3 : 1;
  const [product, setProduct] = useState<Product | null>(null);
  const [bundleTier, setBundleTier] = useState<1 | 2 | 3>(initialTier);
  const [submitted, setSubmitted] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    country: "Pakistan",
    city: "",
    area: "",
    state: "",
    postal: "",
    address: "",
    notes: "",
  });

  useEffect(() => {
    if (productId) {
      getProductBySlugOrId(productId).then(setProduct);
    }
  }, [productId]);

  // Guard the bundle param against a margin-unsafe tier once the product loads.
  useEffect(() => {
    if (product && (bundleTier === 2 || bundleTier === 3) && !bundleIsMarginSafe(product, bundleTier)) {
      setBundleTier(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const { toast } = useToast();
  const isValid = form.name.trim().length >= 2 && /^(\+92|0)3\d{9}$/.test(form.phone.trim()) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) && form.country === "Pakistan" && form.address.trim().length >= 10 && form.area.trim().length >= 2 && form.city.trim();

  const unit = product ? bundleUnitPrice(product, bundleTier) : 0;
  const total = product ? bundleTotal(product, bundleTier) : 0;

  const handleSubmit = async () => {
    if (!isValid || !product) return;
    const snapshot = costSnapshotFor(product, bundleTier);
    // One atomic call: the storefront uses the anon key, and anon may not
    // SELECT orders (customer data must stay private), so insert().select()
    // fails RLS. place_order() creates the order + items server-side and
    // returns only the new order's id / order number / total.
    const { data: placed, error } = await ((supabase as any).rpc("place_order", {
      order_data: {
        product_id: product.id,
        product_name: bundleTier > 1 ? `${product.name} — Buy ${bundleTier}` : product.name,
        product_price: total.toFixed(2),
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        country: form.country,
        currency: "PKR",
        subtotal: total,
        total,
        shipping_total: 0, // Built-in free delivery: delivery + COD included in the listed price, no separate charge.
        shipping_address: form,
        status: "pending",
        // COD: nothing is paid until the customer receives the order.
        payment_status: "unpaid",
        notes: form.notes || null,
      },
      items: [{
        product_id: product.id,
        product_name: product.name,
        product_image: product.image,
        unit_price: unit,
        quantity: bundleTier,
        size: selectedSize || null,
        customization: selectedColor ? { color: selectedColor } : null,
        line_total: total,
        ...snapshot,
      }],
    }));
    if (error || !placed) {
      toast({ title: "Could not place order", description: error?.message || "Try again", variant: "destructive" });
      return;
    }
    setOrderNumber(placed.order_number ?? null);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Place Your Order — Gen Z Storee" description="Complete your order at Gen Z Storee. Cash on Delivery across Pakistan, delivery in 3–5 days." noindex />
      <Header />

      <main className="pt-4 pb-16">
        <div className="max-w-2xl mx-auto px-4">

          {/* Back button */}
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft size={16} />
            Back to product
          </button>

          {/* Sale Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-accent mb-6 p-6 text-primary-foreground">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-50" />
            <div className="relative z-10 text-center">
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                Order with Cash on Delivery
              </h2>
              <p className="text-sm opacity-90 mt-2">Cash on Delivery across Pakistan • Delivery in 3–5 days • No advance payment</p>
            </div>
            <Flame className="absolute -right-3 -top-3 w-20 h-20 opacity-10 rotate-12" />
            <Gift className="absolute -left-3 -bottom-3 w-16 h-16 opacity-10 -rotate-12" />
          </div>

          {/* Product Summary Card */}
          {product && (() => {
            const salePriceNum = parsePriceToNumber(product.price);
            const originalPriceNum = product.original_price ? parsePriceToNumber(product.original_price) : salePriceNum;
            const savings = originalPriceNum - salePriceNum;
            return (
              <div className="rounded-2xl border border-border bg-card p-4 mb-6">
                <div className="flex gap-4 items-start">
                  {product.image && (
                    <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 border border-border">
                      <img src={product.image} alt={product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-primary font-semibold uppercase tracking-wider">{product.category}</p>
                    <h3 className="font-bold text-foreground text-sm leading-tight mt-0.5">{product.name}</h3>
                    {selectedSize && (
                      <p className="text-xs font-semibold text-foreground/70 mt-1">Size: <span className="text-primary">{selectedSize}</span></p>
                    )}
                    {selectedColor && (
                      <p className="text-xs font-semibold text-foreground/70 mt-1">Colour: <span className="text-primary">{selectedColor}</span></p>
                    )}
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-xl font-black text-primary">{formatPKR(unit)}</span>
                      {product.original_price && bundleTier === 1 && (
                        <span className="text-sm text-muted-foreground line-through">{formatPKR(product.original_price)}</span>
                      )}
                      {bundleTier > 1 && (
                        <span className="text-sm font-bold text-foreground">× {bundleTier} = {formatPKR(total)}</span>
                      )}
                    </div>
                  </div>
                </div>
                {/* Bundle selector */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {([1, 2, 3] as const).filter((tier) => tier === 1 || bundleDiscountPct(product, tier) > 0).map((tier) => {
                    const safe = tier === 1 ? true : bundleIsMarginSafe(product, tier);
                    const tierUnit = bundleUnitPrice(product, tier);
                    const tierTotal = bundleTotal(product, tier);
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => safe && setBundleTier(tier)}
                        disabled={!safe}
                        aria-pressed={bundleTier === tier}
                        className={`rounded-xl border-2 px-2 py-2.5 text-center transition-all ${
                          bundleTier === tier
                            ? "border-primary bg-primary/10"
                            : safe
                              ? "border-border hover:border-primary/50"
                              : "border-border/30 text-muted-foreground/50 cursor-not-allowed bg-muted/20"
                        }`}
                      >
                        <span className="block text-sm font-bold text-foreground">Buy {tier}</span>
                        {(tier === 2 || tier === 3) && (
                          <span className="block text-[10px] font-bold text-destructive">{bundleDiscountPct(product, tier)}% OFF</span>
                        )}
                        <span className="block text-xs font-semibold text-primary mt-0.5">{formatPKR(tierUnit)} each</span>
                        <span className="block text-[11px] text-muted-foreground">Total {formatPKR(tierTotal)}</span>
                        {!safe && <span className="block text-[10px] text-muted-foreground">Unavailable — below cost</span>}
                      </button>
                    );
                  })}
                </div>
                {/* Discount breakdown */}
                {product.discount_percent && savings > 0 && bundleTier === 1 && (
                  <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Flame size={14} className="text-destructive" />
                      <span className="text-xs font-bold text-destructive">{product.discount_percent}% Discount Applied</span>
                    </div>
                    <span className="text-xs font-black text-green-600 dark:text-green-400 bg-green-500/10 px-2.5 py-1 rounded-lg">
                      You Save {formatPKR(savings)}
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
                    <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={e => handleChange("phone", e.target.value)} placeholder="+92 3XX XXXXXXX" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm text-foreground/80">Email *</Label>
                    <Input id="email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={e => handleChange("email", e.target.value)} placeholder="you@example.com" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                </div>
              </div>

              {/* Address Details */}
              <div className="rounded-2xl border border-border bg-card p-6 mb-4">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <MapPin size={18} className="text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">Address Details — Pakistan only</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="country" className="text-sm text-foreground/80">Country *</Label>
                    <Select value={form.country} onValueChange={v => handleChange("country", v)}>
                      <SelectTrigger className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12">
                        <SelectValue placeholder="Country" />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {COUNTRIES.map(c => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="city" className="text-sm text-foreground/80">City *</Label>
                      <Input id="city" autoComplete="address-level2" value={form.city} onChange={e => handleChange("city", e.target.value)} className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-sm text-foreground/80">Province</Label>
                      <Input id="state" value={form.state} onChange={e => handleChange("state", e.target.value)} className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="postal" className="text-sm text-foreground/80">Postal code</Label>
                    <Input id="postal" value={form.postal} onChange={e => handleChange("postal", e.target.value)} className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                      <Label htmlFor="area" className="text-sm text-foreground/80">Area / sector *</Label>
                      <Input id="area" autoComplete="address-level3" value={form.area} onChange={e => handleChange("area", e.target.value)} placeholder="Area, sector or mohalla" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                    </div>
                    <div>
                    <Label htmlFor="address" className="text-sm text-foreground/80">Full street address *</Label>
                    <Textarea id="address" autoComplete="street-address" value={form.address} onChange={e => handleChange("address", e.target.value)} placeholder="Street, building, apartment" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 min-h-[80px]" />
                  </div>
                  <div>
                    <Label htmlFor="notes" className="text-sm text-foreground/80">Order notes (optional)</Label>
                    <Textarea id="notes" value={form.notes} onChange={e => handleChange("notes", e.target.value)} placeholder="Anything we should know? Colour choice, delivery instructions…" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 min-h-[60px]" />
                  </div>
                </div>
              </div>

              {/* Payment — COD only */}
              <div className="rounded-2xl border border-border bg-card p-6 mb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Banknote size={18} className="text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">Payment — Cash on Delivery</h2>
                </div>
                <p className="text-sm text-muted-foreground">Pay in cash when your order arrives. No advance payment, no card, no bank transfer. The price you see is the full price, including delivery across Pakistan. Delivery in 3–5 days, 7-day returns.</p>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {[
                  { icon: Banknote, label: "Cash on Delivery" },
                  { icon: ShieldCheck, label: "Buyer protection" },
                  { icon: Truck, label: "Delivery in 3–5 days across Pakistan" },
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
                disabled={!isValid || !product}
                className="w-full h-14 rounded-2xl font-black text-base bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 disabled:opacity-50"
              >
                Place Order — {formatPKR(total)} (Cash on Delivery)
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">
                Cash on Delivery across Pakistan — pay in cash when your order arrives.
              </p>
              <p className="text-xs text-center text-muted-foreground mt-2">
                Need help?{" "}
                <a href={SUPPORT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                  <MessageCircle size={12} /> WhatsApp support
                </a>{" "}
                — support only, orders are placed on this website.
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-black text-foreground mb-2">Order received</h3>
              <p className="text-muted-foreground mb-1">Thanks {form.name.split(" ")[0]}! We&apos;ve recorded your order.</p>
              {orderNumber && (
                <p className="text-sm font-bold text-foreground mb-1">Order number: {orderNumber}</p>
              )}
              <p className="text-sm text-muted-foreground mb-3">Total {formatPKR(total)} — pay in cash on delivery. Delivery in 3–5 days across Pakistan. Please keep your order number for any questions about your order.</p>
              {form.email.trim() ? (
                <p className="text-sm text-muted-foreground mb-3">A confirmation email is on its way to <span className="font-semibold text-foreground">{form.email}</span> — please reply to it: 1 to confirm, 2 to change the delivery address, 3 to cancel.</p>
              ) : (
                <p className="text-sm text-muted-foreground mb-3">We&apos;ll send you a confirmation message on WhatsApp — please reply 1 to confirm, 2 to change the delivery address, 3 to cancel.</p>
              )}
              <p className="text-sm text-muted-foreground mb-4">We only place your order with our supplier after you confirm it — please confirm within 12 hours. If we don&apos;t hear from you, we will NOT dispatch your order; we will send you a reminder.</p>
              <div className="text-left rounded-xl border border-border bg-card p-4 mb-6 text-sm">
                <p className="font-semibold text-foreground mb-1">Need to change or cancel?</p>
                <p className="text-muted-foreground">Message us on WhatsApp 0326 3820112 or email Supportgenz@gmail.com with your order number. Changes and cancellations are free before you confirm your order.</p>
              </div>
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
