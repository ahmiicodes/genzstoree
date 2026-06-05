import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Phone, MapPin, Sparkles, Flame, ShieldCheck, Truck, Gift, ArrowLeft, Check, Mail, Globe2 } from "lucide-react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const COUNTRIES = [
  "United States","United Kingdom","Canada","Australia","Germany","France","Italy","Spain","Netherlands","Sweden","Ireland","Japan","South Korea","Singapore","UAE","Saudi Arabia","India","Pakistan","Bangladesh","Brazil","Mexico","South Africa","New Zealand","Other",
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
    email: "",
    phone: "",
    country: "United States",
    city: "",
    state: "",
    postal: "",
    address: "",
  });

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const { toast } = useToast();
  const isValid = form.name.trim() && form.phone.trim() && form.email.trim() && form.country && form.address.trim() && form.city.trim();

  const handleSubmit = async () => {
    if (!isValid || !product) return;
    const unit = Number(product.price.replace(/[^0-9.]/g, "")) || 0;
    const { data: order, error } = await ((supabase as any).from("orders")).insert({
      product_id: product.id,
      product_name: product.name,
      product_price: unit.toFixed(2),
      customer_name: form.name,
      customer_phone: form.phone,
      customer_email: form.email,
      country: form.country,
      currency: "USD",
      subtotal: unit,
      total: unit,
      shipping_total: 0,
      shipping_address: form,
      status: "pending",
      payment_status: "unpaid",
    }).select().single();
    if (error || !order) {
      toast({ title: "Could not place order", description: error?.message || "Try again", variant: "destructive" });
      return;
    }
    await ((supabase as any).from("order_items")).insert({
      order_id: order.id,
      product_id: product.id,
      product_name: product.name,
      product_image: product.image,
      unit_price: unit,
      quantity: 1,
      size: selectedSize || null,
      line_total: unit,
    });
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Place Your Order — Gen Z Store" description="Complete your order at Gen Z Store. Secure global checkout." noindex />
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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold mb-3">
                <Sparkles size={12} />
                LIMITED TIME OFFER
              </div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                🔥 Mega Sale is LIVE!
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
                      <span className="text-xs font-bold text-destructive">{product.discount_percent}% Discount Applied</span>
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
                    <Label htmlFor="email" className="text-sm text-foreground/80">Email *</Label>
                    <Input id="email" type="email" value={form.email} onChange={e => handleChange("email", e.target.value)} placeholder="you@example.com" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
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
                      <Input id="city" value={form.city} onChange={e => handleChange("city", e.target.value)} className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                    </div>
                    <div>
                      <Label htmlFor="state" className="text-sm text-foreground/80">State / Province</Label>
                      <Input id="state" value={form.state} onChange={e => handleChange("state", e.target.value)} className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="postal" className="text-sm text-foreground/80">Postal / ZIP code</Label>
                    <Input id="postal" value={form.postal} onChange={e => handleChange("postal", e.target.value)} className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="address" className="text-sm text-foreground/80">Full street address *</Label>
                    <Textarea id="address" value={form.address} onChange={e => handleChange("address", e.target.value)} placeholder="Street, building, apartment" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 min-h-[80px]" />
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {[
                  { icon: Globe2, label: "Worldwide shipping" },
                  { icon: ShieldCheck, label: "Buyer protection" },
                  { icon: Gift, label: "Best Deals" },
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
                className="w-full h-14 rounded-2xl font-black text-base bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 disabled:opacity-50"
              >
                Place Order
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">
                Secure global checkout — payment instructions emailed after order
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-black text-foreground mb-2">Order received</h3>
              <p className="text-muted-foreground mb-1">Thanks {form.name.split(" ")[0]}! We've recorded your order.</p>
              <p className="text-sm text-muted-foreground mb-6">A confirmation with payment instructions will arrive at <span className="font-semibold text-foreground">{form.email}</span> shortly.</p>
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
