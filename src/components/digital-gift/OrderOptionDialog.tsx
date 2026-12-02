// Step 1 of the digital order funnel (adapted from Ahmii Codes, in the Gen Z
// Storee theme): Your Name*, Email*, Country* (defaults to the visitor's
// detected/selected country), Phone (optional), Coupon code. Then two paths:
//   No Customization -> WhatsApp with a prefilled order message.
//   With Customization -> /order/customize (Step 2 of 3), draft auto-saved.
// Digital orders go via WhatsApp on the Gen Z Storee business number
// 03263820112 — never Ahmii's number. Prices are the visitor's regional
// price, exactly as listed (never recomputed).

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Check, Sparkles, Copy, MessageCircle } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type Product } from "@/lib/productStore";
import {
  COUNTRIES,
  countryName,
  digitalWhatsAppUrl,
  priceDisplayFor,
  saveDigitalOrderDraft,
  useRegion,
} from "@/lib/region";

interface OrderOptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
}

const OrderOptionDialog = ({ open, onOpenChange, product }: OrderOptionDialogProps) => {
  const navigate = useNavigate();
  const { countryCode, region } = useRegion();
  const price = priceDisplayFor(product, region);

  const [form, setForm] = useState({
    name: "",
    email: "",
    country: countryCode,
    phone: "",
    coupon: "",
  });
  const [couponNote, setCouponNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [openingWhatsApp, setOpeningWhatsApp] = useState(false);

  // Keep the country in step with the visitor's region while the dialog is open.
  useEffect(() => {
    if (open) setForm((prev) => ({ ...prev, country: countryCode }));
  }, [open, countryCode]);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  const canContinue = form.name.trim().length > 0 && emailOk && form.country.length > 0;
  const country = countryName(form.country);

  const orderSummary = [
    `Product: ${product.name}`,
    `Price: ${price.saleText} (50% OFF, regular ${price.regularText})`,
    `Customer Name: ${form.name}`,
    `Email: ${form.email}`,
    `Country: ${country}`,
    form.phone ? `Phone: ${form.phone}` : "",
    form.coupon ? `Coupon: ${form.coupon}` : "",
  ].filter(Boolean).join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable — the details are visible above to copy by hand.
    }
  };

  const handleApplyCoupon = () => {
    setCouponNote("No active coupon codes right now — message us on WhatsApp for today's offer.");
  };

  const buildWhatsAppMessage = (customized: boolean) => {
    const lines = [
      `Hi! I want to order "${product.name}"${customized ? " with customization" : " with no customization (as-is from the preview)"}.`,
      `*Customer Name:* ${form.name}`,
      `*Email:* ${form.email}`,
      `*Country:* ${country}`,
      `*Price:* ${price.saleText}`,
    ];
    if (form.phone.trim()) lines.push(`*Phone:* ${form.phone.trim()}`);
    return lines.join("\n");
  };

  const handleNoCustomization = () => {
    setOpeningWhatsApp(true);
    window.open(digitalWhatsAppUrl(buildWhatsAppMessage(false)), "_blank", "noopener,noreferrer");
    setTimeout(() => {
      setOpeningWhatsApp(false);
      onOpenChange(false);
    }, 800);
  };

  const handleCustomize = () => {
    saveDigitalOrderDraft({
      productId: product.id,
      productName: product.name,
      customerName: form.name.trim(),
      email: form.email.trim(),
      countryCode: form.country,
      country,
      phone: form.phone.trim() || undefined,
      coupon: form.coupon.trim() || undefined,
    });
    onOpenChange(false);
    navigate("/order/customize");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 rounded-2xl border-border bg-card overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <DialogTitle className="text-xl font-black text-foreground mb-1">
            Order {product.name}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mb-5">
            One-time payment — your personalised website, delivered as a live link on WhatsApp.
          </p>

          {/* Price — the visitor's regional price */}
          <div className="flex items-baseline justify-between rounded-xl bg-muted/40 border border-border/50 px-4 py-3 mb-5">
            <span className="text-sm font-semibold text-foreground">Template price</span>
            <span className="flex items-baseline gap-2">
              {price.regularText && (
                <span className="text-sm text-muted-foreground line-through">{price.regularText}</span>
              )}
              <span className="text-xl font-black text-primary">{price.saleText}</span>
              <span className="text-[11px] font-bold text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">50% OFF</span>
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="dg-name" className="text-sm text-foreground/80">Your Name *</Label>
              <Input id="dg-name" value={form.name} onChange={e => handleChange("name", e.target.value)} placeholder="Your name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
            </div>
            <div>
              <Label htmlFor="dg-email" className="text-sm text-foreground/80">Email Address *</Label>
              <Input id="dg-email" type="email" value={form.email} onChange={e => handleChange("email", e.target.value)} placeholder="your@email.com" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
              <p className="text-[11px] text-muted-foreground mt-1">Required for order tracking &amp; updates.</p>
            </div>
            <div>
              <Label htmlFor="dg-country" className="text-sm text-foreground/80">Country *</Label>
              <select
                id="dg-country"
                value={form.country}
                onChange={e => handleChange("country", e.target.value)}
                className="mt-1.5 flex h-11 w-full rounded-xl border border-border/50 bg-muted/30 px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {COUNTRIES.map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="dg-phone" className="text-sm text-foreground/80">Phone (optional)</Label>
              <Input id="dg-phone" type="tel" value={form.phone} onChange={e => handleChange("phone", e.target.value)} placeholder="+92 3XX XXXXXXX" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
            </div>
            <div>
              <Label htmlFor="dg-coupon" className="text-sm text-foreground/80">Coupon code</Label>
              <div className="flex gap-2 mt-1.5">
                <Input id="dg-coupon" value={form.coupon} onChange={e => handleChange("coupon", e.target.value)} placeholder="Enter code" className="rounded-xl bg-muted/30 border-border/50 h-11" />
                <Button variant="outline" disabled={!form.coupon.trim()} onClick={handleApplyCoupon} className="rounded-xl h-11 shrink-0">
                  Apply
                </Button>
              </div>
              {couponNote && <p className="text-[11px] text-muted-foreground mt-1.5">{couponNote}</p>}
            </div>
          </div>

          {/* Copy details */}
          <button
            onClick={handleCopy}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <Copy size={12} />
            {copied ? "Copied!" : "Copy all my order details"}
          </button>

          {/* Options — disabled until Name, Email and Country are filled */}
          <div className="mt-5 space-y-3">
            <button
              onClick={handleNoCustomization}
              disabled={!canContinue}
              className="w-full text-left p-4 rounded-xl border-2 border-border hover:border-green-500/50 bg-card hover:bg-muted/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/25 transition-colors">
                  <Check size={20} className="text-green-500" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">No Customization</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Get it exactly as shown in the preview — same design, colors, music &amp; layout. Opens WhatsApp to confirm.
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={handleCustomize}
              disabled={!canContinue}
              className="w-full text-left p-4 rounded-xl border-2 border-border hover:border-primary/50 bg-card hover:bg-muted/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/25 transition-colors">
                  <Sparkles size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">With Customization</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Personalize it with your names, photos, and message. The add-on is discussed and quoted with you on WhatsApp before we start.
                  </p>
                </div>
              </div>
            </button>
          </div>

          {openingWhatsApp && (
            <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-primary">
              <MessageCircle size={14} />
              Opening WhatsApp…
            </p>
          )}

          <p className="text-center text-xs text-muted-foreground mt-5">
            Price at the bottom is the same as above: <span className="font-bold text-foreground">{price.saleText}</span> — 50% OFF.
            Payment happens on WhatsApp after we confirm your order.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderOptionDialog;
