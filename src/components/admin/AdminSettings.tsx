import { useState } from "react";
import { Store, MessageCircle, Truck, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

// Contact settings are editable here. They are kept in local state for now:
// there is no settings table in the database yet, so values reset on reload
// until a settings store is added — the defaults below are the live values
// that must appear on the storefront (support only, never for orders).
const DEFAULT_WHATSAPP = "03263820112";
const DEFAULT_WHATSAPP_LINK = "https://wa.me/923263820112";
const DEFAULT_EMAIL = "Supportgenz@gmail.com";

const AdminSettings = () => {
  const { toast } = useToast();
  const [whatsapp, setWhatsapp] = useState(DEFAULT_WHATSAPP);
  const [whatsappLink, setWhatsappLink] = useState(DEFAULT_WHATSAPP_LINK);
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [storeName, setStoreName] = useState("Gen Z Storee");

  const saveContact = () => {
    // TODO: persist to a settings table / site config once one exists.
    toast({
      title: "Contact details updated (this session)",
      description: "There is no settings table in the database yet, so these values are not saved permanently — wire them to site config before relying on them.",
    });
  };

  const settingsGroups = [
    {
      title: "Store Information",
      icon: Store,
      items: [
        { label: "Store Name", value: storeName },
        { label: "Currency", value: "PKR (Rs.)" },
        { label: "Country", value: "Pakistan" },
        { label: "Delivery", value: "Pakistan only · Cash on Delivery" },
      ],
    },
    {
      title: "Support (not for orders)",
      icon: MessageCircle,
      items: [
        { label: "Support Email", value: email },
        { label: "WhatsApp", value: `${whatsapp} (support only)` },
        { label: "Payment Method", value: "Cash on Delivery (COD)" },
        { label: "Order Confirmation", value: "Via website order + WhatsApp update" },
      ],
    },
    {
      title: "Security",
      icon: Shield,
      items: [
        { label: "Admin Access", value: "Email + Password" },
        { label: "Two Factor Auth", value: "Not configured" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Store configuration</p>
      </div>

      {/* Editable contact settings */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">Contact Settings</h3>
            <p className="text-xs text-muted-foreground">WhatsApp is for SUPPORT ONLY — orders come through the website into the admin panel.</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Store name</label>
            <Input value={storeName} onChange={(e) => setStoreName(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Support email</label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">WhatsApp number (support only)</label>
            <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">WhatsApp link</label>
            <Input value={whatsappLink} onChange={(e) => setWhatsappLink(e.target.value)} />
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button size="sm" onClick={saveContact}>Save contact settings</Button>
          <p className="text-[11px] text-muted-foreground">
            Live values: WhatsApp {DEFAULT_WHATSAPP} ({DEFAULT_WHATSAPP_LINK}) · {DEFAULT_EMAIL}
          </p>
        </div>
      </div>

      {/* Shipping policy — locked in 2026-12-01: built-in free delivery. */}
      <div className="glass-card p-6 space-y-3 border-amber-400/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/10 flex items-center justify-center text-amber-400">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">Shipping Policy — Free delivery (built in)</h3>
            <p className="text-xs text-muted-foreground">Free delivery across Pakistan — delivery and COD charges included in the listed price. No separate delivery charge at checkout. Cash on Delivery only.</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-border/30">
            <span className="text-muted-foreground">Delivery Area</span>
            <span className="text-foreground font-medium">All over Pakistan</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/30">
            <span className="text-muted-foreground">Delivery Time</span>
            <span className="text-foreground font-medium">3–5 business days (Markaz standard)</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border/30">
            <span className="text-muted-foreground">Couriers</span>
            <span className="text-foreground font-medium">TCS · Leopards · M&amp;P · PostEx</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-muted-foreground">Delivery fee (customer)</span>
            <span className="text-foreground font-medium">Free — included in price</span>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Markaz cost side (provisional, check live in the Markaz app per order): delivery ~Rs 165 + COD ~Rs 50 = ~Rs 215 per order. That comes out of profit, not out of the customer: profit = selling price − Markaz base − delivery − COD. A refused COD parcel can still cost delivery — see Records.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {settingsGroups.map(({ title, icon: Icon, items }) => (
          <div key={title} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-medium text-foreground">{title}</h3>
            </div>
            <div className="space-y-3">
              {items.map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm text-foreground font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminSettings;
