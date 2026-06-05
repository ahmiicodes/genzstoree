import { useState, useEffect } from "react";
import { Minus, Plus, Check, Trash2, ShieldCheck, Truck, Lock, CreditCard } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CheckoutHeader from "../components/header/CheckoutHeader";
import Footer from "../components/footer/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCart } from "@/lib/cartStore";
import { formatPrice } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const COUNTRIES = [
  "United States","United Kingdom","Canada","Australia","Germany","France","Italy","Spain","Netherlands","Belgium","Sweden","Norway","Denmark","Finland","Ireland","Portugal","Switzerland","Austria","Poland","Czechia","Greece","Japan","South Korea","Singapore","Hong Kong","Malaysia","Indonesia","Philippines","Thailand","Vietnam","India","Pakistan","Bangladesh","Sri Lanka","Nepal","UAE","Saudi Arabia","Qatar","Kuwait","Bahrain","Oman","Turkey","South Africa","Nigeria","Kenya","Egypt","Morocco","Brazil","Mexico","Argentina","Chile","Colombia","New Zealand","Other",
];

const schema = z.object({
  fullName: z.string().trim().min(2,"Enter your full name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(5,"Enter a valid phone").max(40),
  line1: z.string().trim().min(3,"Enter your street address").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1,"Enter your city").max(80),
  state: z.string().trim().max(80).optional(),
  postal: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2,"Select a country").max(80),
});

const Checkout = () => {
  const { items, updateQuantity, removeItem, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ orderNumber: string } | null>(null);

  const [form, setForm] = useState({
    fullName: "", email: "", phone: "",
    line1: "", line2: "", city: "", state: "", postal: "", country: "United States",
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

  const shipping = subtotal > 50 ? 0 : subtotal === 0 ? 0 : 6.99;
  const total = subtotal + shipping;

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const placeOrder = async () => {
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({ title: "Please check your details", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    if (!items.length) return;
    setSubmitting(true);

    const { data: order, error } = await (supabase.from("orders") as any).insert({
      user_id: user?.id ?? null,
      product_name: items.length === 1 ? items[0].name : `${items.length} items`,
      product_price: total.toFixed(2),
      product_id: items.length === 1 ? items[0].id : null,
      customer_name: parsed.data.fullName,
      customer_phone: parsed.data.phone,
      customer_email: parsed.data.email,
      country: parsed.data.country,
      currency: "USD",
      subtotal,
      shipping_total: shipping,
      total,
      shipping_address: parsed.data,
      status: "pending",
      payment_status: "unpaid",
      fulfillment_status: "unfulfilled",
    }).select().single();

    if (error || !order) {
      console.error(error);
      toast({ title: "Could not place order", description: error?.message || "Try again", variant: "destructive" });
      setSubmitting(false);
      return;
    }

    const lineItems = items.map(it => ({
      order_id: order.id,
      product_id: it.id,
      product_name: it.name,
      product_image: it.image,
      unit_price: Number(String(it.price).replace(/[^0-9.]/g,"")) || 0,
      quantity: it.quantity,
      line_total: (Number(String(it.price).replace(/[^0-9.]/g,"")) || 0) * it.quantity,
    }));
    await ((supabase as any).from("order_items")).insert(lineItems);

    clearCart();
    setDone({ orderNumber: order.order_number || order.id.slice(0,8) });
    setSubmitting(false);
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background">
        <CheckoutHeader />
        <main className="max-w-2xl mx-auto px-6 py-20 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center mb-5">
            <Check className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Order received</h1>
          <p className="text-muted-foreground mb-1">Your order <span className="font-semibold text-foreground">#{done.orderNumber}</span> is confirmed.</p>
          <p className="text-sm text-muted-foreground mb-6">A confirmation email with payment instructions will arrive within minutes. Our team will reach out to finalize payment and shipping.</p>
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
      <CheckoutHeader />
      <main className="pt-6 pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Trust strip */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {[
              { icon: Lock, label: "Encrypted checkout" },
              { icon: ShieldCheck, label: "Buyer protection" },
              { icon: Truck, label: "Worldwide shipping" },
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
                    <Input value={form.email} onChange={e=>set("email",e.target.value)} placeholder="you@example.com" className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Full name *</Label>
                    <Input value={form.fullName} onChange={e=>set("fullName",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Phone *</Label>
                    <Input value={form.phone} onChange={e=>set("phone",e.target.value)} placeholder="+1 555 000 0000" className="mt-1 h-11 rounded-lg" />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-bold text-foreground mb-4">Shipping address</h2>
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
                    <Label className="text-xs text-muted-foreground">Postal / ZIP</Label>
                    <Input value={form.postal} onChange={e=>set("postal",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-xs text-muted-foreground">Address line 1 *</Label>
                    <Input value={form.line1} onChange={e=>set("line1",e.target.value)} placeholder="Street address" className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-xs text-muted-foreground">Address line 2</Label>
                    <Input value={form.line2} onChange={e=>set("line2",e.target.value)} placeholder="Apartment, suite, etc. (optional)" className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">City *</Label>
                    <Input value={form.city} onChange={e=>set("city",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">State / Province</Label>
                    <Input value={form.state} onChange={e=>set("state",e.target.value)} className="mt-1 h-11 rounded-lg" />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-bold text-foreground mb-4 flex items-center gap-2"><CreditCard size={16} className="text-primary"/> Payment</h2>
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
                  <p className="font-medium text-foreground">Card payment coming soon</p>
                  <p className="text-muted-foreground text-xs mt-1">Place your order now — our team will email you secure payment instructions (card / bank transfer / Wise) within minutes.</p>
                </div>
              </section>
            </div>

            {/* RIGHT: sticky summary */}
            <aside className="lg:col-span-1">
              <div className="rounded-2xl border border-border bg-card p-6 sticky top-6">
                <h2 className="text-base font-bold text-foreground mb-4">Order summary</h2>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3">
                      <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover"/> : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-primary font-bold mt-0.5">{formatPrice(item.price)}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Button variant="outline" size="sm" onClick={()=>updateQuantity(item.id,item.quantity-1)} className="h-6 w-6 p-0 rounded-md"><Minus className="h-3 w-3"/></Button>
                          <span className="text-[11px] font-semibold w-5 text-center">{item.quantity}</span>
                          <Button variant="outline" size="sm" onClick={()=>updateQuantity(item.id,item.quantity+1)} className="h-6 w-6 p-0 rounded-md"><Plus className="h-3 w-3"/></Button>
                          <button onClick={()=>removeItem(item.id)} className="ml-auto text-destructive/60 hover:text-destructive"><Trash2 size={12}/></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border mt-5 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="text-foreground">${subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="text-foreground">{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span></div>
                  <div className="flex justify-between text-base font-bold border-t border-border pt-3 mt-2"><span className="text-foreground">Total</span><span className="text-foreground">${total.toFixed(2)} USD</span></div>
                </div>
                <Button onClick={placeOrder} disabled={submitting} className="w-full h-12 rounded-xl mt-5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                  {submitting ? "Placing order..." : `Place order — $${total.toFixed(2)}`}
                </Button>
                <p className="text-[10px] text-center text-muted-foreground mt-3">By placing your order you agree to our <Link to="/terms-of-service" className="underline">Terms</Link> and <Link to="/privacy-policy" className="underline">Privacy Policy</Link>.</p>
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
