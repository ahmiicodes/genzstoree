import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, parsePriceToNumber, builtInFeesPkr, DEFAULT_DELIVERY_FEE_PKR, DEFAULT_COD_FEE_PKR, type Product } from "@/lib/productStore";

// Records: full money trail for the Pakistan COD reseller model.
// GMV = customer-paid cash. Markaz payable = Markaz base costs + built-in delivery/COD fees.
// Net profit = GMV − payable, computed ONLY over orders whose cost is known.
// Orders with unknown cost are shown as "unknown", never as 100% profit.
//
// Data source: the orders table + order_items cost snapshots (provisional
// until the DB migration lands — missing tables/columns degrade gracefully
// to a product-cost lookup, then to "unknown").

interface RecordOrder {
  id: string;
  order_number?: string | null;
  product_id: string | null;
  product_name: string;
  product_price: string;
  customer_name: string | null;
  customer_phone: string | null;
  status: string;
  total?: number | null;
  created_at: string;
  markaz_status?: string | null;
  cod_status?: string | null;
  cod_collected_at?: string | null;
  payout_status?: string | null;
  payout_method?: string | null;
  payout_received_at?: string | null;
  payout_reference?: string | null;
}

interface RecordItem {
  order_id: string;
  quantity: number;
  unit_profit_pkr?: number | null;
  unit_cost_pkr?: number | null;
  delivery_fee_pkr?: number | null;
  cod_fee_pkr?: number | null;
  line_total: number;
}

type Range = "today" | "week" | "month" | "all";

const RANGE_LABELS: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "all", label: "All" },
];

