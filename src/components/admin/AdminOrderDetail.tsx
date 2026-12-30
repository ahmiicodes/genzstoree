import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  CheckCircle2, Truck, Package, Clock, XCircle, RotateCcw, MessageCircle,
  Mail, Copy, MapPin, Wallet, ClipboardList, Plus, AlertTriangle, Send, Star,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPKR, parsePriceToNumber } from "@/lib/productStore";
import { useToast } from "@/hooks/use-toast";
import {
  ORDER_PIPELINE, ORDER_STATUS_META, statusLabel, nextActionsFor, pipelineIndex,
  fetchOrderEvents, logOrderEvent, runWorkflowStep, prepareWhatsAppConfirmation,
  confirmationMailto, buildReviewRequestMessage, returnWindowFor, formatDateTime, formatDate, hoursSince, eventLabel,
  type WorkflowOrder, type WorkflowAction, type OrderEvent,
} from "@/lib/adminWorkflow";

export interface DetailOrderItem {
  id: string;
  product_name: string;
  product_image: string | null;
  unit_price: number;
  quantity: number;
  size: string | null;
  line_total: number;
  unit_cost_pkr?: number | null;
  unit_price_pkr?: number | null;
  unit_profit_pkr?: number | null;
  bundle_tier?: number | null;
}

export interface DetailOrder extends WorkflowOrder {
  tracking_number?: string | null;
  tracking_carrier?: string | null;
  fulfillment_status?: string | null;
  payment_status?: string | null;
  shipping_total?: number | null;
}

interface OrderReturnRow {
  id: string;
  reason: string | null;
  message_at: string | null;
  markaz_return_status: string | null;
  outcome: string | null;
  created_at: string;
}

interface AdminOrderDetailProps {
  order: DetailOrder;
  items: DetailOrderItem[];
  orderProfit: number | null;
  onClose: () => void;
  onRefresh: () => void;
  onGoToReturns: () => void;
}

const PK_COURIERS = ["TCS", "Leopards", "M&P", "PostEx"];

