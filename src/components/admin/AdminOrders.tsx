import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShoppingCart, Search, Eye, CheckCircle, Truck, Package, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Order {
  id: string;
  product_id: string | null;
  product_name: string;
  product_price: string;
  customer_name: string | null;
  customer_phone: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

const AdminOrders = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (data) setOrders(data as Order[]);
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("orders").update({ status, updated_at: new Date().toISOString() } as any).eq("id", id);
    toast({ title: `Order marked as ${status}` });
    fetchOrders();
  };

  const filtered = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = o.product_name.toLowerCase().includes(search.toLowerCase()) ||
        (o.customer_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (o.customer_phone || "").includes(search);
      const matchStatus = statusFilter === "all" || o.status === statusFilter;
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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Orders</h2>
        <p className="text-sm text-muted-foreground mt-1">{orders.length} total orders</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search by product, customer..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="glass-card divide-y divide-border/50 overflow-hidden">
        <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
          <div className="flex-1">Product</div>
          <div className="w-32 hidden md:block">Customer</div>
          <div className="w-24 hidden md:block">Price</div>
          <div className="w-24">Status</div>
          <div className="w-28">Actions</div>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            No orders yet
          </div>
        )}
        {filtered.map(o => (
          <div key={o.id} className="flex items-center gap-4 p-3 hover:bg-muted/10 transition-colors">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{o.product_name}</p>
              <p className="text-[10px] text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
            </div>
            <div className="w-32 hidden md:block">
              <p className="text-xs text-foreground truncate">{o.customer_name || "—"}</p>
              <p className="text-[10px] text-muted-foreground">{o.customer_phone || "—"}</p>
            </div>
            <div className="w-24 hidden md:block text-sm font-medium text-foreground">{o.product_price}</div>
            <div className="w-24">
              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full font-medium ${statusColor(o.status)}`}>
                {statusIcon(o.status)} {o.status}
              </span>
            </div>
            <div className="w-28">
              <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                <SelectTrigger className="h-7 text-xs w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOrders;
