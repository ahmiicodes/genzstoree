import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ShoppingCart, Search, CheckCircle, Truck, Package, Clock, Archive, Eye, MapPin, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, parsePriceToNumber } from "@/lib/productStore";

// Pakistan-only store: COD only, delivery via TCS, Leopards, M&P, PostEx.
// All money in PKR. GMV (customer paid) is NOT profit — Markaz keeps its
// base cost + built-in delivery/COD out of the COD cash;
// profit = selling price − Markaz cost − delivery fee − COD fee.
const PK_COURIERS = ["TCS", "Leopards", "M&P", "PostEx"];
import { useToast } from "@/hooks/use-toast";

interface Order {
  id: string;
  order_number: string | null;
  product_id: string | null;
  product_name: string;
  product_price: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  status: string;
  payment_status: string | null;
  fulfillment_status: string | null;
  tracking_number: string | null;
  tracking_carrier: string | null;
  country: string | null;
  shipping_address: any;
  subtotal: number | null;
  shipping_total: number | null;
  total: number | null;
  currency: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // PROVISIONAL — pending DB migration; read as any until it lands.
  markaz_order_id?: string | null;
  markaz_status?: string | null;
  cod_status?: string | null;
  cod_collected_at?: string | null;
  payout_status?: string | null;
  payout_method?: string | null;
  payout_received_at?: string | null;
  payout_reference?: string | null;
  return_status?: string | null;
}

interface OrderItem {
  id: string;
  product_name: string;
  product_image: string | null;
  unit_price: number;
  quantity: number;
  size: string | null;
  line_total: number;
  // PROVISIONAL — cost snapshot at order time, pending DB migration.
  markaz_serial?: string | null;
  unit_cost_pkr?: number | null;
  unit_price_pkr?: number | null;
  unit_profit_pkr?: number | null;
  bundle_tier?: number | null;
}