const AdminOrderDetail = ({ order: initialOrder, items, orderProfit, onClose, onRefresh, onGoToReturns }: AdminOrderDetailProps) => {
  const { toast } = useToast();
  const [order, setOrder] = useState<DetailOrder>(initialOrder);
  const [events, setEvents] = useState<OrderEvent[]>([]);
  const [returns, setReturns] = useState<OrderReturnRow[]>([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [activeAction, setActiveAction] = useState<WorkflowAction | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [running, setRunning] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState({ line1: "", line2: "", city: "" });
  const [copied, setCopied] = useState(false);
  const [copiedReview, setCopiedReview] = useState(false);
  const [trackingDraft, setTrackingDraft] = useState({ number: "", carrier: "" });
  const [markazDraft, setMarkazDraft] = useState({ id: "", status: "", expected: "" });
  const [payoutDraft, setPayoutDraft] = useState({ method: "", reference: "" });

  const loadEvents = async () => setEvents(await fetchOrderEvents(order.id));
  const loadReturns = async () => {
    const { data } = await (supabase as any).from("order_returns").select("id,reason,message_at,markaz_return_status,outcome,created_at").eq("order_id", order.id).order("created_at", { ascending: false });
    if (Array.isArray(data)) setReturns(data as OrderReturnRow[]);
  };

  useEffect(() => {
    loadEvents();
    loadReturns();
    setTrackingDraft({ number: order.tracking_number || "", carrier: order.tracking_carrier || "" });
    setMarkazDraft({ id: order.markaz_order_id || "", status: order.markaz_status || "not_placed", expected: order.expected_delivery_date || "" });
    setPayoutDraft({ method: order.payout_method || "", reference: order.payout_reference || "" });
    const a = order.shipping_address || {};
    setAddressDraft({ line1: a.line1 || "", line2: a.line2 || "", city: a.city || "" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id]);

  const reloadOrder = async () => {
    const { data } = await supabase.from("orders").select("*").eq("id", order.id).single();
    if (data) setOrder(data as DetailOrder);
    await loadEvents();
    await loadReturns();
    onRefresh();
  };

  const patchOrder = async (patch: Record<string, unknown>, note?: string) => {
    const { error } = await (supabase as any).from("orders").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", order.id);
    if (error) { toast({ title: "Update failed", description: error.message, variant: "destructive" }); return false; }
    if (note) await logOrderEvent(order.id, "note", note);
    await reloadOrder();
    return true;
  };

  const runAction = async () => {
    if (!activeAction) return;
    setRunning(true);
    const res = await runWorkflowStep(order, activeAction, fieldValues);
    setRunning(false);
    if (!res.ok) { toast({ title: "Could not move the order", description: res.error, variant: "destructive" }); return; }
    toast({ title: `Order moved to “${statusLabel(activeAction.to)}”` });
    setActiveAction(null);
    setFieldValues({});
    await reloadOrder();
  };

  const addNote = async () => {
    if (!noteDraft.trim()) return;
    await logOrderEvent(order.id, "note", noteDraft.trim());
    setNoteDraft("");
    await loadEvents();
    toast({ title: "Note added to the timeline" });
  };

  // --- Confirmation (WhatsApp Web + email fallback) -----------------
  const draft = prepareWhatsAppConfirmation(order);
  const mailto = confirmationMailto(order);

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(draft.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Message copied — send it from the business WhatsApp" });
    } catch {
      toast({ title: "Copy failed — select the text manually", variant: "destructive" });
    }
  };

  const markConfirmation = async (kind: "sent" | "reminder" | "last_call") => {
    const now = new Date().toISOString();
    const col = kind === "sent" ? "confirmation_sent_at" : kind === "reminder" ? "confirmation_reminder_at" : "confirmation_last_call_at";
    const ev = kind === "sent" ? "confirmation_sent" : kind === "reminder" ? "confirmation_reminder" : "confirmation_last_call";
    const ok = await patchOrder({ [col]: now });
    if (ok) {
      await logOrderEvent(order.id, ev, kind === "sent" ? "Sent from the business WhatsApp via WhatsApp Web" : undefined);
      await loadEvents();
      toast({ title: kind === "sent" ? "Marked as sent" : kind === "reminder" ? "Reminder logged" : "Last call logged" });
    }
  };

  // --- Review request (after delivery, by hand via WhatsApp Web) ---
  const reviewMessage = buildReviewRequestMessage(order);

  const copyReviewMessage = async () => {
    try {
      await navigator.clipboard.writeText(reviewMessage);
      setCopiedReview(true);
      setTimeout(() => setCopiedReview(false), 2000);
      toast({ title: "Review request copied — send it from the business WhatsApp" });
    } catch {
      toast({ title: "Copy failed — select the text manually", variant: "destructive" });
    }
  };

  const logReviewAsked = async () => {
    await logOrderEvent(order.id, "review_requested", "Asked on WhatsApp via WhatsApp Web after delivery");
    await loadEvents();
    toast({ title: "Review request logged" });
  };

  const saveAddress = async () => {
    const next = { ...(order.shipping_address || {}), line1: addressDraft.line1, line2: addressDraft.line2 || undefined, city: addressDraft.city };
    const ok = await patchOrder({ shipping_address: next });
    if (ok) {
      await logOrderEvent(order.id, "address_changed", `New address: ${addressDraft.line1}, ${addressDraft.city}`);
      await loadEvents();
      setEditingAddress(false);
      toast({ title: "Address updated" });
    }
  };

  const saveTracking = async () => {
    const ok = await patchOrder({
      tracking_number: trackingDraft.number || null,
      tracking_carrier: trackingDraft.carrier || null,
    });
    if (ok) toast({ title: "Tracking saved" });
  };

  const saveMarkaz = async () => {
    const ok = await patchOrder({
      markaz_order_id: markazDraft.id || null,
      markaz_status: markazDraft.status === "not_placed" ? null : markazDraft.status,
      expected_delivery_date: markazDraft.expected || null,
    });
    if (ok) toast({ title: "Markaz details saved" });
  };

  const savePayout = async () => {
    const ok = await patchOrder({
      payout_method: payoutDraft.method || null,
      payout_reference: payoutDraft.reference || null,
    });
    if (ok) toast({ title: "Payout details saved" });
  };

  const actions = nextActionsFor(order.status);
  const idx = pipelineIndex(order.status);
  const isDiversion = ["cancelled", "returned", "refused"].includes(order.status);
  const rw = returnWindowFor(order, 7);
  const orderTotal = typeof order.total === "number" && order.total > 0 ? order.total : parsePriceToNumber(order.product_price);
  const unconfirmedHours = order.status === "pending" ? hoursSince(order.created_at) : 0;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            Order {order.order_number || order.id.slice(0, 8)}
          </DialogTitle>
          <DialogDescription>
            Placed {formatDateTime(order.created_at)} · {statusLabel(order.status)}
          </DialogDescription>
        </DialogHeader>

        {/* Pipeline stepper */}
        <div className="glass-card p-4">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-3">Order pipeline</p>
          <div className="flex items-center gap-1 flex-wrap">
            {ORDER_PIPELINE.map((s, i) => {
              const done = idx >= 0 && i < idx;
              const current = i === idx;
              return (
                <div key={s} className="flex items-center gap-1">
                  <div className="flex flex-col items-center gap-1 w-12">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      current ? "bg-gold text-black" : done ? "bg-teal-400/20 text-teal-400" : "bg-muted text-muted-foreground"
                    }`}>
                      {done ? "✓" : i + 1}
                    </div>
                    <span className={`text-[9px] text-center leading-tight ${current ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                      {ORDER_STATUS_META[s].label.split(" ")[0]}
                    </span>
                  </div>
                  {i < ORDER_PIPELINE.length - 1 && <div className={`w-3 h-0.5 ${done ? "bg-teal-400" : "bg-border"}`} />}
                </div>
              );
            })}
          </div>
          {isDiversion && (
            <p className="text-xs text-amber-400 mt-3 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              This order left the pipeline: {statusLabel(order.status)}
              {order.cancel_reason ? ` — ${order.cancel_reason}` : ""}
            </p>
          )}
          <p className="text-xs text-muted-foreground mt-2">{ORDER_STATUS_META[order.status]?.hint}</p>
        </div>

        {/* Workflow actions */}
        {actions.length > 0 && (
          <div className="glass-card p-4 space-y-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Next step</p>
            <div className="flex gap-2 flex-wrap">
              {actions.map((a) => (
                <Button
                  key={a.id}
                  size="sm"
                  variant={a.danger ? "destructive" : activeAction?.id === a.id ? "default" : "outline"}
                  onClick={() => { setActiveAction(activeAction?.id === a.id ? null : a); setFieldValues({}); }}
                >
                  {a.label}
                </Button>
              ))}
            </div>
            {activeAction && (
              <div className="space-y-3 rounded-md border border-border/50 bg-background/60 p-3">
                <p className="text-xs text-muted-foreground">
                  Move to <span className="font-semibold text-foreground">“{statusLabel(activeAction.to)}”</span>.
                  {activeAction.id === "markaz" && " The Markaz order must already be placed — paste its ID here."}
                  {activeAction.id === "deliver" && " Only do this when the courier actually delivered and the cash was collected. After marking delivered, ask the customer for a review — see the review card below."}
                </p>
                {activeAction.requires.map((f) => (
                  <div key={f.key}>
                    <label className="text-xs font-medium text-foreground mb-1.5 block">{f.label}</label>
                    {f.type === "textarea" ? (
                      <Textarea
                        value={fieldValues[f.key] || ""}
                        onChange={(e) => setFieldValues({ ...fieldValues, [f.key]: e.target.value })}
                        placeholder={f.placeholder}
                      />
                    ) : f.type === "select" ? (
                      <Select value={fieldValues[f.key] || ""} onValueChange={(v) => setFieldValues({ ...fieldValues, [f.key]: v })}>
                        <SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger>
                        <SelectContent>
                          {(f.options || []).map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        type={f.type}
                        value={fieldValues[f.key] || ""}
                        onChange={(e) => setFieldValues({ ...fieldValues, [f.key]: e.target.value })}
                        placeholder={f.placeholder}
                      />
                    )}
                  </div>
                ))}
                <Button size="sm" onClick={runAction} disabled={running} className="w-full">
                  {running ? "Saving…" : `Confirm — move to “${statusLabel(activeAction.to)}”`}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Customer confirmation */}
        <div className="glass-card p-4 space-y-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
            <MessageCircle className="w-3 h-3" /> Customer confirmation — WhatsApp
          </p>
          {order.status === "pending" && unconfirmedHours >= 4 && (
            <p className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2">
              Unconfirmed for {unconfirmedHours}h — send a reminder. Never place a Markaz order until the customer confirms; a refused parcel costs us the return delivery.
            </p>
          )}
          <div className="text-[11px] space-y-1 text-muted-foreground">
            <p>Sent: <span className="text-foreground">{order.confirmation_sent_at ? formatDateTime(order.confirmation_sent_at) : "not yet"}</span></p>
            <p>Reminder: <span className="text-foreground">{order.confirmation_reminder_at ? formatDateTime(order.confirmation_reminder_at) : "—"}</span> · Last call: <span className="text-foreground">{order.confirmation_last_call_at ? formatDateTime(order.confirmation_last_call_at) : "—"}</span></p>
          </div>
          <div className="rounded-md bg-background/60 border border-border/50 p-3">
            <p className="text-[11px] text-muted-foreground mb-2">Message to send to {order.customer_phone || "the customer"}:</p>
            <p className="text-xs text-foreground whitespace-pre-wrap">{draft.message}</p>
          </div>
          <p className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg px-3 py-2 flex items-start gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {draft.notice}
          </p>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={copyMessage} className="gap-1.5">
              <Copy className="w-3.5 h-3.5" /> {copied ? "Copied" : "Copy message"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => markConfirmation("sent")} className="gap-1.5">
              <Send className="w-3.5 h-3.5" /> Mark as sent (by hand)
            </Button>
            <Button size="sm" variant="outline" onClick={() => markConfirmation("reminder")} className="gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Log reminder
            </Button>
            <Button size="sm" variant="outline" onClick={() => markConfirmation("last_call")} className="gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Log last call
            </Button>
            {mailto && (
              <a href={mailto} target="_blank" rel="noreferrer">
                <Button size="sm" variant="outline" className="gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email instead
                </Button>
              </a>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            No Markaz order until the customer replies 1 (confirm). Reply 2 = change the address below, reply 3 = cancel with a reason.
          </p>
        </div>

        {/* Ask for a review — only after delivery. Real customer reviews
            are what build trust for the next buyer. Sent by hand via
            WhatsApp Web, never auto-sent. */}
        {["delivered", "payout_received", "closed"].includes(order.status) && (
          <div className="glass-card p-4 space-y-3">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
              <Star className="w-3 h-3" /> Ask for a review — WhatsApp
            </p>
            <p className="text-xs text-muted-foreground">
              Delivered — now ask the customer for a quick review of the product. Send it from the business WhatsApp, then log it here.
            </p>
            <div className="rounded-md bg-background/60 border border-border/50 p-3">
              <p className="text-[11px] text-muted-foreground mb-2">Message to send to {order.customer_phone || "the customer"}:</p>
              <p className="text-xs text-foreground whitespace-pre-wrap">{reviewMessage}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button size="sm" variant="outline" onClick={copyReviewMessage} className="gap-1.5">
                <Copy className="w-3.5 h-3.5" /> {copiedReview ? "Copied" : "Copy review request"}
              </Button>
              <Button size="sm" variant="outline" onClick={logReviewAsked} className="gap-1.5">
                <Send className="w-3.5 h-3.5" /> Log review asked
              </Button>
            </div>
          </div>
        )}

        {/* Customer + address */}
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="glass-card p-4 space-y-1">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1">Customer</p>
            <p className="font-medium text-foreground">{order.customer_name || "—"}</p>
            <p className="text-xs text-muted-foreground">{order.customer_email || "—"}</p>
            <p className="text-xs text-muted-foreground">{order.customer_phone || "—"}</p>
            {order.notes && <p className="text-xs text-foreground whitespace-pre-wrap pt-2 border-t border-border/40 mt-2">Note from customer: {order.notes}</p>}
          </div>
          <div className="glass-card p-4 space-y-1">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-1 flex items-center gap-1.5"><MapPin className="w-3 h-3" />Shipping</p>
            {!editingAddress ? (
              <>
                {order.shipping_address ? (
                  <div className="text-xs text-muted-foreground space-y-0.5">
                    <p>{order.shipping_address.line1}</p>
                    {order.shipping_address.area && <p>{order.shipping_address.area}</p>}
                    {order.shipping_address.address && <p>{order.shipping_address.address}</p>}
                    {order.shipping_address.line2 && <p>{order.shipping_address.line2}</p>}
                    <p>{[order.shipping_address.city, order.shipping_address.state, order.shipping_address.postal_code].filter(Boolean).join(", ")}</p>
                    <p>{order.country}</p>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No address on file</p>
                )}
                <Button size="sm" variant="outline" className="mt-2" onClick={() => setEditingAddress(true)}>Change address</Button>
              </>
            ) : (
              <div className="space-y-2">
                <Input placeholder="Street / house" value={addressDraft.line1} onChange={(e) => setAddressDraft({ ...addressDraft, line1: e.target.value })} />
                <Input placeholder="Area / line 2 (optional)" value={addressDraft.line2} onChange={(e) => setAddressDraft({ ...addressDraft, line2: e.target.value })} />
                <Input placeholder="City" value={addressDraft.city} onChange={(e) => setAddressDraft({ ...addressDraft, city: e.target.value })} />
                <div className="flex gap-2">
                  <Button size="sm" onClick={saveAddress} disabled={!addressDraft.line1 || !addressDraft.city}>Save address</Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingAddress(false)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Items + money */}
        <div className="glass-card p-4">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground mb-3">Items</p>
          {items.length > 0 ? (
            <div className="divide-y divide-border/40">
              {items.map((it) => (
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
            <p className="text-xs text-muted-foreground">{order.product_name} — {order.product_price}</p>
          )}
          <div className="mt-3 pt-3 border-t border-border/50 space-y-1 text-xs">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Shipping</span><span>{formatPKR(order.shipping_total)}</span></div>
            <div className="flex justify-between text-sm font-semibold text-foreground pt-1"><span>Total (GMV — customer paid)</span><span>{formatPKR(orderTotal)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Profit</span><span>{orderProfit === null ? "unknown — enter Markaz cost" : formatPKR(orderProfit)}</span></div>
          </div>
        </div>

        {/* Markaz fulfilment */}
        <div className="glass-card p-4 space-y-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><Truck className="w-3 h-3" />Markaz fulfilment</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Markaz order ID</label>
              <Input placeholder="Markaz order no." value={markazDraft.id} onChange={(e) => setMarkazDraft({ ...markazDraft, id: e.target.value })} onBlur={saveMarkaz} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Markaz status</label>
              <Select value={markazDraft.status} onValueChange={(v) => { setMarkazDraft({ ...markazDraft, status: v }); }}>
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
              <label className="text-xs font-medium text-foreground mb-1.5 block">Expected delivery date</label>
              <Input type="date" value={markazDraft.expected} onChange={(e) => setMarkazDraft({ ...markazDraft, expected: e.target.value })} onBlur={saveMarkaz} />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Courier / tracking</label>
              <div className="flex gap-2">
                <Input placeholder={`Carrier (e.g. ${PK_COURIERS.join(", ")})`} value={trackingDraft.carrier} onChange={(e) => setTrackingDraft({ ...trackingDraft, carrier: e.target.value })} />
                <Input placeholder="Tracking no." value={trackingDraft.number} onChange={(e) => setTrackingDraft({ ...trackingDraft, number: e.target.value })} onBlur={saveTracking} />
              </div>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={saveMarkaz}>Save Markaz details</Button>
          {order.expected_delivery_date && (
            <p className="text-xs text-muted-foreground">Expected delivery: {formatDate(order.expected_delivery_date)}</p>
          )}
        </div>

        {/* Payout */}
        <div className="glass-card p-4 space-y-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><Wallet className="w-3 h-3" />COD &amp; payout</p>
          <div className="text-xs space-y-1 text-muted-foreground">
            <p>COD: <span className="text-foreground">{order.cod_status || "pending"}</span>{order.cod_collected_at ? ` · collected ${formatDateTime(order.cod_collected_at)}` : ""}</p>
            <p>Payout: <span className="text-foreground">{order.payout_status || "pending"}</span>{order.payout_received_at ? ` · received ${formatDateTime(order.payout_received_at)}` : ""}</p>
            <p>Expected profit on this order: <span className="text-foreground">{orderProfit === null ? "unknown" : formatPKR(orderProfit)}</span></p>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Payout method</label>
              <Select value={payoutDraft.method} onValueChange={(v) => setPayoutDraft({ ...payoutDraft, method: v })}>
                <SelectTrigger><SelectValue placeholder="Choose…" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="JazzCash">JazzCash</SelectItem>
                  <SelectItem value="Easypaisa">Easypaisa</SelectItem>
                  <SelectItem value="Bank transfer">Bank transfer</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Payout reference</label>
              <Input placeholder="Transaction ID" value={payoutDraft.reference} onChange={(e) => setPayoutDraft({ ...payoutDraft, reference: e.target.value })} onBlur={savePayout} />
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={savePayout}>Save payout details</Button>
        </div>

        {/* Returns mini-section */}
        <div className="glass-card p-4 space-y-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><RotateCcw className="w-3 h-3" />Returns — 7-day window from delivery</p>
          {rw.notDelivered ? (
            <p className="text-xs text-muted-foreground">The return window starts when the parcel is delivered. This order has not been delivered yet.</p>
          ) : rw.inWindow ? (
            <p className="text-xs text-teal-400">Return window open — {rw.daysLeft} day(s) left (until {rw.deadline ? formatDate(rw.deadline.toISOString()) : "—"}).</p>
          ) : (
            <p className="text-xs text-muted-foreground">Return window closed on {rw.deadline ? formatDate(rw.deadline.toISOString()) : "—"} (delivered {formatDate(rw.deliveredAt)}).</p>
          )}
          {returns.length > 0 ? (
            <div className="divide-y divide-border/40">
              {returns.map((r) => (
                <div key={r.id} className="py-2 text-xs">
                  <p className="text-foreground font-medium">{r.reason || "Return"} · {r.markaz_return_status} · {r.outcome || "pending"}</p>
                  <p className="text-muted-foreground">{r.message_at ? formatDateTime(r.message_at) : formatDateTime(r.created_at)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No returns logged for this order.</p>
          )}
          <Button size="sm" variant="outline" onClick={onGoToReturns} className="gap-1.5">
            <ClipboardList className="w-3.5 h-3.5" /> Open Returns
          </Button>
        </div>

        {/* Timeline */}
        <div className="glass-card p-4 space-y-3">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-center gap-1.5"><Clock className="w-3 h-3" />Timeline</p>
          <div className="flex gap-2">
            <Input placeholder="Add an admin note…" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addNote()} />
            <Button size="sm" onClick={addNote} disabled={!noteDraft.trim()} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> Note</Button>
          </div>
          {events.length === 0 ? (
            <p className="text-xs text-muted-foreground">No events yet — the order placement itself is the first event. (Events are recorded from now on; older orders have no backfilled timeline.)</p>
          ) : (
            <div className="space-y-3">
              {events.map((ev) => (
                <div key={ev.id} className="flex gap-3">
                  <div className="w-2 h-2 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground">
                      {eventLabel(ev.event_type)}
                    </p>
                    <p className="text-xs text-muted-foreground">{ev.note || "—"}</p>
                    <p className="text-[10px] text-muted-foreground/70">{formatDateTime(ev.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {order.status === "cancelled" && order.cancel_reason && (
          <p className="text-xs text-red-400 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5" /> Cancelled: {order.cancel_reason}</p>
        )}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
          Orders are never deleted — cancelled and returned orders stay in Records for the money trail.
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminOrderDetail;
