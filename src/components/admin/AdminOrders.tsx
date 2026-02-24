import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ShoppingCart, Search, CheckCircle, Truck, Package, Clock, Plus, Trash2 } from "lucide-react";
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

const emptyOrderForm = {
  product_name: "",
  product_price: "",
  customer_name: "",
  customer_phone: "",
  status: "pending",
};

const AdminOrders = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyOrderForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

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

  const handleCreate = async () => {
    if (!form.product_name || !form.product_price) return;
    const { error } = await supabase.from("orders").insert({
      product_name: form.product_name,
      product_price: form.product_price,
      customer_name: form.customer_name || null,
      customer_phone: form.customer_phone || null,
      status: form.status,
    } as any);
    if (error) {
      toast({ title: "Failed to create order", variant: "destructive" });
    } else {
      toast({ title: "Order created!" });
      setCreateOpen(false);
      setForm(emptyOrderForm);
      fetchOrders();
    }
  };

  const handleDelete = async (id: string) => {
    await supabase.from("orders").delete().eq("id", id);
    toast({ title: "Order deleted" });
    setDeleteConfirm(null);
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

  const pendingCount = orders.filter(o => o.status === "pending").length;
  const confirmedCount = orders.filter(o => o.status === "confirmed").length;
  const shippedCount = orders.filter(o => o.status === "shipped").length;
  const deliveredCount = orders.filter(o => o.status === "delivered").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-semibold text-foreground">Orders</h2>
          <p className="text-sm text-muted-foreground mt-1">{orders.length} total orders</p>
        </div>
        <Button size="sm" onClick={() => { setForm(emptyOrderForm); setCreateOpen(true); }} className="gap-1.5">
          <Plus className="w-3.5 h-3.5" /> Add Order
        </Button>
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
          </SelectContent>
        </Select>
      </div>

      {/* Orders list */}
      <div className="glass-card divide-y divide-border/50 overflow-hidden">
        <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
          <div className="flex-1">Product</div>
          <div className="w-32 hidden md:block">Customer</div>
          <div className="w-24 hidden md:block">Price</div>
          <div className="w-24">Status</div>
          <div className="w-36">Actions</div>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">
            <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            {orders.length === 0 ? "No orders yet. Add your first WhatsApp order!" : "No orders match your filters."}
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
            <div className="w-36 flex items-center gap-1.5">
              <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                <SelectTrigger className="h-7 text-xs flex-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-destructive hover:text-destructive"
                onClick={() => setDeleteConfirm(o.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Showing {filtered.length} of {orders.length} orders
      </p>

      {/* Create Order Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Order</DialogTitle>
            <DialogDescription>Manually add a WhatsApp order to track it.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Product Name *</label>
              <Input placeholder="e.g. Women's Unstitched Suit" value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Price *</label>
              <Input placeholder="e.g. Rs. 2,499" value={form.product_price} onChange={e => setForm({ ...form, product_price: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Customer Name</label>
              <Input placeholder="Customer name" value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Customer Phone</label>
              <Input placeholder="03XX-XXXXXXX" value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Status</label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleCreate} className="w-full" disabled={!form.product_name || !form.product_price}>
              Create Order
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>Are you sure? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" size="sm" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
