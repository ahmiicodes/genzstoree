import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Users, ChevronDown, ChevronRight, UserX } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { formatPKR, parsePriceToNumber, type Product } from "@/lib/productStore";

// Customers, grouped by phone (the COD identity — phone is what the courier
// and Markaz both use). Click a customer to see their orders inline.
// Profit is shown only where the Markaz cost is known; otherwise "unknown".

interface CustomerOrder {
  id: string;
  order_number?: string | null;
  product_id: string | null;
  product_name: string;
  product_price: string;
  customer_name: string | null;
  customer_phone: string | null;
  customer_email?: string | null;
  status: string;
  total?: number | null;
  created_at: string;
  cod_status?: string | null;
  shipping_address?: { city?: string | null } | null;
}

interface AdminCustomersProps {
  products: Product[];
}

const AdminCustomers = ({ products }: AdminCustomersProps) => {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, { unit_profit_pkr?: number | null; quantity: number }[]>>({});
  const [search, setSearch] = useState("");
  const [expandedPhone, setExpandedPhone] = useState<string | null>(null);
  const { toast } = useToast();

  // Data-protection (Dec 2026 audit, M6): when a customer asks for their
  // data to be deleted, anonymise them in place — name, phone, email and
  // address are replaced, order totals/profit stay for the books. The
  // financial record is kept; the person is not.
  const anonymiseCustomer = async (phone: string, email: string | null) => {
    if (
      !window.confirm(
        "Anonymise this customer? Their name, phone, email and address will be permanently replaced on all orders and returns. Totals and profit are kept for the accounts. This cannot be undone."
      )
    ) {
      return;
    }
    const { data, error } = await supabase.rpc("anonymise_customer", {
      p_phone: phone,
      p_email: email,
    });
    if (error) {
      toast({ title: "Error", description: "Could not anonymise this customer.", variant: "destructive" });
      return;
    }
    const count = (data as { anonymised_orders?: number } | null)?.anonymised_orders ?? 0;
    toast({ title: "Customer anonymised", description: `${count} order(s) anonymised. The financial record is kept.` });
    const { data: refreshed } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (refreshed) setOrders(refreshed as CustomerOrder[]);
    setExpandedPhone(null);
  };

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
      if (data) setOrders(data as CustomerOrder[]);
      try {
        const { data: itemsData } = await (supabase as any).from("order_items").select("*");
        if (Array.isArray(itemsData)) {
          const map: Record<string, { unit_profit_pkr?: number | null; quantity: number }[]> = {};
          itemsData.forEach((it: any) => {
            if (it.order_id) (map[it.order_id] = map[it.order_id] || []).push(it);
          });
          setItemsByOrder(map);
        }
      } catch { /* order_items not yet migrated */ }
    };
    load();
  }, []);

  const costByProduct = useMemo(() => {
    const m = new Map<string, number | null>();
    products.forEach((p) => {
      m.set(p.id, p.markaz_cost_pkr ?? null);
      m.set(p.name, p.markaz_cost_pkr ?? null);
    });
    return m;
  }, [products]);

  const orderTotal = (o: CustomerOrder) =>
    typeof o.total === "number" && o.total > 0 ? o.total : parsePriceToNumber(o.product_price);

  const orderProfit = (o: CustomerOrder): number | null => {
    const items = itemsByOrder[o.id];
    if (items && items.length > 0) {
      if (items.some((it) => it.unit_profit_pkr === null || it.unit_profit_pkr === undefined)) return null;
      return items.reduce((s, it) => s + (it.unit_profit_pkr ?? 0) * it.quantity, 0);
    }
    const cost = (o.product_id && costByProduct.get(o.product_id)) ?? costByProduct.get(o.product_name);
    if (cost === null || cost === undefined) return null;
    return orderTotal(o) - cost;
  };

  const customers = useMemo(() => {
    const m = new Map<string, {
      phone: string; name: string; city: string | null;
      orders: CustomerOrder[]; spent: number; profit: number; profitUnknown: number; refusals: number;
    }>();
    orders.forEach((o) => {
      const phone = (o.customer_phone || "").trim() || "no-phone";
      const cur = m.get(phone) || {
        phone, name: o.customer_name || "—", city: o.shipping_address?.city || null,
        orders: [], spent: 0, profit: 0, profitUnknown: 0, refusals: 0,
      };
      cur.orders.push(o);
      if (o.status !== "cancelled" && o.status !== "archived") cur.spent += orderTotal(o);
      const pr = orderProfit(o);
      if (pr === null) cur.profitUnknown += 1;
      else cur.profit += pr;
      if (o.cod_status === "refused" || o.status === "cancelled") cur.refusals += 1;
      if (!cur.name || cur.name === "—") cur.name = o.customer_name || "—";
      if (!cur.city) cur.city = o.shipping_address?.city || null;
      m.set(phone, cur);
    });
    return [...m.values()].sort((a, b) => b.spent - a.spent);
  }, [orders, itemsByOrder, costByProduct]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      (c.city || "").toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Customers</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {customers.length} customers · grouped by phone · click a customer to see their orders
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search by name, phone or city..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="glass-card divide-y divide-border/50 overflow-hidden">
        <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
          <div className="flex-1">Customer</div>
          <div className="w-20 hidden md:block">Orders</div>
          <div className="w-28 hidden md:block">Total spent (GMV)</div>
          <div className="w-28 hidden lg:block">Total profit</div>
          <div className="w-24 hidden lg:block">Last order</div>
          <div className="w-20 hidden md:block">COD refusals</div>
          <div className="w-8" />
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            No customers yet.
          </div>
        )}
        {filtered.map((c) => {
          const expanded = expandedPhone === c.phone;
          const last = c.orders[0];
          return (
            <div key={c.phone}>
              <button
                onClick={() => setExpandedPhone(expanded ? null : c.phone)}
                className="w-full flex items-center gap-4 p-3 hover:bg-muted/10 transition-colors text-left"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                  <p className="text-[10px] text-muted-foreground">{c.phone}{c.city ? ` · ${c.city}` : ""}</p>
                </div>
                <div className="w-20 hidden md:block text-sm text-foreground">{c.orders.length}</div>
                <div className="w-28 hidden md:block text-sm font-medium text-foreground">{formatPKR(c.spent)}</div>
                <div className="w-28 hidden lg:block text-sm text-foreground">
                  {c.profitUnknown > 0 && c.orders.length === c.profitUnknown
                    ? <span className="text-xs text-muted-foreground">unknown</span>
                    : <>{formatPKR(c.profit)}{c.profitUnknown > 0 && <span className="text-[10px] text-muted-foreground"> · {c.profitUnknown} unknown</span>}</>}
                </div>
                <div className="w-24 hidden lg:block text-xs text-muted-foreground">
                  {last ? new Date(last.created_at).toLocaleDateString() : "—"}
                </div>
                <div className="w-20 hidden md:block text-sm">
                  {c.refusals > 0 ? <span className="text-amber-400 font-medium">{c.refusals}</span> : <span className="text-muted-foreground">0</span>}
                </div>
                <div className="w-8 flex justify-center text-muted-foreground">
                  {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </div>
              </button>
              {expanded && (
                <div className="px-3 pb-3">
                  <div className="rounded-lg border border-border/50 divide-y divide-border/40 overflow-hidden">
                    {c.orders.map((o) => {
                      const pr = orderProfit(o);
                      return (
                        <div key={o.id} className="flex items-center gap-3 px-3 py-2 bg-muted/10">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground truncate">{o.order_number || o.id.slice(0, 8)} · {o.product_name}</p>
                            <p className="text-[10px] text-muted-foreground">{new Date(o.created_at).toLocaleString()} · {o.status}{o.cod_status ? ` · COD ${o.cod_status}` : ""}</p>
                          </div>
                          <span className="text-sm font-medium text-foreground">{formatPKR(orderTotal(o))}</span>
                          <span className="text-xs text-muted-foreground w-28 text-right">
                            {pr === null ? "profit unknown" : `profit ${formatPKR(pr)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-3">
                    <p className="text-[11px] text-muted-foreground">
                      Deletion request? Anonymising replaces this customer's name, phone, email and address on all
                      orders and returns. Totals and profit stay for the accounts.
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => anonymiseCustomer(c.phone, c.orders.find((o) => o.customer_email)?.customer_email ?? null)}
                    >
                      <UserX className="h-4 w-4 mr-1" /> Anonymise
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminCustomers;
