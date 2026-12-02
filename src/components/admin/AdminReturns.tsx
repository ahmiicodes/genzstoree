import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { RotateCcw, Plus, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, parsePriceToNumber, builtInFeesPkr, type Product } from "@/lib/productStore";
import { useToast } from "@/hooks/use-toast";
import {
  RETURN_REASONS, MARKAZ_RETURN_STATUSES, RETURN_OUTCOMES,
  returnWindowFor, formatDateTime, formatDate, type WorkflowOrder,
} from "@/lib/adminWorkflow";

// Returns — the full return log (see returns-process.md).
// Every return is logged with the order, customer, reason, the customer's
// own message (date/time + exact text), Markaz return status, pickup,
// outcome and costs. The profit on a returned order is reversed — a
// return is never just a message, it changes the money.
//
// Markaz rule (matched by our Return Policy): 7-day return window from
// the day the order is delivered. The window is tracked per order from
// its delivery date and shown on the picker below.

interface OrderReturn {
  id: string;
  order_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  product_name: string | null;
  reason: string | null;
  message_at: string | null;
  message_text: string | null;
  markaz_return_status: string;
  markaz_return_reference: string | null;
  pickup_status: string;
  pickup_date: string | null;
  outcome: string | null;
  return_delivery_cost_pkr: number | null;
  return_delivery_paid_by: string | null;
  profit_reversed_pkr: number | null;
  created_at: string;
}

interface AdminReturnsProps {
  products: Product[];
}

const emptyForm = {
  order_id: "",
  reason: "",
  message_at: "",
  message_text: "",
  markaz_return_status: "not_filed",
  markaz_return_reference: "",
  pickup_status: "not_arranged",
  pickup_date: "",
  outcome: "pending",
  return_delivery_cost_pkr: "",
  return_delivery_paid_by: "",
  profit_reversed_pkr: "",
};

