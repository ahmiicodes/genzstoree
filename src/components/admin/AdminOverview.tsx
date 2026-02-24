import { Package, Tag, CheckCircle2, Image as ImageIcon, AlertTriangle, TrendingUp } from "lucide-react";
import type { Product } from "@/lib/productStore";

interface AdminOverviewProps {
  products: Product[];
}

const AdminOverview = ({ products }: AdminOverviewProps) => {
  const cats = new Map<string, number>();
  products.forEach(p => cats.set(p.category, (cats.get(p.category) || 0) + 1));

  const stats = [
    { label: "Total Products", value: products.length, icon: Package, color: "text-gold" },
    { label: "Categories", value: cats.size, icon: Tag, color: "text-blue-400" },
    { label: "New Arrivals", value: products.filter(p => p.is_new).length, icon: CheckCircle2, color: "text-green-400" },
    { label: "With Images", value: products.filter(p => p.image && p.images?.length > 0).length, icon: ImageIcon, color: "text-purple-400" },
    { label: "Missing Images", value: products.filter(p => !p.image && (!p.images || p.images.length === 0)).length, icon: AlertTriangle, color: "text-orange-400" },
  ];

  const topCategories = [...cats.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Dashboard</h2>
        <p className="text-sm text-muted-foreground mt-1">Overview of your store</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-muted/50 ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">{value}</p>
              <p className="text-[11px] text-muted-foreground">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Category breakdown */}
      {topCategories.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gold" />
            Products by Category
          </h3>
          <div className="space-y-3">
            {topCategories.map(([cat, count]) => {
              const pct = products.length > 0 ? (count / products.length) * 100 : 0;
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-sm text-foreground w-40 truncate">{cat}</span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: `hsl(var(--gold))` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="glass-card p-6">
        <h3 className="text-sm font-medium text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Add Product", desc: "Create a new listing" },
            { label: "Import CSV", desc: "Bulk import products" },
            { label: "Clone from Markaz", desc: "Import from URL" },
            { label: "Export Data", desc: "Download as CSV" },
          ].map(action => (
            <div key={action.label} className="p-3 rounded-xl border border-border/50 hover:border-gold/30 transition-all duration-300 cursor-pointer group">
              <p className="text-sm font-medium text-foreground group-hover:text-gold transition-colors">{action.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{action.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