function rangeStart(range: Range): Date | null {
  const now = new Date();
  if (range === "today") return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === "week") {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  if (range === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
  return null;
}

interface AdminRecordsProps {
  products: Product[];
  /** "records" = full totals + daily breakdown. "payouts" = payout-focused table. */
  mode?: "records" | "payouts";
}

interface RecordReturn {
  created_at: string;
  profit_reversed_pkr?: number | null;
  return_delivery_cost_pkr?: number | null;
}

const AdminRecords = ({ products, mode = "records" }: AdminRecordsProps) => {
  const [orders, setOrders] = useState<RecordOrder[]>([]);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, RecordItem[]>>({});
  const [range, setRange] = useState<Range>("month");
  const [loading, setLoading] = useState(true);
  const [returns, setReturns] = useState<RecordReturn[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (data) setOrders(data as RecordOrder[]);
      try {
        const { data: itemsData } = await (supabase as any).from("order_items").select("*");
        if (Array.isArray(itemsData)) {
          const map: Record<string, RecordItem[]> = {};
          itemsData.forEach((it: any) => {
            if (it.order_id) (map[it.order_id] = map[it.order_id] || []).push(it);
          });
          setItemsByOrder(map);
        }
      } catch { /* order_items not yet migrated */ }
      try {
        const { data: retData } = await (supabase as any).from("order_returns").select("created_at,profit_reversed_pkr,return_delivery_cost_pkr");
        if (Array.isArray(retData)) setReturns(retData as RecordReturn[]);
      } catch { /* returns table not yet migrated */ }
      setLoading(false);
    };
    load();
  }, []);

  const costByProduct = useMemo(() => {
    const m = new Map<string, number | null>();
    const fees = new Map<string, number>();
    const delivery = new Map<string, number>();
    const cod = new Map<string, number>();
    products.forEach((p) => {
      m.set(p.id, p.markaz_cost_pkr ?? null);
      m.set(p.name, p.markaz_cost_pkr ?? null);
      fees.set(p.id, builtInFeesPkr(p));
      fees.set(p.name, builtInFeesPkr(p));
      delivery.set(p.id, p.delivery_fee_pkr ?? DEFAULT_DELIVERY_FEE_PKR);
      delivery.set(p.name, p.delivery_fee_pkr ?? DEFAULT_DELIVERY_FEE_PKR);
      cod.set(p.id, p.cod_fee_pkr ?? DEFAULT_COD_FEE_PKR);
      cod.set(p.name, p.cod_fee_pkr ?? DEFAULT_COD_FEE_PKR);
    });
    return { costs: m, fees, delivery, cod };
  }, [products]);

  const feesFor = (o: RecordOrder): number =>
    (o.product_id && costByProduct.fees.get(o.product_id)) ??
    costByProduct.fees.get(o.product_name) ??
    (DEFAULT_DELIVERY_FEE_PKR + DEFAULT_COD_FEE_PKR);

  const deliveryFeeFor = (o: RecordOrder): number =>
    (o.product_id && costByProduct.delivery.get(o.product_id)) ??
    costByProduct.delivery.get(o.product_name) ??
    DEFAULT_DELIVERY_FEE_PKR;

  const codFeeFor = (o: RecordOrder): number =>
    (o.product_id && costByProduct.cod.get(o.product_id)) ??
    costByProduct.cod.get(o.product_name) ??
    DEFAULT_COD_FEE_PKR;

  const orderTotal = (o: RecordOrder) =>
    typeof o.total === "number" && o.total > 0 ? o.total : parsePriceToNumber(o.product_price);

  const orderProfit = (o: RecordOrder): number | null => {
    const items = itemsByOrder[o.id];
    if (items && items.length > 0) {
      if (items.some((it) => it.unit_profit_pkr === null || it.unit_profit_pkr === undefined)) return null;
      return items.reduce((s, it) => s + (it.unit_profit_pkr ?? 0) * it.quantity, 0);
    }
    const cost = (o.product_id && costByProduct.costs.get(o.product_id)) ?? costByProduct.costs.get(o.product_name);
    if (cost === null || cost === undefined) return null;
    return orderTotal(o) - cost - feesFor(o); // legacy single-item orders: quantity 1, fees once per order
  };

  const orderCost = (o: RecordOrder): number | null => {
    const items = itemsByOrder[o.id];
    if (items && items.length > 0) {
      if (items.some((it) => it.unit_cost_pkr === null || it.unit_cost_pkr === undefined)) return null;
      // Payable per line = base cost + delivery + COD (snapshot fees if stored, else provisional defaults).
      return items.reduce((s, it) => s + ((it.unit_cost_pkr ?? 0) + (it.delivery_fee_pkr ?? DEFAULT_DELIVERY_FEE_PKR) + (it.cod_fee_pkr ?? DEFAULT_COD_FEE_PKR)) * it.quantity, 0);
    }
    const cost = (o.product_id && costByProduct.costs.get(o.product_id)) ?? costByProduct.costs.get(o.product_name);
    if (cost === null || cost === undefined) return null;
    return cost + feesFor(o);
  };

  const filtered = useMemo(() => {
    const start = rangeStart(range);
    const list = orders.filter((o) => o.status !== "archived" && o.status !== "cancelled");
    if (!start) return list;
    return list.filter((o) => new Date(o.created_at) >= start);
  }, [orders, range]);

  const totals = useMemo(() => {
    const withCost = filtered.filter((o) => orderCost(o) !== null);
    const gmv = filtered.reduce((s, o) => s + orderTotal(o), 0);
    const payable = withCost.reduce((s, o) => s + (orderCost(o) ?? 0), 0);
    const knownGmv = withCost.reduce((s, o) => s + orderTotal(o), 0);
    const profit = knownGmv - payable;
    const codCollected = filtered
      .filter((o) => o.cod_status === "collected")
      .reduce((s, o) => s + orderTotal(o), 0);
    const payoutReceived = filtered
      .filter((o) => o.payout_status === "received")
      .reduce((s, o) => s + (orderProfit(o) ?? 0), 0);
    const payoutPending = filtered
      .filter((o) => (o.payout_status ?? "pending") === "pending" && orderProfit(o) !== null)
      .reduce((s, o) => s + (orderProfit(o) ?? 0), 0);
    // Profit reversed on returns in this range — a return is never just a
    // message, it takes the profit back.
    const start = rangeStart(range);
    const returnsInRange = returns.filter((r) => !start || new Date(r.created_at) >= start);
    const profitReversed = returnsInRange.reduce((s, r) => s + (r.profit_reversed_pkr ?? 0), 0);
    const returnCosts = returnsInRange.reduce((s, r) => s + (r.return_delivery_cost_pkr ?? 0), 0);
    // Delivery / refusal rates: of the orders that actually reached Markaz
    // (placed, shipped, delivered, refused or returned), how many were
    // delivered and how many were refused at the door.
    const placed = filtered.filter((o) =>
      ["markaz_placed", "shipped", "delivered", "payout_received", "closed", "refused", "returned"].includes(o.status) ||
      (o.markaz_status && o.markaz_status !== "not_placed")
    );
    const deliveredCount = placed.filter((o) => ["delivered", "payout_received", "closed"].includes(o.status)).length;
    const refusedCount = placed.filter((o) => o.status === "refused").length;
    const deliveryRate = placed.length > 0 ? Math.round((deliveredCount / placed.length) * 1000) / 10 : null;
    const refusalRate = placed.length > 0 ? Math.round((refusedCount / placed.length) * 1000) / 10 : null;
    const marginPctOverall = knownGmv > 0 ? Math.round(((profit - profitReversed) / knownGmv) * 1000) / 10 : null;
    return {
      gmv, payable, profit: profit - profitReversed,
      unknownCost: filtered.length - withCost.length,
      orders: filtered.length,
      codCollected, payoutReceived, payoutPending,
      hasKnownProfit: withCost.length > 0,
      profitReversed, returnCosts,
      placedCount: placed.length, deliveredCount, refusedCount,
      deliveryRate, refusalRate, marginPctOverall,
    };
  }, [filtered, itemsByOrder, costByProduct, returns, range]);

  const byDay = useMemo(() => {
    const m = new Map<string, { gmv: number; profit: number | null; orders: number; unknown: number }>();
    filtered.forEach((o) => {
      const key = o.created_at.slice(0, 10);
      const cur = m.get(key) || { gmv: 0, profit: null as number | null, orders: 0, unknown: 0 };
      cur.gmv += orderTotal(o);
      const pr = orderProfit(o);
      if (pr === null) cur.unknown += 1;
      else cur.profit = (cur.profit ?? 0) + pr;
      cur.orders += 1;
      m.set(key, cur);
    });
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered, itemsByOrder, costByProduct]);

  // Profit per product — the report that matters for a reseller: which
  // products actually earn, and at what margin. Unknown cost is shown,
  // never counted as 100% profit.
  const byProduct = useMemo(() => {
    const m = new Map<string, { name: string; orders: number; gmv: number; profit: number | null; unknown: number }>();
    filtered.forEach((o) => {
      const cur = m.get(o.product_name) || { name: o.product_name, orders: 0, gmv: 0, profit: null as number | null, unknown: 0 };
      cur.orders += 1;
      cur.gmv += orderTotal(o);
      const pr = orderProfit(o);
      if (pr === null) cur.unknown += 1;
      else cur.profit = (cur.profit ?? 0) + pr;
      m.set(o.product_name, cur);
    });
    return [...m.values()].sort((a, b) => (b.profit ?? -1) - (a.profit ?? -1));
  }, [filtered, itemsByOrder, costByProduct]);

  // Profit per month.
  const byMonth = useMemo(() => {
    const m = new Map<string, { gmv: number; profit: number | null; orders: number; unknown: number }>();
    filtered.forEach((o) => {
      const key = o.created_at.slice(0, 7);
      const cur = m.get(key) || { gmv: 0, profit: null as number | null, orders: 0, unknown: 0 };
      cur.gmv += orderTotal(o);
      const pr = orderProfit(o);
      if (pr === null) cur.unknown += 1;
      else cur.profit = (cur.profit ?? 0) + pr;
      cur.orders += 1;
      m.set(key, cur);
    });
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered, itemsByOrder, costByProduct]);

  const exportCsv = () => {
    const header = "date,order_number,customer,phone,product,gmv_pkr,markaz_cost_pkr,delivery_fee_pkr,cod_fee_pkr,profit_pkr,margin_pct,cod_status,markaz_status,payout_status,status";
    const rows = filtered.map((o) => {
      const cost = orderCost(o);
      const pr = orderProfit(o);
      const esc = (v: string | null | undefined) => `"${(v || "").replace(/"/g, '""')}"`;
      const margin = pr !== null && orderTotal(o) > 0 ? Math.round((pr / orderTotal(o)) * 1000) / 10 : "";
      return [
        o.created_at.slice(0, 10), esc(o.order_number || o.id.slice(0, 8)), esc(o.customer_name),
        esc(o.customer_phone), esc(o.product_name), orderTotal(o),
        cost === null ? "" : cost - feesFor(o), deliveryFeeFor(o), codFeeFor(o), pr === null ? "" : pr, margin,
        o.cod_status || "", o.markaz_status || "", o.payout_status || "", o.status,
      ].join(",");
    });
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `genzstore-records-${range}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cards = [
    { label: "GMV (customer paid)", value: formatPKR(totals.gmv), sub: `${totals.orders} orders` },
    { label: "Markaz payable", value: formatPKR(totals.payable), sub: totals.unknownCost > 0 ? `Cost unknown for ${totals.unknownCost} order(s)` : "All costs known" },
    { label: "Net profit", value: totals.hasKnownProfit ? formatPKR(totals.profit) : "Unknown", sub: totals.profitReversed > 0 ? `After ${formatPKR(totals.profitReversed)} profit reversed on returns` : totals.unknownCost > 0 ? `Excludes ${totals.unknownCost} order(s) with unknown cost` : "GMV − payable (incl. delivery + COD)" },
    { label: "Overall margin", value: totals.marginPctOverall === null ? "—" : `${totals.marginPctOverall}%`, sub: "Net profit ÷ GMV (cost-known orders)" },
    { label: "Delivery rate", value: totals.deliveryRate === null ? "—" : `${totals.deliveryRate}%`, sub: `${totals.deliveredCount} of ${totals.placedCount} orders that reached Markaz delivered` },
    { label: "Refusal rate", value: totals.refusalRate === null ? "—" : `${totals.refusalRate}%`, sub: `${totals.refusedCount} of ${totals.placedCount} orders refused at the door` },
    { label: "COD collected", value: formatPKR(totals.codCollected), sub: "Marked collected" },
    { label: "Payouts received", value: formatPKR(totals.payoutReceived), sub: "Profit received" },
    { label: "Payouts pending", value: formatPKR(totals.payoutPending), sub: "Profit awaiting payout" },
    { label: "Profit reversed on returns", value: formatPKR(totals.profitReversed), sub: totals.returnCosts > 0 ? `Plus ${formatPKR(totals.returnCosts)} return delivery cost` : "No return delivery cost recorded" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-2xl font-display font-semibold text-foreground">
            {mode === "payouts" ? "Payouts" : "Records"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === "payouts"
              ? "What Markaz owes us from COD — expected profit per order and payout status."
              : "Every order, every rupee: GMV, Markaz payable and net profit. Cancelled and archived orders are excluded."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv} className="gap-1.5">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {RANGE_LABELS.map((r) => (
          <Button key={r.id} variant={range === r.id ? "default" : "outline"} size="sm" onClick={() => setRange(r.id)}>
            {r.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="glass-card p-4">
            <p className="text-xl font-semibold text-foreground">{c.value}</p>
            <p className="text-[11px] text-muted-foreground">{c.label}</p>
            <p className="text-[10px] text-muted-foreground/70">{c.sub}</p>
          </div>
        ))}
      </div>

      {totals.unknownCost > 0 && (
        <p className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2">
          Profit is unknown for {totals.unknownCost} order(s) in this view because their Markaz cost was never entered. Add the cost in Products — never treat the full customer payment as profit.
        </p>
      )}

      {mode === "payouts" ? (
        <div className="glass-card divide-y divide-border/50 overflow-hidden">
          <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
            <div className="flex-1">Order</div>
            <div className="w-28 hidden md:block">Expected profit</div>
            <div className="w-24 hidden md:block">Payout status</div>
            <div className="w-24 hidden md:block">Method</div>
            <div className="w-28 hidden md:block">Received</div>
          </div>
          {loading && <p className="p-6 text-sm text-muted-foreground text-center">Loading…</p>}
          {!loading && filtered.length === 0 && (
            <p className="p-12 text-center text-muted-foreground text-sm">No orders in this period.</p>
          )}
          {filtered.map((o) => {
            const pr = orderProfit(o);
            return (
              <div key={o.id} className="flex items-center gap-4 p-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{o.order_number || o.id.slice(0, 8)} · {o.product_name}</p>
                  <p className="text-[10px] text-muted-foreground">{new Date(o.created_at).toLocaleDateString()} · {o.customer_name || "—"}</p>
                </div>
                <div className="w-28 hidden md:block text-sm">{pr === null ? <span className="text-xs text-muted-foreground">unknown</span> : formatPKR(pr)}</div>
                <div className="w-24 hidden md:block"><Badge variant="outline" className="text-[10px]">{o.payout_status || "pending"}</Badge></div>
                <div className="w-24 hidden md:block text-xs text-muted-foreground">{o.payout_method || "—"}</div>
                <div className="w-28 hidden md:block text-xs text-muted-foreground">{o.payout_received_at ? new Date(o.payout_received_at).toLocaleDateString() : "—"}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card divide-y divide-border/50 overflow-hidden">
          <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
            <div className="w-28">Day</div>
            <div className="w-20">Orders</div>
            <div className="flex-1">GMV</div>
            <div className="flex-1">Net profit</div>
          </div>
          {loading && <p className="p-6 text-sm text-muted-foreground text-center">Loading…</p>}
          {!loading && byDay.length === 0 && (
            <p className="p-12 text-center text-muted-foreground text-sm">No orders in this period.</p>
          )}
          {byDay.map(([day, d]) => (
            <div key={day} className="flex items-center gap-4 p-3">
              <div className="w-28 text-sm text-foreground">{day}</div>
              <div className="w-20 text-sm text-muted-foreground">{d.orders}</div>
              <div className="flex-1 text-sm font-medium text-foreground">{formatPKR(d.gmv)}</div>
              <div className="flex-1 text-sm text-foreground">
                {d.profit === null ? <span className="text-xs text-muted-foreground">unknown</span> : formatPKR(d.profit)}
                {d.unknown > 0 && <span className="text-[10px] text-muted-foreground"> · {d.unknown} unknown cost</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profit per product + per month (records mode) */}
      {mode === "records" && (
        <>
          <div className="glass-card divide-y divide-border/50 overflow-hidden">
            <div className="p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
              Profit per product — which products actually earn, and at what margin
            </div>
            <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
              <div className="flex-1">Product</div>
              <div className="w-16">Orders</div>
              <div className="w-24 hidden md:block">GMV</div>
              <div className="w-24">Profit</div>
              <div className="w-20">Margin</div>
            </div>
            {byProduct.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground text-center">No orders in this period.</p>
            )}
            {byProduct.map((p) => (
              <div key={p.name} className="flex items-center gap-4 p-3">
                <div className="flex-1 min-w-0 text-sm text-foreground truncate">{p.name}</div>
                <div className="w-16 text-sm text-muted-foreground">{p.orders}</div>
                <div className="w-24 hidden md:block text-sm text-foreground">{formatPKR(p.gmv)}</div>
                <div className="w-24 text-sm text-foreground">
                  {p.profit === null ? <span className="text-xs text-muted-foreground">unknown</span> : formatPKR(p.profit)}
                  {p.unknown > 0 && <span className="text-[10px] text-muted-foreground"> · {p.unknown} unknown</span>}
                </div>
                <div className="w-20 text-sm text-foreground">
                  {p.profit === null || p.gmv <= 0 ? "—" : `${Math.round((p.profit / p.gmv) * 1000) / 10}%`}
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card divide-y divide-border/50 overflow-hidden">
            <div className="p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
              Profit per month
            </div>
            <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
              <div className="w-28">Month</div>
              <div className="w-20">Orders</div>
              <div className="flex-1">GMV</div>
              <div className="flex-1">Net profit</div>
            </div>
            {byMonth.length === 0 && (
              <p className="p-6 text-sm text-muted-foreground text-center">No orders in this period.</p>
            )}
            {byMonth.map(([month, d]) => (
              <div key={month} className="flex items-center gap-4 p-3">
                <div className="w-28 text-sm text-foreground">{month}</div>
                <div className="w-20 text-sm text-muted-foreground">{d.orders}</div>
                <div className="flex-1 text-sm font-medium text-foreground">{formatPKR(d.gmv)}</div>
                <div className="flex-1 text-sm text-foreground">
                  {d.profit === null ? <span className="text-xs text-muted-foreground">unknown</span> : formatPKR(d.profit)}
                  {d.unknown > 0 && <span className="text-[10px] text-muted-foreground"> · {d.unknown} unknown cost</span>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminRecords;
