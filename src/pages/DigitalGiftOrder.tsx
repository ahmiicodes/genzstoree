import { useState, useEffect } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { Phone, Sparkles, Flame, ShieldCheck, Gift, ArrowLeft, Check, Globe, Mail, Play } from "lucide-react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const DigitalGiftOrder = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = searchParams.get("product");
  const [product, setProduct] = useState<Product | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const isValid = form.name.trim() && form.phone.trim();

  const isFree = product && Number(product.price.replace(/[^0-9.]/g, "")) === 0;

  const handleSubmit = async () => {
    if (!isValid || !product) return;
    const unit = Number(product.price.replace(/[^0-9.]/g, "")) || 0;
    const { data: placed, error } = await ((supabase as any).rpc("place_order", {
      order_data: {
        product_id: product.id,
        product_name: `[DIGITAL] ${product.name}`,
        product_price: unit.toFixed(2),
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email || null,
        currency: "USD",
        subtotal: unit, total: unit, shipping_total: 0,
        shipping_address: { type: "digital", instructions: form.message || null },
        status: "pending",
        payment_status: "unpaid",
        notes: form.message || null,
      },
      items: [{
        product_id: product.id, product_name: product.name,
        product_image: product.image, unit_price: unit, quantity: 1, line_total: unit,
        customization: { type: "digital_gift", instructions: form.message || null },
      }],
    }));
    if (error || !placed) {
      toast({ title: "Could not place order", description: error?.message || "Try again", variant: "destructive" });
      return;
    }
    setOrderNumber(placed.order_number ?? null);
    setSubmitted(true);
  };

  // Extract YouTube video ID for embed
  const youtubeUrl = product?.videos?.[0] || "";
  const getYouTubeId = (url: string) => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([^&?#]+)/);
    return match ? match[1] : null;
  };
  const ytId = getYouTubeId(youtubeUrl);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Order Digital Gift — Gen Z Store" description="Order a custom digital gift website template. Personalized, beautiful, and delivered digitally." noindex />
      <Header />

      <main className="pt-4 pb-16">
        <div className="max-w-2xl mx-auto px-4">

          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft size={16} />
            Back to product
          </button>

          {/* Digital Gift Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 mb-6 p-6 text-white">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjEpIi8+PC9zdmc+')] opacity-50" />
            <div className="relative z-10 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-bold mb-3">
                <Sparkles size={12} />
                DIGITAL GIFT
              </div>
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                ✨ Custom Website Template
              </h2>
              <p className="text-sm opacity-90 mt-2">Personalized website delivered digitally in 24-48 hours!</p>
            </div>
            <Globe className="absolute -right-3 -top-3 w-20 h-20 opacity-10 rotate-12" />
            <Gift className="absolute -left-3 -bottom-3 w-16 h-16 opacity-10 -rotate-12" />
          </div>

          {/* Product Summary with Video */}
          {product && (() => {
            const salePriceNum = Number(product.price.replace(/[^0-9.]/g, ""));
            const originalPriceNum = product.original_price ? Number(product.original_price.replace(/[^0-9.]/g, "")) : salePriceNum;
            const savings = originalPriceNum - salePriceNum;
            return (
              <div className="rounded-2xl border border-border bg-card p-4 mb-6">
                {/* YouTube Preview */}
                {ytId && (
                  <div className="mb-4 rounded-xl overflow-hidden aspect-video">
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}`}
                      title={product.name}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                {youtubeUrl && (
                  <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-primary hover:underline mb-3">
                    <Play size={12} />
                    Watch full preview on YouTube
                  </a>
                )}
                <div className="flex gap-4 items-start">
                  {product.image && (
                    <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-border">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-primary font-semibold uppercase tracking-wider">{product.category}</p>
                    <h3 className="font-bold text-foreground text-sm leading-tight mt-0.5">{product.name}</h3>
                    <div className="flex items-baseline gap-2 mt-2">
                      {isFree ? (
                        <span className="text-xl font-black text-green-500">🎉 FREE</span>
                      ) : (
                        <>
                          <span className="text-xl font-black text-primary">{formatPrice(product.price)}</span>
                          {product.original_price && (
                            <span className="text-sm text-muted-foreground line-through">{formatPrice(product.original_price)}</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {product.discount_percent && savings > 0 && !isFree && (
                  <div className="mt-3 pt-3 border-t border-border/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Flame size={14} className="text-destructive" />
                      <span className="text-xs font-bold text-destructive">{product.discount_percent}% OFF Applied</span>
                    </div>
                    <span className="text-xs font-black text-green-600 dark:text-green-400 bg-green-500/10 px-2.5 py-1 rounded-lg">
                      You Save Rs. {savings.toLocaleString()}
                    </span>
                  </div>
                )}

                {/* Before You Order - from ahmiicodes */}
                <div className="mt-4 p-4 rounded-xl bg-muted/30 border border-border/50 space-y-3">
                  <h4 className="text-sm font-bold text-foreground flex items-center gap-2">📋 Before You Order</h4>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex gap-2">
                      <span className="text-green-500 mt-0.5">✅</span>
                      <p><span className="font-semibold text-foreground">This price = Website as-is (no changes)</span> — You get the exact same website shown in the video.</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-purple-500 mt-0.5">✨</span>
                      <p><span className="font-semibold text-foreground">Want changes? Fully customizable!</span> — Change colors, theme, photos, music or write a completely new letter. Extra cost depends on scope. Message us on email!</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-red-500 mt-0.5">🚫</span>
                      <p><span className="font-semibold text-foreground">No changes after deployment</span> — All changes are only allowed during the making process.</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {!submitted ? (
            <>
              {/* What You Get */}
              <div className="rounded-2xl border border-border bg-card p-5 mb-4">
                <h3 className="text-sm font-bold text-foreground mb-3">📦 What You Get</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {[
                    "Your personalized live website link",
                    "Custom text & love messages",
                    "Mobile-friendly responsive design",
                    "Free hosting included",
                    "24-48 hour delivery",
                  ].map(item => (
                    <li key={item} className="flex items-center gap-2">
                      <Check size={14} className="text-green-500 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact Details */}
              <div className="rounded-2xl border border-border bg-card p-6 mb-4">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Phone size={18} className="text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">Your Details</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-sm text-foreground/80">Your Name *</Label>
                    <Input id="name" value={form.name} onChange={e => handleChange("name", e.target.value)} placeholder="Your Name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm text-foreground/80">Phone (with country code) *</Label>
                    <Input id="phone" type="tel" value={form.phone} onChange={e => handleChange("phone", e.target.value)} placeholder="+1 555 000 0000" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm text-foreground/80">Email (Optional)</Label>
                    <Input id="email" type="email" value={form.email} onChange={e => handleChange("email", e.target.value)} placeholder="your@email.com" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                  <div>
                    <Label htmlFor="message" className="text-sm text-foreground/80">Special Instructions (Optional)</Label>
                    <Input id="message" value={form.message} onChange={e => handleChange("message", e.target.value)} placeholder="Any customization details or special requests" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-12" />
                  </div>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {[
                  { icon: Globe, label: "Digital Delivery" },
                  { icon: ShieldCheck, label: "Secure Payment" },
                  { icon: Gift, label: "Personalised For You" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/30 border border-border/40 text-center">
                    <Icon size={18} className="text-primary" />
                    <span className="text-[10px] font-semibold text-foreground/80 leading-tight">{label}</span>
                  </div>
                ))}
              </div>

              {/* Payment */}
              <div className="rounded-2xl border border-border bg-card p-5 mb-4">
                <h3 className="text-sm font-bold text-foreground mb-2">Payment</h3>
                <p className="text-xs text-muted-foreground">Secure payment instructions (card, bank transfer, Wise, PayPal) will be emailed to you within minutes of placing this order.</p>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={!isValid}
                className="w-full h-14 rounded-2xl font-black text-base bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 disabled:opacity-50"
              >
                {isFree ? "Get Free Template" : "Place Order"}
              </Button>
              <p className="text-xs text-center text-muted-foreground mt-3">
                Digital delivery — your website link arrives within 24-48 hours
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-black text-foreground mb-2">Order received</h3>
              <p className="text-muted-foreground mb-1">Thanks {form.name.split(" ")[0]}!</p>
              {orderNumber && (
                <p className="text-sm font-bold text-foreground mb-1">Order number: {orderNumber}</p>
              )}
              <p className="text-sm text-muted-foreground mb-6">We'll email payment instructions and deliver your custom website link within 24-48 hours. Please keep your order number for any questions about your order.</p>
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/category/digital-gifts">Browse More Templates</Link>
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DigitalGiftOrder;
