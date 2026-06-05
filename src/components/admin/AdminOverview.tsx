import { useState, useEffect, useMemo } from "react";
import { Package, Tag, TrendingUp, DollarSign, ShoppingCart, Users, BarChart3, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from "recharts";
import type { Product } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";

interface AdminOverviewProps {
  products: Product[];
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
}

const CHART_COLORS = [
  "hsl(40, 60%, 50%)", "hsl(200, 60%, 50%)", "hsl(150, 60%, 45%)",
  "hsl(280, 60%, 55%)", "hsl(0, 60%, 55%)", "hsl(30, 70%, 50%)",
  "hsl(170, 50%, 45%)", "hsl(320, 50%, 55%)",
];

const AdminOverview = ({ products }: AdminOverviewProps) => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    supabase.from("orders").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      if (data) setOrders(data as Order[]);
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
      : parseFloat((o.product_price || "").replace(/[^0-9.]/g, "")) || 0;

  const fmtUSD = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);

  const totalRevenue = useMemo(
    () => orders.filter(o => o.status === "delivered").reduce((s, o) => s + orderAmount(o), 0),
    [orders]
  );

  const pendingOrders = orders.filter(o => o.status === "pending").length;
  const confirmedOrders = orders.filter(o => o.status === "confirmed").length;
  const deliveredOrders = orders.filter(o => o.status === "delivered").length;

  // Revenue by day (last 7 days)
  const revenueByDay = useMemo(() => {
    const days: { date: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayOrders = orders.filter(o => o.created_at.slice(0, 10) === key);
      const rev = dayOrders.reduce((s, o) => s + orderAmount(o), 0);
      days.push({ date: d.toLocaleDateString("en", { weekday: "short" }), revenue: rev, orders: dayOrders.length });
    }
    return days;
  }, [orders]);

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

  const stats = [
    { label: "Total Products", value: products.length, icon: Package, color: "text-gold", bg: "bg-gold/10" },
    { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Revenue", value: fmtUSD(totalRevenue), icon: DollarSign, color: "text-green-400", bg: "bg-green-400/10" },
    { label: "Pending", value: pendingOrders, icon: Users, color: "text-orange-400", bg: "bg-orange-400/10" },
    { label: "Categories", value: cats.size, icon: Tag, color: "text-purple-400", bg: "bg-purple-400/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">Analytics & store overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-semibold text-foreground">{value}</p>
              <p className="text-[11px] text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue chart */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-gold" /> Revenue (Last 7 Days)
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
                    <p className="text-[10px] text-muted-foreground">{p.count} orders · {fmtUSD(p.revenue)}</p>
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
                  <span className="text-sm font-medium text-foreground">{fmtUSD(orderAmount(o))}</span>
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