const AdminReturns = ({ products }: AdminReturnsProps) => {
  const { toast } = useToast();
  const [returns, setReturns] = useState<OrderReturn[]>([]);
  const [orders, setOrders] = useState<WorkflowOrder[]>([]);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, { unit_profit_pkr: number | null; quantity: number }[]>>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<OrderReturn | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data: ret } = await (supabase as any).from("order_returns").select("*").order("created_at", { ascending: false });
    if (Array.isArray(ret)) setReturns(ret as OrderReturn[]);
    const { data: ord } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    if (ord) setOrders(ord as WorkflowOrder[]);
    try {
      const { data: itemsData } = await (supabase as any).from("order_items").select("order_id,unit_profit_pkr,quantity");
      if (Array.isArray(itemsData)) {
        const map: Record<string, { unit_profit_pkr: number | null; quantity: number }[]> = {};
        itemsData.forEach((it: any) => {
          if (it.order_id) (map[it.order_id] = map[it.order_id] || []).push(it);
        });
        setItemsByOrder(map);
      }
    } catch { /* profit fallback below */ }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const costByProduct = useMemo(() => {
    const m = new Map<string, number | null>();
    const f = new Map<string, number>();
    products.forEach((p) => {
      m.set(p.id, p.markaz_cost_pkr ?? null);
      m.set(p.name, p.markaz_cost_pkr ?? null);
      f.set(p.id, builtInFeesPkr(p));
      f.set(p.name, builtInFeesPkr(p));
    });
    return { costs: m, fees: f };
  }, [products]);

  const orderProfit = (o: WorkflowOrder): number | null => {
    const items = itemsByOrder[o.id];
    if (items && items.length > 0) {
      if (items.some((it) => it.unit_profit_pkr === null || it.unit_profit_pkr === undefined)) return null;
      return items.reduce((s, it) => s + (it.unit_profit_pkr ?? 0) * it.quantity, 0);
    }
    const cost = costByProduct.costs.get(o.product_name);
    if (cost === null || cost === undefined) return null;
    const total = typeof o.total === "number" && o.total > 0 ? o.total : parsePriceToNumber(o.product_price);
    return total - cost - (costByProduct.fees.get(o.product_name) ?? 215);
  };

  const orderById = useMemo(() => {
    const m = new Map<string, WorkflowOrder>();
    orders.forEach((o) => m.set(o.id, o));
    return m;
  }, [orders]);

  // Delivered orders first (the only ones inside a return window), then the rest.
  const pickerOrders = useMemo(() => {
    const delivered = orders.filter((o) => o.status === "delivered" || o.status === "returned");
    const rest = orders.filter((o) => o.status !== "delivered" && o.status !== "returned" && o.status !== "archived" && o.status !== "cancelled");
    return [...delivered, ...rest];
  }, [orders]);

  const selectedOrder = form.order_id ? orderById.get(form.order_id) : undefined;
  const selectedWindow = selectedOrder ? returnWindowFor(selectedOrder, 7) : null;

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (r: OrderReturn) => {
    setEditing(r);
    setForm({
      order_id: r.order_id,
      reason: r.reason || "",
      message_at: r.message_at ? r.message_at.slice(0, 16) : "",
      message_text: r.message_text || "",
      markaz_return_status: r.markaz_return_status,
      markaz_return_reference: r.markaz_return_reference || "",
      pickup_status: r.pickup_status,
      pickup_date: r.pickup_date || "",
      outcome: r.outcome || "pending",
      return_delivery_cost_pkr: r.return_delivery_cost_pkr !== null && r.return_delivery_cost_pkr !== undefined ? String(r.return_delivery_cost_pkr) : "",
      return_delivery_paid_by: r.return_delivery_paid_by || "",
      profit_reversed_pkr: r.profit_reversed_pkr !== null && r.profit_reversed_pkr !== undefined ? String(r.profit_reversed_pkr) : "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.order_id || !form.reason) {
      toast({ title: "Pick an order and a reason", variant: "destructive" });
      return;
    }
    const o = orderById.get(form.order_id);
    const profit = o ? orderProfit(o) : null;
    // Profit is reversed on a real return (refund/replacement). A rejected
    // (not eligible) return reverses nothing.
    const reversal = ["refund", "replacement", "partial_refund"].includes(form.outcome)
      ? (form.profit_reversed_pkr ? Number(form.profit_reversed_pkr) : profit)
      : null;

    const payload = {
      order_id: form.order_id,
      customer_name: o?.customer_name || null,
      customer_phone: o?.customer_phone || null,
      product_name: o?.product_name || null,
      reason: form.reason,
      message_at: form.message_at ? new Date(form.message_at).toISOString() : null,
      message_text: form.message_text || null,
      markaz_return_status: form.markaz_return_status,
      markaz_return_reference: form.markaz_return_reference || null,
      pickup_status: form.pickup_status,
      pickup_date: form.pickup_date || null,
      outcome: form.outcome,
      return_delivery_cost_pkr: form.return_delivery_cost_pkr ? Number(form.return_delivery_cost_pkr) : null,
      return_delivery_paid_by: form.return_delivery_paid_by || null,
      profit_reversed_pkr: reversal,
      updated_at: new Date().toISOString(),
    };

    if (editing) {
      const { error } = await (supabase as any).from("order_returns").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    } else {
      const { error } = await (supabase as any).from("order_returns").insert(payload);
      if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    }

    // Keep the order in step: a live return moves it to "returned" (unless
    // the return was judged not eligible — then it stays delivered).
    if (o) {
      const patch: Record<string, unknown> = { return_status: form.markaz_return_status, updated_at: new Date().toISOString() };
      if (form.outcome === "rejected") {
        patch.return_status = "rejected";
      } else if (o.status === "delivered") {
        patch.status = "returned";
      }
      await (supabase as any).from("orders").update(patch).eq("id", o.id);
      await (supabase as any).from("order_events").insert({
        order_id: o.id,
        event_type: "returned",
        note: `Return logged: ${form.reason}${form.outcome ? ` · outcome ${form.outcome}` : ""}${reversal !== null ? ` · profit reversed ${formatPKR(reversal)}` : ""}`,
      });
    }

    toast({ title: editing ? "Return updated" : "Return logged" });
    setDialogOpen(false);
    await load();
  };

  const openCount = returns.filter((r) => !r.outcome || r.outcome === "pending").length;
  const totalReversed = returns.reduce((s, r) => s + (r.profit_reversed_pkr ?? 0), 0);
  const totalReturnCost = returns.reduce((s, r) => s + (r.return_delivery_cost_pkr ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-2xl font-display font-semibold text-foreground">Returns</h2>
          <p className="text-sm text-muted-foreground mt-1">
            7-day window from delivery (Markaz's rule, matched by our Return Policy). Every return logged with the customer's exact message, Markaz status, pickup, outcome and costs — profit reversed on returned orders.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> Log a return</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Open returns", value: String(openCount), sub: "Awaiting a decision or pickup" },
          { label: "Total returns", value: String(returns.length), sub: "Logged all time" },
          { label: "Profit reversed", value: formatPKR(totalReversed), sub: "Taken off profit on returned orders" },
          { label: "Return delivery cost", value: formatPKR(totalReturnCost), sub: "Recorded return freight" },
        ].map((c) => (
          <div key={c.label} className="glass-card p-4">
            <p className="text-xl font-semibold text-foreground">{c.value}</p>
            <p className="text-[11px] text-muted-foreground">{c.label}</p>
            <p className="text-[10px] text-muted-foreground/70">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="glass-card divide-y divide-border/50 overflow-hidden">
        <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
          <div className="flex-1">Order / customer</div>
          <div className="w-32 hidden md:block">Reason</div>
          <div className="w-32 hidden lg:block">Message received</div>
          <div className="w-28 hidden lg:block">Markaz return</div>
          <div className="w-24 hidden lg:block">Outcome</div>
          <div className="w-24 hidden lg:block">Profit reversed</div>
          <div className="w-10" />
        </div>
        {loading && <p className="p-6 text-sm text-muted-foreground text-center">Loading…</p>}
        {!loading && returns.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">
            <RotateCcw className="w-12 h-12 mx-auto mb-3 opacity-30" />
            No returns logged yet. When a customer reports a problem on WhatsApp or email, log it here immediately — with the exact message.
          </div>
        )}
        {returns.map((r) => {
          const o = orderById.get(r.order_id);
          return (
            <div key={r.id} className="p-3 hover:bg-muted/10 transition-colors">
              <div className="flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {o?.order_number || r.order_id.slice(0, 8)} · {r.product_name || o?.product_name || "—"}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{r.customer_name || o?.customer_name || "—"} · {r.customer_phone || o?.customer_phone || "—"}</p>
                </div>
                <div className="w-32 hidden md:block text-xs text-foreground">{r.reason || "—"}</div>
                <div className="w-32 hidden lg:block text-xs text-muted-foreground">{r.message_at ? formatDateTime(r.message_at) : formatDateTime(r.created_at)}</div>
                <div className="w-28 hidden lg:block text-xs text-muted-foreground">{r.markaz_return_status}</div>
                <div className="w-24 hidden lg:block text-xs text-foreground">{r.outcome || "pending"}</div>
                <div className="w-24 hidden lg:block text-xs text-foreground">{r.profit_reversed_pkr !== null ? formatPKR(r.profit_reversed_pkr) : "—"}</div>
                <div className="w-10">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(r)} aria-label="Edit return">
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
              {r.message_text && (
                <p className="text-xs text-muted-foreground mt-2 pl-0 bg-background/40 border border-border/40 rounded-md p-2 whitespace-pre-wrap">
                  “{r.message_text}”
                </p>
              )}
              <p className="text-[10px] text-muted-foreground mt-1.5">
                Pickup: {r.pickup_status}{r.pickup_date ? ` · ${formatDate(r.pickup_date)}` : ""}
                {r.markaz_return_reference ? ` · Markaz ref ${r.markaz_return_reference}` : ""}
                {r.return_delivery_cost_pkr !== null ? ` · Return delivery ${formatPKR(r.return_delivery_cost_pkr)}${r.return_delivery_paid_by ? ` (paid by ${r.return_delivery_paid_by})` : ""}` : ""}
              </p>
            </div>
          );
        })}
      </div>

      {/* Log / edit return */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Update return" : "Log a return"}</DialogTitle>
            <DialogDescription>
              Log the customer's message exactly as it arrived — date, time and wording. Check the 7-day window from delivery before deciding.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Order</label>
              <Select value={form.order_id} onValueChange={(v) => setForm({ ...form, order_id: v })} disabled={!!editing}>
                <SelectTrigger><SelectValue placeholder="Pick the order…" /></SelectTrigger>
                <SelectContent>
                  {pickerOrders.map((o) => {
                    const w = returnWindowFor(o, 7);
                    const win = w.notDelivered ? "not delivered yet" : w.inWindow ? `${w.daysLeft}d left in window` : "window closed";
                    return (
                      <SelectItem key={o.id} value={o.id}>
                        {o.order_number || o.id.slice(0, 8)} · {o.product_name} · {o.status} · {win}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {selectedOrder && selectedWindow && (
                <p className={`text-xs mt-1.5 ${selectedWindow.inWindow ? "text-teal-400" : selectedWindow.expired ? "text-red-400" : "text-muted-foreground"}`}>
                  {selectedWindow.notDelivered
                    ? "Not delivered yet — the 7-day window starts on delivery."
                    : selectedWindow.inWindow
                      ? `Delivered ${formatDate(selectedWindow.deliveredAt)} — return window open, ${selectedWindow.daysLeft} day(s) left (until ${selectedWindow.deadline ? formatDate(selectedWindow.deadline.toISOString()) : "—"}).`
                      : `Delivered ${formatDate(selectedWindow.deliveredAt)} — return window closed on ${selectedWindow.deadline ? formatDate(selectedWindow.deadline.toISOString()) : "—"}. A late return is not eligible under the 7-day rule — log the decision with the reason.`}
                </p>
              )}
              {selectedOrder && (
                <p className="text-xs text-muted-foreground mt-1">
                  Profit on this order: {(() => { const p = orderProfit(selectedOrder); return p === null ? "unknown" : formatPKR(p); })()} — this is what gets reversed on a refund/replacement.
                </p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Reason</label>
              <Select value={form.reason} onValueChange={(v) => setForm({ ...form, reason: v })}>
                <SelectTrigger><SelectValue placeholder="Choose a reason…" /></SelectTrigger>
                <SelectContent>
                  {RETURN_REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">When did the customer's message arrive?</label>
              <Input type="datetime-local" value={form.message_at} onChange={(e) => setForm({ ...form, message_at: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Exact message text (copy it word for word)</label>
              <Textarea value={form.message_text} onChange={(e) => setForm({ ...form, message_text: e.target.value })} placeholder="Paste the customer's WhatsApp / email message exactly…" className="min-h-[70px]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Markaz return status</label>
                <Select value={form.markaz_return_status} onValueChange={(v) => setForm({ ...form, markaz_return_status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MARKAZ_RETURN_STATUSES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Markaz return reference</label>
                <Input placeholder="Reference from Markaz" value={form.markaz_return_reference} onChange={(e) => setForm({ ...form, markaz_return_reference: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Pickup status</label>
                <Select value={form.pickup_status} onValueChange={(v) => setForm({ ...form, pickup_status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_arranged">Not arranged</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="picked_up">Picked up</SelectItem>
                    <SelectItem value="received">Received</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Pickup date</label>
                <Input type="date" value={form.pickup_date} onChange={(e) => setForm({ ...form, pickup_date: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Outcome</label>
                <Select value={form.outcome} onValueChange={(v) => setForm({ ...form, outcome: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {RETURN_OUTCOMES.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Profit reversed (Rs)</label>
                <Input type="number" placeholder={selectedOrder ? String(orderProfit(selectedOrder) ?? "") : "Order profit"} value={form.profit_reversed_pkr} onChange={(e) => setForm({ ...form, profit_reversed_pkr: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Return delivery cost (Rs)</label>
                <Input type="number" placeholder="e.g. 165" value={form.return_delivery_cost_pkr} onChange={(e) => setForm({ ...form, return_delivery_cost_pkr: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Return delivery paid by</label>
                <Select value={form.return_delivery_paid_by} onValueChange={(v) => setForm({ ...form, return_delivery_paid_by: v })}>
                  <SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="us">Us (Gen Z Storee)</SelectItem>
                    <SelectItem value="markaz">Markaz / seller</SelectItem>
                    <SelectItem value="customer">Customer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Still to verify in the Markaz app (reseller side): the exact return-request path on a reseller order, who pays return delivery on a reseller order, and how a COD refund reaches the customer. Check before the first real return arrives.
            </p>
            <Button onClick={handleSave} className="w-full">{editing ? "Save changes" : "Log return"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminReturns;