const AdminOrders = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [trackingDraft, setTrackingDraft] = useState({ number: "", carrier: "" });

  const [itemsByOrder, setItemsByOrder] = useState<Record<string, OrderItem[]>>({});
  const [costByProduct, setCostByProduct] = useState<Map<string, number | null>>(new Map());
  const [feesByProduct, setFeesByProduct] = useState<Map<string, number>>(new Map());

  const fetchOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (data) setOrders(data as Order[]);
    // order_items + product costs (for profit). Both are provisional until
    // the migration lands — a missing table/column must not break the page.
    try {
      const { data: itemsData } = await (supabase as any).from("order_items").select("*");
      if (Array.isArray(itemsData)) {
        const map: Record<string, OrderItem[]> = {};
        (itemsData as OrderItem[] & { order_id: string }[]).forEach((it: any) => {
          if (it.order_id) (map[it.order_id] = map[it.order_id] || []).push(it);
        });
        setItemsByOrder(map);
      }
    } catch { /* order_items table not yet migrated — profit falls back to product cost */ }
    try {
      const { data: prods } = await supabase.from("products").select("id,name,markaz_cost_pkr,delivery_fee_pkr,cod_fee_pkr");
      if (Array.isArray(prods)) {
        const m = new Map<string, number | null>();
        const f = new Map<string, number>();
        prods.forEach((pr: any) => {
          m.set(pr.id, pr.markaz_cost_pkr ?? null);
          m.set(pr.name, pr.markaz_cost_pkr ?? null);
          const fees = (pr.delivery_fee_pkr ?? 165) + (pr.cod_fee_pkr ?? 50);
          f.set(pr.id, fees);
          f.set(pr.name, fees);
        });
        setCostByProduct(m);
        setFeesByProduct(f);
      }
    } catch { /* products cost lookup unavailable */ }
  };

  const orderTotal = (o: Order) =>
    typeof o.total === "number" && o.total > 0 ? o.total : parsePriceToNumber(o.product_price);

  /** Profit for one order, or null when the Markaz cost is unknown.
   *  Never report unknown cost as 100% profit. */
  const orderProfit = (o: Order): number | null => {
    const items = itemsByOrder[o.id];
    if (items && items.length > 0) {
      if (items.some((it) => it.unit_profit_pkr === null || it.unit_profit_pkr === undefined)) return null;
      return items.reduce((sum, it) => sum + (it.unit_profit_pkr ?? 0) * it.quantity, 0);
    }
    const cost = (o.product_id && costByProduct.get(o.product_id)) ?? costByProduct.get(o.product_name);
    if (cost === null || cost === undefined) return null;
    const fees = (o.product_id && feesByProduct.get(o.product_id)) ?? feesByProduct.get(o.product_name) ?? 215;
    return orderTotal(o) - cost - fees; // legacy single-item orders: quantity 1, fees once per order
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("orders").update({ status, updated_at: new Date().toISOString() } as any).eq("id", id);
    toast({ title: `Order marked as ${status}` });
    fetchOrders();
  };

  const updatePayment = async (id: string, payment_status: string) => {
    await supabase.from("orders").update({ payment_status, updated_at: new Date().toISOString() } as any).eq("id", id);
    toast({ title: `Payment marked ${payment_status}` });
    fetchOrders();
  };

  const openOrder = async (o: Order) => {
    setViewing(o);
    setTrackingDraft({ number: o.tracking_number || "", carrier: o.tracking_carrier || "" });
    const { data } = await (supabase as any).from("order_items").select("*").eq("order_id", o.id);
    if (data) setItems(data as any);
  };

  const saveTracking = async () => {
    if (!viewing) return;
    await supabase
      .from("orders")
      .update({
        tracking_number: trackingDraft.number || null,
        tracking_carrier: trackingDraft.carrier || null,
        fulfillment_status: trackingDraft.number ? "shipped" : viewing.fulfillment_status,
        status: trackingDraft.number ? "shipped" : viewing.status,
        updated_at: new Date().toISOString(),
      } as any)
      .eq("id", viewing.id);
    toast({ title: "Tracking saved" });
    setViewing(null);
    fetchOrders();
  };

  const updateField = async (id: string, patch: Record<string, unknown>) => {
    await supabase.from("orders").update({ ...patch, updated_at: new Date().toISOString() } as any).eq("id", id);
    fetchOrders();
  };

  // Orders are NEVER hard-deleted: archiving keeps the customer, money and
  // Markaz trail auditable. Archived orders are hidden from the default list.
  const handleArchive = async (id: string) => {
    await updateField(id, { status: "archived" });
    toast({ title: "Order archived (not deleted)" });
    setDeleteConfirm(null);
    fetchOrders();
  };

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const q = search.toLowerCase();
      const matchSearch =
        o.product_name.toLowerCase().includes(q) ||
        (o.customer_name || "").toLowerCase().includes(q) ||
        (o.customer_email || "").toLowerCase().includes(q) ||
        (o.customer_phone || "").toLowerCase().includes(q) ||
        (o.tracking_number || "").toLowerCase().includes(q) ||
        (o.order_number || "").toLowerCase().includes(q) ||
        (o.country || "").toLowerCase().includes(q);
      // "all" hides archived orders; pick "Archived" in the filter to see them.
      const matchStatus =
        statusFilter === "all"
          ? o.status !== "archived"
          : o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, search, statusFilter]);

  const statusIcon = (s: string) => {
    switch (s) {
      case "pending": return <Clock className="w-3.5 h-3.5" />;
      case "confirmed": return <CheckCircle className="w-3.5 h-3.5" />;
      case "shipped": return <Truck className="w-3.5 h-3.5" />;
      case "delivered": return <Package className="w-3.5 h-3.5" />;
      default: return null;
    }
  };

  const statusColor = (s: string) => {
    switch (s) {
      case "pending": return "bg-orange-400/10 text-orange-400";
      case "confirmed": return "bg-blue-400/10 text-blue-400";
      case "shipped": return "bg-purple-400/10 text-purple-400";
      case "delivered": return "bg-green-400/10 text-green-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const pendingCount = orders.filter(o => o.status === "pending").length;
  const confirmedCount = orders.filter(o => o.status === "confirmed").length;
  const shippedCount = orders.filter(o => o.status === "shipped").length;
  const deliveredCount = orders.filter(o => o.status === "delivered").length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Orders</h2>
        <p className="text-sm text-muted-foreground mt-1">{orders.filter(o => o.status !== "archived").length} active orders · Pakistan only · Cash on Delivery · {PK_COURIERS.join(" / ")}</p>
      </div>

      {/* Status summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Pending", count: pendingCount, color: "text-orange-400", bg: "bg-orange-400/10", icon: Clock },
          { label: "Confirmed", count: confirmedCount, color: "text-blue-400", bg: "bg-blue-400/10", icon: CheckCircle },
          { label: "Shipped", count: shippedCount, color: "text-purple-400", bg: "bg-purple-400/10", icon: Truck },
          { label: "Delivered", count: deliveredCount, color: "text-green-400", bg: "bg-green-400/10", icon: Package },
        ].map(s => (
          <button
            key={s.label}
            onClick={() => setStatusFilter(s.label.toLowerCase() === statusFilter ? "all" : s.label.toLowerCase())}
            className={`glass-card p-4 flex items-center gap-3 transition-all duration-200 ${statusFilter === s.label.toLowerCase() ? 'ring-2 ring-gold' : ''}`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.bg} ${s.color}`}>
              <s.icon className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-lg font-semibold text-foreground">{s.count}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by product, customer, phone..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders list */}
      <div className="glass-card divide-y divide-border/50 overflow-hidden">
        <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
          <div className="flex-1">Product</div>
          <div className="w-32 hidden md:block">Customer</div>
          <div className="w-24 hidden md:block">Price</div>
          <div className="w-24 hidden lg:block">Profit</div>
          <div className="w-24 hidden lg:block">COD</div>
          <div className="w-24 hidden lg:block">Markaz</div>
          <div className="w-24 hidden lg:block">Payout</div>
          <div className="w-24">Status</div>
          <div className="w-36">Actions</div>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            {orders.length === 0 ? "No orders yet. Customer orders from checkout will appear here." : "No orders match your filters."}
          </div>
        )}
        {filtered.map(o => (
          <div key={o.id} className="flex items-center gap-4 p-3 hover:bg-muted/10 transition-colors">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {o.order_number || o.id.slice(0, 8)} · {o.product_name}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {new Date(o.created_at).toLocaleString()} {o.country ? `· ${o.country}` : ""}
              </p>
            </div>
            <div className="w-32 hidden md:block">
              <p className="text-xs text-foreground truncate">{o.customer_name || "—"}</p>
              <p className="text-[10px] text-muted-foreground truncate">{o.customer_email || o.customer_phone || "—"}</p>
            </div>
            <div className="w-24 hidden md:block text-sm font-medium text-foreground">
              {formatPKR(orderTotal(o))}
            </div>
            <div className="w-24 hidden lg:block text-sm text-foreground">
              {(() => { const pr = orderProfit(o); return pr === null ? <span className="text-xs text-muted-foreground">unknown</span> : formatPKR(pr); })()}
            </div>
            <div className="w-24 hidden lg:block">
              <span className="text-[10px] px-2 py-1 rounded-full font-medium bg-muted text-muted-foreground">{o.cod_status || o.payment_status || "pending"}</span>
            </div>
            <div className="w-24 hidden lg:block">
              <span className="text-[10px] px-2 py-1 rounded-full font-medium bg-muted text-muted-foreground">{o.markaz_status || "not placed"}</span>
            </div>
            <div className="w-24 hidden lg:block">
              <span className="text-[10px] px-2 py-1 rounded-full font-medium bg-muted text-muted-foreground">{o.payout_status || "pending"}</span>
            </div>
            <div className="w-24">
              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-medium ${statusColor(o.status)}`}>
                {statusIcon(o.status)} {o.status}
              </span>
            </div>
            <div className="w-44 flex items-center gap-1.5">
              <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                <SelectTrigger className="h-7 text-xs flex-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => openOrder(o)}
                aria-label="View order"
              >
                <Eye className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setDeleteConfirm(o.id)}
                aria-label="Archive order"
                title="Archive (orders are never deleted)"
              >
                <Archive className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Showing {filtered.length} of {orders.length} orders
      </p>

      {/* Order Detail Dialog */}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display">
                  Order {viewing.order_number || viewing.id.slice(0, 8)}
                </DialogTitle>
                <DialogDescription>
                  Placed {new Date(viewing.created_at).toLocaleString()}
                </DialogDescription>
              </DialogHeader>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="glass-card p-4 space-y-1">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">Customer</p>
                  <p className="font-medium text-foreground">{viewing.customer_name || "—"}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Mail className="w-3 h-3" />{viewing.customer_email || "—"}</p>
                  {viewing.customer_phone && <p className="text-xs text-muted-foreground">{viewing.customer_phone}</p>}
                </div>
                <div className="glass-card p-4 space-y-1">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1 flex items-center gap-1.5"><MapPin className="w-3 h-3" />Shipping</p>
                  {viewing.shipping_address ? (
                    <div className="text-xs text-muted-foreground space-y-0.5">
                      <p>{viewing.shipping_address.line1}</p>
                      {viewing.shipping_address.line2 && <p>{viewing.shipping_address.line2}</p>}
                      <p>{[viewing.shipping_address.city, viewing.shipping_address.state, viewing.shipping_address.postal_code].filter(Boolean).join(", ")}</p>
                      <p>{viewing.country}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No address on file</p>
                  )}
                </div>
              </div>

              <div className="glass-card p-4">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-3">Items</p>
                {items.length > 0 ? (
                  <div className="divide-y divide-border/40">
                    {items.map(it => (
                      <div key={it.id} className="flex items-center gap-3 py-2">
                        {it.product_image && <img src={it.product_image} alt="" className="w-10 h-10 rounded object-cover" />}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground truncate">{it.product_name}</p>
                          <p className="text-[10px] text-muted-foreground">Qty {it.quantity}{it.size ? ` · ${it.size}` : ""} · {formatPKR(it.unit_price_pkr ?? it.unit_price)} ea{it.unit_profit_pkr !== null && it.unit_profit_pkr !== undefined ? ` · profit ${formatPKR(it.unit_profit_pkr)}` : " · profit unknown"}{it.bundle_tier ? ` · Buy ${it.bundle_tier}` : ""}</p>
                        </div>
                        <p className="text-sm font-medium text-foreground">{formatPKR(it.line_total)}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">{viewing.product_name} — {viewing.product_price}</p>
                )}
                <div className="mt-3 pt-3 border-t border-border/50 space-y-1 text-xs">
                  <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatPKR(viewing.subtotal)}</span></div>
                  <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{formatPKR(viewing.shipping_total)}</span></div>
                  <div className="flex justify-between text-sm font-semibold text-foreground pt-1"><span>Total (GMV — customer paid)</span><span>{formatPKR(viewing.total ?? orderTotal(viewing))}</span></div>
                  <div className="flex justify-between text-muted-foreground"><span>Profit</span><span>{(() => { const pr = orderProfit(viewing); return pr === null ? "unknown — enter Markaz cost" : formatPKR(pr); })()}</span></div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1.5 block">Payment Status</label>
                  <Select value={viewing.payment_status || "unpaid"} onValueChange={(v) => updatePayment(viewing.id, v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unpaid">Unpaid</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1.5 block">Order Status</label>
                  <Select value={viewing.status} onValueChange={(v) => updateStatus(viewing.id, v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="glass-card p-4 space-y-3">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><Truck className="w-3 h-3" />Tracking</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Input
                    placeholder={`Carrier (e.g. ${PK_COURIERS.join(", ")})`}
                    value={trackingDraft.carrier}
                    onChange={e => setTrackingDraft({ ...trackingDraft, carrier: e.target.value })}
                  />
                  <Input
                    placeholder="Tracking number"
                    value={trackingDraft.number}
                    onChange={e => setTrackingDraft({ ...trackingDraft, number: e.target.value })}
                  />
                </div>
                <Button onClick={saveTracking} size="sm" className="w-full">Save tracking & mark shipped</Button>
              </div>

              <div className="glass-card p-4 space-y-3">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Markaz · COD · Payout (provisional — needs DB migration)</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">Markaz order ID</label>
                    <Input placeholder="Markaz order no." defaultValue={viewing.markaz_order_id || ""} onBlur={(e) => { if (e.target.value !== (viewing.markaz_order_id || "")) updateField(viewing.id, { markaz_order_id: e.target.value || null }); }} />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">Markaz status</label>
                    <Select value={viewing.markaz_status || "not_placed"} onValueChange={(v) => updateField(viewing.id, { markaz_status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="not_placed">Not placed</SelectItem>
                        <SelectItem value="placed">Placed on Markaz</SelectItem>
                        <SelectItem value="shipped">Shipped by Markaz</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="issue">Issue / returned</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">COD status</label>
                    <Select value={viewing.cod_status || "pending"} onValueChange={(v) => updateField(viewing.id, { cod_status: v, cod_collected_at: v === "collected" ? new Date().toISOString() : viewing.cod_collected_at })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="collected">Collected</SelectItem>
                        <SelectItem value="refused">Refused</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">Payout status</label>
                    <Select value={viewing.payout_status || "pending"} onValueChange={(v) => updateField(viewing.id, { payout_status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="not_applicable">Not applicable</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {viewing.return_status && <p className="text-xs text-muted-foreground">Return: {viewing.return_status}</p>}
              </div>

              {viewing.notes && (
                <div className="glass-card p-4">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">Customer Note</p>
                  <p className="text-xs text-foreground whitespace-pre-wrap">{viewing.notes}</p>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Archive Order</DialogTitle>
            <DialogDescription>Orders are never deleted — archiving hides this order from the default list but keeps the customer, money and Markaz trail for records.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="default" size="sm" onClick={() => deleteConfirm && handleArchive(deleteConfirm)}>Archive</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
