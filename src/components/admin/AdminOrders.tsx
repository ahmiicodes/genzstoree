import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ShoppingCart, Search, CheckCircle, Truck, Package, Clock, Archive, Eye, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, parsePriceToNumber } from "@/lib/productStore";
import { useToast } from "@/hooks/use-toast";
import AdminOrderDetail, { type DetailOrder, type DetailOrderItem } from "@/components/admin/AdminOrderDetail";
import { ORDER_STATUS_META, statusLabel, hoursSince } from "@/lib/adminWorkflow";

// Pakistan-only store: COD only, delivery via Markaz (3–5 days Pakistan).
// All money in PKR. GMV (customer paid) is NOT profit — Markaz keeps its
// base cost + built-in delivery/COD out of the COD cash;
// profit = selling price − Markaz cost − delivery fee − COD fee.
//
// Order lifecycle (see src/lib/adminWorkflow.ts):
//   pending -> confirmed -> markaz_placed -> shipped -> delivered
//   -> payout_received -> closed, plus cancelled / returned / refused.

interface Order extends DetailOrder {
  product_id: string | null;
  payment_status: string | null;
  fulfillment_status: string | null;
  shipping_total: number | null;
}

const STATUS_FILTERS = [
  "pending", "confirmed", "markaz_placed", "shipped", "delivered",
  "payout_received", "closed", "cancelled", "returned", "refused", "archived",
];

const AdminOrders = ({ initialStatusFilter, onGoToReturns }: { initialStatusFilter?: string; onGoToReturns?: () => void }) => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Order | null>(null);
  const [items, setItems] = useState<DetailOrderItem[]>([]);

  const [itemsByOrder, setItemsByOrder] = useState<Record<string, DetailOrderItem[]>>({});
  const [costByProduct, setCostByProduct] = useState<Map<string, number | null>>(new Map());
  const [feesByProduct, setFeesByProduct] = useState<Map<string, number>>(new Map());

  // Dashboard queues jump straight here with a status pre-selected.
  useEffect(() => {
    if (initialStatusFilter) setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  const fetchOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (data) setOrders(data as Order[]);
    try {
      const { data: itemsData } = await (supabase as any).from("order_items").select("*");
      if (Array.isArray(itemsData)) {
        const map: Record<string, DetailOrderItem[]> = {};
        (itemsData as (DetailOrderItem & { order_id: string })[]).forEach((it: any) => {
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

  const openOrder = async (o: Order) => {
    setViewing(o);
    const { data } = await (supabase as any).from("order_items").select("*").eq("order_id", o.id);
    if (data) setItems(data as DetailOrderItem[]);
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
        (o.markaz_order_id || "").toLowerCase().includes(q) ||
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

  const count = (s: string) => orders.filter(o => o.status === s).length;
  const summaryCards = [
    { status: "pending", icon: Clock, color: "text-orange-400", bg: "bg-orange-400/10" },
    { status: "confirmed", icon: CheckCircle, color: "text-blue-400", bg: "bg-blue-400/10" },
    { status: "markaz_placed", icon: Package, color: "text-cyan-400", bg: "bg-cyan-400/10" },
    { status: "shipped", icon: Truck, color: "text-purple-400", bg: "bg-purple-400/10" },
    { status: "delivered", icon: Package, color: "text-green-400", bg: "bg-green-400/10" },
    { status: "payout_received", icon: Wallet, color: "text-teal-400", bg: "bg-teal-400/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Orders</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {orders.filter(o => o.status !== "archived").length} active orders · Pakistan only · Cash on Delivery · fulfilled via Markaz
        </p>
      </div>

      {/* Pipeline summary cards — tap to filter */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {summaryCards.map(s => (
          <button
            key={s.status}
            onClick={() => setStatusFilter(s.status === statusFilter ? "all" : s.status)}
            className={`glass-card p-4 flex items-center gap-3 transition-all duration-200 ${statusFilter === s.status ? 'ring-2 ring-gold' : ''}`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.bg} ${s.color}`}>
              <s.icon className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-lg font-semibold text-foreground">{count(s.status)}</p>
              <p className="text-[10px] text-muted-foreground">{statusLabel(s.status)}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Search & filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by product, customer, phone, Markaz order ID…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {STATUS_FILTERS.map(s => (
              <SelectItem key={s} value={s}>{statusLabel(s)}</SelectItem>
            ))}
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
          <div className="w-28">Status</div>
          <div className="w-20">Actions</div>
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
                {o.status === "pending" && hoursSince(o.created_at) >= 4 && (
                  <span className="text-amber-400 font-medium"> · unconfirmed {hoursSince(o.created_at)}h — follow up</span>
                )}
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
              <span className="text-[10px] px-2 py-1 rounded-full font-medium bg-muted text-muted-foreground">{o.markaz_status || (o.markaz_order_id ? "placed" : "not placed")}</span>
            </div>
            <div className="w-24 hidden lg:block">
              <span className="text-[10px] px-2 py-1 rounded-full font-medium bg-muted text-muted-foreground">{o.payout_status || "pending"}</span>
            </div>
            <div className="w-28">
              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-medium ${ORDER_STATUS_META[o.status]?.badge || "bg-muted text-muted-foreground"}`}>
                {statusLabel(o.status)}
              </span>
            </div>
            <div className="w-20 flex items-center gap-1.5">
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
        Showing {filtered.length} of {orders.length} orders · Never place a Markaz order for an unconfirmed order — a refused parcel costs us the return delivery.
      </p>

      {/* Order detail: workflow, confirmation, timeline */}
      {viewing && (
        <AdminOrderDetail
          order={viewing}
          items={items}
          orderProfit={orderProfit(viewing)}
          onClose={() => setViewing(null)}
          onRefresh={fetchOrders}
          onGoToReturns={() => { setViewing(null); onGoToReturns?.(); }}
        />
      )}

      {/* Archive confirm */}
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
