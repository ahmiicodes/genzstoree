import { useState } from "react";
import { Store, MessageCircle, Truck, Shield, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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
  const [purging, setPurging] = useState(false);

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
            <span className="text-foreground font-medium">PostEx · EasyShip · Dex (via Markaz)</span>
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

      {/* Data retention (Dec 2026 audit, M6): orders are anonymised after
          2 years, email bodies are wiped after 90 days (message id and
          status stay for audit), profiles only on a deletion request.
          The purge runs on demand from here; if a scheduled job is added
          later it calls the same function. */}
      <div className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-foreground">Data retention</h3>
            <p className="text-xs text-muted-foreground">
              Orders are anonymised after 2 years. Email message bodies are wiped after 90 days
              (the message id and delivery status stay for audit). Customer profiles are kept until
              a deletion request comes in — use Anonymise on the Customers page for that.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            disabled={purging}
            onClick={async () => {
              if (
                !window.confirm(
                  "Run the data retention purge now? Orders older than 2 years will be anonymised and email bodies older than 90 days will be wiped. This cannot be undone."
                )
              ) {
                return;
              }
              setPurging(true);
              const { data, error } = await supabase.rpc("purge_expired_data");
              setPurging(false);
              if (error) {
                toast({ title: "Purge failed", description: error.message, variant: "destructive" });
                return;
              }
              const r = data as { orders_anonymised?: number; order_returns_anonymised?: number; email_bodies_wiped?: number } | null;
              toast({
                title: "Retention purge done",
                description: `${r?.orders_anonymised ?? 0} order(s) anonymised, ${r?.email_bodies_wiped ?? 0} email bodies wiped, ${r?.order_returns_anonymised ?? 0} return(s) anonymised.`,
              });
            }}
          >
            {purging ? "Purging…" : "Run data retention purge"}
          </Button>
          <span className="text-[11px] text-muted-foreground">
            Safe to run any time — it only touches data past its retention period.
          </span>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
