import { useState, useEffect } from "react";
import { Minus, Plus, Check, Trash2, ShieldCheck, Truck, Banknote } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CheckoutHeader from "../components/header/CheckoutHeader";
import Footer from "../components/footer/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart, cartItemUnitPrice, cartItemKey } from "@/lib/cartStore";
import { formatPKR, getProducts, costSnapshotFor, type Product } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import SEOHead from "../components/SEOHead";

// Physical products are Pakistan-only. Digital Gifts are ordered separately
// (global, via WhatsApp) and never go through this checkout.
const COUNTRIES = ["Pakistan"];

const schema = z.object({
  fullName: z.string().trim().min(2,"Enter your full name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().regex(/^(\+92|0)3\d{9}$/,"Enter a valid Pakistan mobile number"),
  line1: z.string().trim().min(10,"Enter your full street address").max(200),
  area: z.string().trim().min(2,"Enter your area / sector").max(120),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1,"Enter your city").max(80),
  state: z.string().trim().max(80).optional(),
  postal: z.string().trim().max(20).optional(),
  country: z.string().refine(v => v === "Pakistan", { message: "Delivery is available in Pakistan only" }),
});

const Checkout = () => {
  const { items, updateQuantity, removeItem, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [done, setDone] = useState<{ orderNumber: string; email: string | null } | null>(null);

  const [form, setForm] = useState({
    fullName: "", email: "", phone: "",
    line1: "", line2: "", area: "", city: "", state: "", postal: "", country: "Pakistan",
  });

  // Auto-fill from profile when logged in
  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (!data) return;
      setForm(f => ({
        ...f,
        fullName: f.fullName || (data as any).full_name || "",
        phone: f.phone || (data as any).phone || "",
        line1: f.line1 || (data as any).address || "",
        city: f.city || (data as any).city || "",
        email: f.email || user.email || "",
      }));
    });
  }, [user]);

  // Built-in free delivery: delivery + COD charges are included in the listed
  // price, so no separate delivery charge is added at checkout (shipping = 0).
  // The Markaz delivery (~Rs 165) + COD (~Rs 50) fees are deducted from profit
  // in the admin, not charged to the customer here. Cash on Delivery only.
  const shipping = 0;
  const total = subtotal + shipping;

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const placeOrder = async () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const e: Record<string,string> = {};
      parsed.error.issues.forEach(i => { e[String(i.path[0])] = i.message; });
      setErrors(e);
      toast({ title: "Please check your details", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    setErrors({});
    if (!items.length) return;
    setSubmitting(true);

    // Cost snapshot per line, so profit never depends on a price/cost that
    // later changes. Requires the order_items snapshot columns (see report).
    let productsById = new Map<string, Product>();
    try {
      const all = await getProducts();
      productsById = new Map(all.map(p => [p.id, p]));
    } catch {
      productsById = new Map();
    }
    const lineItems = items.map(it => {
      const tier = (it.bundle_tier ?? 1) as 1 | 2 | 3;
      const unitPrice = cartItemUnitPrice(it);
      const product = productsById.get(it.id);
      const snapshot = product
        ? costSnapshotFor(product, tier)
        : {
            product_id: it.id,
            markaz_serial: null,
            unit_cost_pkr: null,
            unit_price_pkr: unitPrice,
            unit_profit_pkr: null,
            bundle_tier: tier,
          };
      return {
        product_id: it.id,
        product_name: it.name,
        product_image: it.image,
        unit_price: unitPrice,
        quantity: it.quantity,
        customization: it.color ? { color: it.color } : null,
        line_total: unitPrice * it.quantity,
        ...snapshot,
      };
    });

    // One atomic call — see OrderForm: anon may not SELECT orders, so
    // insert().select() fails RLS. place_order() creates order + items
    // server-side and returns only id / order number / total.
    const { data: placed, error } = await (supabase as any).rpc("place_order", {
      order_data: {
        user_id: user?.id ?? null,
        product_name: items.length === 1 ? items[0].name : `${items.length} items`,
        product_price: total.toFixed(2),
        product_id: items.length === 1 ? items[0].id : null,
        customer_name: parsed.data.fullName,
        customer_phone: parsed.data.phone,
        customer_email: parsed.data.email,
        country: parsed.data.country,
        currency: "PKR",
        subtotal,
        shipping_total: shipping,
        total,
        shipping_address: parsed.data,
        status: "pending",
        // COD: nothing is paid until the customer receives the order.
        payment_status: "unpaid",
        fulfillment_status: "unfulfilled",
      },
      items: lineItems,
    });
    if (error || !placed) {
      console.error(error);
      toast({ title: "Could not place order", description: error?.message || "Try again", variant: "destructive" });
      setSubmitting(false);
      return;
    }

    clearCart();
    setDone({ orderNumber: placed.order_number || placed.id.slice(0, 8), email: parsed.data.email || null });
    setSubmitting(false);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Checkout — Gen Z Storee" description="Complete your order at Gen Z Storee. Cash on Delivery across Pakistan, delivery in 3–5 days." noindex />
        <CheckoutHeader />
        <main className="max-w-2xl mx-auto px-6 py-20 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center mb-5">
            <Check className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Order received</h1>
          <p className="text-muted-foreground mb-1">Your order <span className="font-semibold text-foreground">#{done.orderNumber}</span> is received — it is not confirmed yet.</p>
          {done.email ? (
            <p className="text-sm text-muted-foreground mb-3">A confirmation email is on its way to <span className="font-semibold text-foreground">{done.email}</span> — please reply to it: 1 to confirm, 2 to change the delivery address, 3 to cancel.</p>
          ) : (
            <p className="text-sm text-muted-foreground mb-3">We&apos;ll send you a confirmation message on WhatsApp — please reply 1 to confirm, 2 to change the delivery address, 3 to cancel.</p>
          )}
          <p className="text-sm text-muted-foreground mb-3">Pay in cash when your order arrives — no advance payment needed. Delivery in 3–5 days across Pakistan. We only place your order with our supplier after you confirm it — please confirm within 12 hours. If we don&apos;t hear from you, we will NOT dispatch your order; we will send you a reminder.</p>
          <div className="text-left rounded-xl border border-border bg-card p-4 mb-6 text-sm">
            <p className="font-semibold text-foreground mb-1">Need to change or cancel?</p>
            <p className="text-muted-foreground">Message us on WhatsApp 0326 3820112 or email Supportgenz@gmail.com with your order number. Changes and cancellations are free before you confirm your order.</p>
          </div>
          <div className="flex gap-3 justify-center">
            <Button asChild variant="outline" className="rounded-xl"><Link to="/">Continue shopping</Link></Button>
            {user && <Button asChild className="rounded-xl"><Link to="/account">View order</Link></Button>}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Checkout — Gen Z Storee" description="Complete your order at Gen Z Storee. Cash on Delivery across Pakistan, delivery in 3–5 days." noindex />
        <CheckoutHeader />
        <main className="max-w-2xl mx-auto px-6 py-20 text-center">
          <p className="text-muted-foreground mb-4">Your cart is empty</p>
          <Button asChild variant="outline" className="rounded-xl"><Link to="/category/shop">Browse products</Link></Button>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Checkout — Gen Z Storee" description="Complete your order at Gen Z Storee. Cash on Delivery across Pakistan, delivery in 3–5 days." noindex />
      <CheckoutHeader />
      <main className="pt-6 pb-16">
        <div className="container">
          {/* Trust strip */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {[
              { icon: Banknote, label: "Cash on Delivery" },
              { icon: ShieldCheck, label: "Buyer protection" },
              { icon: Truck, label: "Delivery across Pakistan in 3–5 days" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-muted/30 border border-border/50 text-xs text-muted-foreground">
                <Icon size={14} className="text-primary" /><span className="hidden sm:inline">{label}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT: form */}
            <div className="lg:col-span-2 space-y-6">
              <section className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-bold text-foreground mb-4">Contact information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <Label className="text-xs text-muted-foreground">Email *</Label>
                    <Input type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} value={form.email} onChange={e=>set("email",e.target.value)} placeholder="you@example.com" className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Full name *</Label>
                    <Input autoComplete="name" aria-invalid={!!errors.fullName} value={form.fullName} onChange={e=>set("fullName",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Phone *</Label>
                    <Input type="tel" autoComplete="tel" inputMode="tel" aria-invalid={!!errors.phone} value={form.phone} onChange={e=>set("phone",e.target.value)} placeholder="+92 3XX XXXXXXX" className="mt-1 h-11 rounded-lg" />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-bold text-foreground mb-4">Delivery address — Pakistan only</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Country / Region *</Label>
                    <Select value={form.country} onValueChange={v=>set("country",v)}>
                      <SelectTrigger className="mt-1 h-11 rounded-lg"><SelectValue /></SelectTrigger>
                      <SelectContent className="max-h-72">
                        {COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Postal code</Label>
                    <Input value={form.postal} onChange={e=>set("postal",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-xs text-muted-foreground">Full street address *</Label>
                    <Input autoComplete="street-address" aria-invalid={!!errors.line1} value={form.line1} onChange={e=>set("line1",e.target.value)} placeholder="House / street / block — full address" className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-xs text-muted-foreground">Landmark (optional)</Label>
                    <Input value={form.line2} onChange={e=>set("line2",e.target.value)} placeholder="Apartment, suite, etc. (optional)" className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Area / sector *</Label>
                    <Input autoComplete="address-level3" aria-invalid={!!errors.area} value={form.area} onChange={e=>set("area",e.target.value)} placeholder="Area, sector or mohalla" className="mt-1 h-11 rounded-lg" />
                    {errors.area && <p className="text-xs text-destructive mt-1">{errors.area}</p>}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">City *</Label>
                    <Input autoComplete="address-level2" aria-invalid={!!errors.city} value={form.city} onChange={e=>set("city",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Province</Label>
                    <Input value={form.state} onChange={e=>set("state",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                </div>
                {Object.values(errors)[0] && <p className="text-xs text-destructive mt-3" role="alert">{Object.values(errors)[0]}</p>}
                <p className="text-xs text-muted-foreground mt-3">Delivery in 3–5 days across Pakistan. 7-day returns.</p>
              </section>

              <section className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-bold text-foreground mb-4 flex items-center gap-2"><Banknote size={16} className="text-primary"/> Payment — Cash on Delivery only</h2>
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
                  <p className="font-medium text-foreground">Pay in cash when your order arrives</p>
                  <p className="text-muted-foreground text-xs mt-1">No advance payment, no card, no bank transfer. Pay the courier in cash on delivery.</p>
                </div>
              </section>
            </div>

            {/* RIGHT: sticky summary */}
            <aside className="lg:col-span-1">
              <div className="rounded-2xl border border-border bg-card p-6 sticky top-6">
                <h2 className="text-base font-bold text-foreground mb-4">Order summary</h2>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {items.map(item => (
                    <div key={cartItemKey(item)} className="flex gap-3">
                      <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        {item.image ? <img src={item.image} alt={item.name} referrerPolicy="no-referrer" className="w-full h-full object-cover"/> : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{item.name}</p>
                        {(item.bundle_tier ?? 1) > 1 && (
                          <p className="text-xs font-semibold text-primary">Buy {item.bundle_tier} bundle</p>
                        )}
                        {item.color && (
                          <p className="text-xs font-semibold text-foreground/70">Colour: {item.color}</p>
                        )}
                        <p className="text-xs text-primary font-bold mt-0.5">{formatPKR(cartItemUnitPrice(item))} each</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Button variant="outline" size="sm" onClick={()=>updateQuantity(item.id,item.quantity-1,item.bundle_tier,item.color)} className="h-6 w-6 p-0 rounded-md"><Minus className="h-3 w-3"/></Button>
                          <span className="text-xs font-semibold w-5 text-center">{item.quantity}</span>
                          <Button variant="outline" size="sm" onClick={()=>updateQuantity(item.id,item.quantity+1,item.bundle_tier,item.color)} className="h-6 w-6 p-0 rounded-md"><Plus className="h-3 w-3"/></Button>
                          <button onClick={()=>removeItem(item.id,item.bundle_tier,item.color)} className="ml-auto text-destructive/60 hover:text-destructive"><Trash2 size={12}/></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border mt-5 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="text-foreground">{formatPKR(subtotal)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="text-foreground">Included in price</span></div>
                  <div className="flex justify-between text-base font-bold border-t border-border pt-3 mt-2"><span className="text-foreground">Total (PKR)</span><span className="text-foreground">{formatPKR(total)}</span></div>
                </div>
                <Button onClick={placeOrder} disabled={submitting} className="w-full h-12 rounded-xl mt-5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                  {submitting ? "Placing order..." : `Place order — ${formatPKR(total)} (COD)`}
                </Button>
                <p className="text-xs text-center text-muted-foreground mt-3">Cash on Delivery across Pakistan. By placing your order you agree to our <Link to="/terms-of-service" className="underline">Terms</Link> and <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.</p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
