import { useState, useEffect, useMemo } from "react";
import { Package, Tag, TrendingUp, DollarSign, ShoppingCart, Users, BarChart3, ArrowUpRight, ArrowDownRight, Clock, CheckCircle, Truck, Wallet, RotateCcw, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from "recharts";
import { formatPKR, parsePriceToNumber, builtInFeesPkr, type Product } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { hoursSince, isDeadListing } from "@/lib/adminWorkflow";

interface AdminOverviewProps {
  products: Product[];
  /** Jump to the Orders section with a status pre-selected. */
  onGoToOrders?: (status: string) => void;
  onGoToReturns?: () => void;
  onGoToProducts?: () => void;
}

interface Order {
  id: string;
  product_name: string;
  product_price: string;
  customer_name: string | null;
  status: string;
  created_at: string;
  total?: number | null;
  customer_email?: string | null;
  order_number?: string | null;
  country?: string | null;
  product_id?: string | null;
  // PROVISIONAL — pending DB migration; read as any until the migration lands.
  markaz_status?: string | null;
  cod_status?: string | null;
  payout_status?: string | null;
}

const CHART_COLORS = [
  "hsl(40, 60%, 50%)", "hsl(200, 60%, 50%)", "hsl(150, 60%, 45%)",
  "hsl(280, 60%, 55%)", "hsl(0, 60%, 55%)", "hsl(30, 70%, 50%)",
  "hsl(170, 50%, 45%)", "hsl(320, 50%, 55%)",
];

const AdminOverview = ({ products, onGoToOrders, onGoToReturns, onGoToProducts }: AdminOverviewProps) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [openReturns, setOpenReturns] = useState(0);

  useEffect(() => {
    supabase.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setOrders(data as Order[]);
    });
    (supabase as any).from("order_returns").select("id,outcome").then(({ data }: any) => {
      if (Array.isArray(data)) setOpenReturns(data.filter((r: any) => !r.outcome || r.outcome === "pending").length);
    });
  }, []);

  const cats = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach(p => m.set(p.category, (m.get(p.category) || 0) + 1));
    return m;
  }, [products]);

  const orderAmount = (o: Order) =>
    typeof o.total === "number" && o.total > 0
      ? o.total
      : parsePriceToNumber(o.product_price);

  // Markaz cost + built-in delivery/COD lookup by product id, then by name
  // (legacy orders only carry product_name). Unknown cost => profit is
  // "unknown", never 100%. Payable = base cost + delivery + COD fees, because
  // delivery is built into the listed price and comes out of profit.
  const costByProduct = useMemo(() => {
    const byId = new Map<string, number | null>();
    const byName = new Map<string, number | null>();
    const feesById = new Map<string, number>();
    const feesByName = new Map<string, number>();
    products.forEach((p) => {
      byId.set(p.id, p.markaz_cost_pkr ?? null);
      byName.set(p.name, p.markaz_cost_pkr ?? null);
      feesById.set(p.id, builtInFeesPkr(p));
      feesByName.set(p.name, builtInFeesPkr(p));
    });
    return { byId, byName, feesById, feesByName };
  }, [products]);

  const orderCost = (o: Order): number | null => {
    const c = (o.product_id && costByProduct.byId.get(o.product_id)) ??
      costByProduct.byName.get(o.product_name);
    if (c === null || c === undefined) return null;
    const fees = (o.product_id && costByProduct.feesById.get(o.product_id)) ??
      costByProduct.feesByName.get(o.product_name) ?? 215;
    return c + fees;
  };

  // Delivered-only basis for every money figure (headline + chart alike).
  const delivered = useMemo(() => orders.filter((o) => o.status === "delivered"), [orders]);
  const deliveredWithCost = useMemo(() => delivered.filter((o) => orderCost(o) !== null), [delivered, costByProduct]);
  const unknownCostCount = delivered.length - deliveredWithCost.length;

  // GMV = everything the customer paid (delivered orders). NOT revenue.
  const gmv = useMemo(() => delivered.reduce((s, o) => s + orderAmount(o), 0), [delivered]);
  // Markaz payable = sum of Markaz base costs + built-in delivery/COD fees, only where the cost is known.
  const markazPayable = useMemo(
    () => deliveredWithCost.reduce((s, o) => s + (orderCost(o) ?? 0), 0),
    [deliveredWithCost, costByProduct]
  );
  // Net profit = GMV − payable (incl. delivery + COD), computed ONLY over delivered orders whose
  // cost is known. Orders with unknown cost are excluded, never counted
  // as 100% profit.
  const knownGmv = useMemo(() => deliveredWithCost.reduce((s, o) => s + orderAmount(o), 0), [deliveredWithCost]);
  const netProfit = knownGmv - markazPayable;

  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const confirmedOrders = orders.filter(o => o.status === "confirmed").length;
  const deliveredOrders = orders.filter(o => o.status === "delivered").length;

  // GMV by day (last 7 days) — SAME delivered-only basis as the headline
  // totals above (previously this chart counted every order regardless of
  // status, so it disagreed with the headline figure).
  const revenueByDay = useMemo(() => {
    const days: { date: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayOrders = delivered.filter(o => o.created_at.slice(0, 10) === key);
      const rev = dayOrders.reduce((s, o) => s + orderAmount(o), 0);
      days.push({ date: d.toLocaleDateString("en", { weekday: "short" }), revenue: rev, orders: dayOrders.length });
    }
    return days;
  }, [delivered]);

  // Category pie data
  const categoryPieData = useMemo(() => {
    return [...cats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, value]) => ({ name, value }));
  }, [cats]);

  // Order status data
  const orderStatusData = [
    { name: "Pending", value: pendingOrders },
    { name: "Confirmed", value: confirmedOrders },
    { name: "Delivered", value: deliveredOrders },
  ].filter(d => d.value > 0);

  // Top products (by order count)
  const topProducts = useMemo(() => {
    const m = new Map<string, { name: string; count: number; revenue: number }>();
    orders.forEach(o => {
      const existing = m.get(o.product_name) || { name: o.product_name, count: 0, revenue: 0 };
      existing.count++;
      existing.revenue += orderAmount(o);
      m.set(o.product_name, existing);
    });
    return [...m.values()].sort((a, b) => b.count - a.count).slice(0, 5);
  }, [orders]);

  // Today's queues — the work surface, not just charts. One click jumps to
  // the queue. Unconfirmed orders are the most urgent: a refused COD parcel
  // costs us the return delivery, so nothing goes to Markaz unconfirmed.
  const queues = useMemo(() => {
    const unconfirmed = orders.filter(o => o.status === "pending");
    const unconfirmedOld = unconfirmed.filter(o => hoursSince(o.created_at) >= 4).length;
    const awaitingMarkaz = orders.filter(o => o.status === "confirmed");
    const inTransit = orders.filter(o => o.status === "markaz_placed" || o.status === "shipped");
    const inTransitOld = inTransit.filter(o => hoursSince(o.created_at) >= 5 * 24).length;
    const payoutsDue = orders.filter(o => o.status === "delivered" && (o.payout_status ?? "pending") === "pending");
    const stockProblems = products.filter(p =>
      isDeadListing(p.markaz_stock_status, p.stock) ||
      p.markaz_stock_status === "low" ||
      (p.stock !== null && p.stock !== undefined && p.stock <= 5 && p.category !== "Digital Gifts")
    );
    return [
      { id: "unconfirmed", label: "Unconfirmed orders", count: unconfirmed.length, sub: unconfirmedOld > 0 ? `${unconfirmedOld} waiting 4h+ — send a reminder` : "Confirm on WhatsApp before Markaz", icon: Clock, color: "text-orange-400", bg: "bg-orange-400/10", urgent: unconfirmedOld > 0, onClick: () => onGoToOrders?.("pending") },
      { id: "awaiting", label: "Awaiting Markaz", count: awaitingMarkaz.length, sub: "Confirmed — place the matching Markaz order", icon: CheckCircle, color: "text-blue-400", bg: "bg-blue-400/10", urgent: false, onClick: () => onGoToOrders?.("confirmed") },
      { id: "transit", label: "In transit", count: inTransit.length, sub: inTransitOld > 0 ? `${inTransitOld} in transit 5 days+ — check Markaz` : "Markaz placed / shipped", icon: Truck, color: "text-purple-400", bg: "bg-purple-400/10", urgent: inTransitOld > 0, onClick: () => onGoToOrders?.("shipped") },
      { id: "payouts", label: "Payouts due", count: payoutsDue.length, sub: "Delivered, COD collected, profit not yet received", icon: Wallet, color: "text-teal-400", bg: "bg-teal-400/10", urgent: false, onClick: () => onGoToOrders?.("delivered") },
      { id: "stock", label: "Stock problems", count: stockProblems.length, sub: "Low / out of stock / listing gone on Markaz", icon: AlertTriangle, color: "text-red-400", bg: "bg-red-400/10", urgent: stockProblems.some(p => isDeadListing(p.markaz_stock_status, p.stock)), onClick: () => onGoToProducts?.() },
      { id: "returns", label: "Open returns", count: openReturns, sub: "7-day window from delivery — log every message", icon: RotateCcw, color: "text-amber-400", bg: "bg-amber-400/10", urgent: false, onClick: () => onGoToReturns?.() },
    ];
  }, [orders, products, openReturns, onGoToOrders, onGoToReturns, onGoToProducts]);

  // Money cards are teal (store primary). GMV is customer-paid cash — it is
  // NOT our revenue: Markaz keeps its base cost + delivery + COD out of the COD collection.
  const stats = [
    { label: "Total Products", value: products.length, icon: Package, color: "text-gold", bg: "bg-gold/10", sub: undefined as string | undefined },
    { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "text-blue-400", bg: "bg-blue-400/10", sub: undefined },
    { label: "GMV (customer paid)", value: formatPKR(gmv), icon: DollarSign, color: "text-teal-400", bg: "bg-teal-400/10", sub: "Delivered only" },
    { label: "Markaz payable", value: formatPKR(markazPayable), icon: ShoppingCart, color: "text-teal-400", bg: "bg-teal-400/10", sub: unknownCostCount > 0 ? `Cost unknown for ${unknownCostCount} order(s)` : "Base + delivery + COD" },
    { label: "Net profit", value: unknownCostCount > 0 && deliveredWithCost.length === 0 ? "Unknown" : formatPKR(netProfit), icon: TrendingUp, color: "text-teal-400", bg: "bg-teal-400/10", sub: unknownCostCount > 0 ? `Excludes ${unknownCostCount} order(s) with unknown cost` : "GMV − payable (incl. delivery + COD)" },
    { label: "Pending", value: pendingOrders, icon: Users, color: "text-orange-400", bg: "bg-orange-400/10", sub: undefined },
    { label: "Categories", value: cats.size, icon: Tag, color: "text-purple-400", bg: "bg-purple-400/10", sub: undefined },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">Today's queues first — then the numbers</p>
      </div>

      {/* Today's queues — one-click actions */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {queues.map((q) => (
          <button
            key={q.id}
            onClick={q.onClick}
            className={`glass-card p-4 flex items-center gap-3 text-left transition-all duration-200 hover:ring-1 hover:ring-gold ${q.urgent ? "ring-1 ring-amber-400/60" : ""}`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${q.bg} ${q.color}`}>
              <q.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-semibold text-foreground">{q.count}</p>
              <p className="text-[11px] text-muted-foreground">{q.label}</p>
              <p className={`text-[10px] ${q.urgent ? "text-amber-400" : "text-muted-foreground/70"}`}>{q.sub}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, sub }) => (
          <div key={label} className="glass-card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bg} ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-semibold text-foreground truncate">{value}</p>
              <p className="text-[11px] text-muted-foreground">{label}</p>
              {sub && <p className="text-[10px] text-muted-foreground/70">{sub}</p>}
            </div>
          </div>
        ))}
      </div>
      {unknownCostCount > 0 && (
        <p className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2">
          Profit is unknown for {unknownCostCount} delivered order(s) because their Markaz cost was never entered. Add the cost in Products — never treat the full customer payment as profit.
        </p>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-400" /> GMV — Delivered Only (Last 7 Days)
            </h3>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueByDay}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(40, 60%, 50%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(40, 60%, 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 20%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(220, 10%, 50%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(220, 10%, 50%)" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: "8px", fontSize: 12 }}
                  labelStyle={{ color: "hsl(40, 60%, 50%)" }}
                />
                <Area type="monotone" dataKey="revenue" stroke="hsl(40, 60%, 50%)" fill="url(#goldGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-blue-400" /> Orders (Last 7 Days)
            </h3>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 20%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(220, 10%, 50%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(220, 10%, 50%)" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: "8px", fontSize: 12 }}
                />
                <Bar dataKey="orders" fill="hsl(200, 60%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category breakdown pie */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gold" /> Products by Category
          </h3>
          {categoryPieData.length > 0 ? (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={3}>
                    {categoryPieData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: "8px", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">No products yet</p>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {categoryPieData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <div className="w-2 h-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Order Status */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-blue-400" /> Order Status
          </h3>
          {orderStatusData.length > 0 ? (
            <>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={orderStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45} paddingAngle={3}>
                      <Cell fill="hsl(30, 70%, 50%)" />
                      <Cell fill="hsl(200, 60%, 50%)" />
                      <Cell fill="hsl(150, 60%, 45%)" />
                    </Pie>
                    <Tooltip contentStyle={{ background: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 15%, 20%)", borderRadius: "8px", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {[{ label: "Pending", color: "hsl(30, 70%, 50%)" }, { label: "Confirmed", color: "hsl(200, 60%, 50%)" }, { label: "Delivered", color: "hsl(150, 60%, 45%)" }].map(s => (
                  <div key={s.label} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                    {s.label}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">No orders yet</p>
          )}
        </div>

        {/* Top Products */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <ArrowUpRight className="w-4 h-4 text-green-400" /> Top Products
          </h3>
          {topProducts.length > 0 ? (
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gold w-5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{p.name}</p>
                    <p className="text-[10px] text-muted-foreground">{p.count} orders · {formatPKR(p.revenue)} GMV</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-12">No orders yet</p>
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div className="glass-card p-6">
        <h3 className="text-sm font-medium text-foreground mb-4">Recent Orders</h3>
        {orders.length > 0 ? (
          <div className="divide-y divide-border/50">
            {orders.slice(0, 10).map(o => (
              <div key={o.id} className="flex items-center justify-between py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{o.product_name}</p>
                  <p className="text-[10px] text-muted-foreground">{o.customer_name || "Unknown"} · {new Date(o.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-foreground">{formatPKR(orderAmount(o))}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    o.status === "delivered" ? "bg-green-400/10 text-green-400" :
                    o.status === "confirmed" ? "bg-blue-400/10 text-blue-400" :
                    o.status === "shipped" ? "bg-purple-400/10 text-purple-400" :
                    "bg-orange-400/10 text-orange-400"
                  }`}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-8">No orders yet. New orders placed at checkout will appear here.</p>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;
