// Gen Z Storee — reseller control-room workflow (admin panel only).
//
// The store never holds stock: Markaz holds it, ships it and collects the
// COD cash. The admin panel's job is to move each website order through
// the reseller pipeline and to know exactly what each order earned.
//
// Order lifecycle:
//   pending -> confirmed -> markaz_placed -> shipped -> delivered
//   -> payout_received -> closed
// Diversions at any point: cancelled / returned / refused (with a reason).
// Archived orders are hidden, never deleted.
//
// WhatsApp: the business WhatsApp (03263820112) is logged in via
// WhatsApp Web in the device browser. The confirmation message is
// prepared here (prepareWhatsAppConfirmation is the single source of the
// text), sent from WhatsApp Web — a browser task to wa.me/<customer number>
// with the prepared text — and then marked sent in the panel. This file
// itself sends nothing: there is NO WhatsApp API integration, and the
// function returns sent: false because sending happens in the browser.
//
// NO AUTO-PLACEMENT (Gen, 2026-12-03 — waiting period 12 hours): a
// Markaz order is placed ONLY when the customer explicitly confirms
// (reply 1). There is no timer, no auto-confirm and no auto-place
// anywhere in this workflow. If the customer does not reply within 12
// hours, the order is NOT placed — a reminder is sent instead, using the
// manual confirmation reminder / last-call flow below
// (confirmation_reminder_at / confirmation_last_call_at are manual
// follow-up logs only). An order whose customer never replies stays
// unconfirmed; the admin follows up and eventually cancels it with a
// reason. It is never sent to Markaz — the customer might just be busy.

import { supabase } from "@/integrations/supabase/client";

export const BUSINESS_WHATSAPP_NUMBER = "03263820112";
export const BUSINESS_WHATSAPP_INTL = "923263820112";
export const BUSINESS_EMAIL = "Supportgenz@gmail.com";

/** Minimal shape of an order the workflow needs. */
export interface WorkflowOrder {
  id: string;
  order_number?: string | null;
  product_name: string;
  product_price: string;
  customer_name?: string | null;
  customer_email?: string | null;
  customer_phone?: string | null;
  status: string;
  total?: number | null;
  subtotal?: number | null;
  shipping_address?: any;
  country?: string | null;
  notes?: string | null;
  created_at: string;
  updated_at?: string;
  markaz_order_id?: string | null;
  markaz_status?: string | null;
  cod_status?: string | null;
  cod_collected_at?: string | null;
  payout_status?: string | null;
  payout_method?: string | null;
  payout_received_at?: string | null;
  payout_reference?: string | null;
  return_status?: string | null;
  expected_delivery_date?: string | null;
  delivered_at?: string | null;
  cancel_reason?: string | null;
  confirmation_sent_at?: string | null;
  confirmation_reminder_at?: string | null;
  confirmation_last_call_at?: string | null;
}

/** Every status the workflow knows, in pipeline order. */
export const ORDER_PIPELINE = [
  "pending",
  "confirmed",
  "markaz_placed",
  "shipped",
  "delivered",
  "payout_received",
  "closed",
] as const;

export const ORDER_STATUS_META: Record<string, { label: string; hint: string; badge: string; dot: string }> = {
  pending: {
    label: "New — unconfirmed",
    hint: "Order landed. Confirm with the customer before anything goes to Markaz.",
    badge: "bg-orange-400/10 text-orange-400",
    dot: "bg-orange-400",
  },
  confirmed: {
    label: "Customer confirmed",
    hint: "Customer confirmed on WhatsApp/email. Ready to place on Markaz.",
    badge: "bg-blue-400/10 text-blue-400",
    dot: "bg-blue-400",
  },
  markaz_placed: {
    label: "Markaz order placed",
    hint: "Matching Markaz order placed by serial number. Waiting on Markaz to ship.",
    badge: "bg-cyan-400/10 text-cyan-400",
    dot: "bg-cyan-400",
  },
  shipped: {
    label: "Shipped / in transit",
    hint: "Markaz handed the parcel to the courier. Customer told it is on the way.",
    badge: "bg-purple-400/10 text-purple-400",
    dot: "bg-purple-400",
  },
  delivered: {
    label: "Delivered & COD collected",
    hint: "Cash collected at the door. The 7-day return window runs from delivery.",
    badge: "bg-green-400/10 text-green-400",
    dot: "bg-green-400",
  },
  payout_received: {
    label: "Payout received",
    hint: "Markaz paid the profit out. Matched to this order.",
    badge: "bg-teal-400/10 text-teal-400",
    dot: "bg-teal-400",
  },
  closed: {
    label: "Closed",
    hint: "Finished — money in, nothing outstanding.",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  cancelled: {
    label: "Cancelled",
    hint: "Cancelled before shipping — never send a Markaz order for this.",
    badge: "bg-red-400/10 text-red-400",
    dot: "bg-red-400",
  },
  returned: {
    label: "Returned",
    hint: "Customer sent it back. See the Returns section for the full log.",
    badge: "bg-amber-400/10 text-amber-400",
    dot: "bg-amber-400",
  },
  refused: {
    label: "Refused",
    hint: "Customer refused the COD parcel. The return delivery cost falls on us.",
    badge: "bg-red-400/10 text-red-400",
    dot: "bg-red-400",
  },
  archived: {
    label: "Archived",
    hint: "Hidden from the default list. Kept for records — never deleted.",
    badge: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
};

export const statusLabel = (s: string) => ORDER_STATUS_META[s]?.label ?? s;

export interface WorkflowField {
  key: string;
  label: string;
  type: "text" | "date" | "select" | "textarea" | "number";
  placeholder?: string;
  options?: { value: string; label: string }[];
  required: boolean;
  /** Order column this field writes to (defaults to the field key). */
  column?: string;
}

export interface WorkflowAction {
  id: string;
  label: string;
  /** Status the order moves to. */
  to: string;
  eventType: string;
  /** Fields the admin must fill before this step can run. */
  requires: WorkflowField[];
  /** Extra order columns set by this step (e.g. cod_status). */
  sets?: Record<string, unknown>;
  /** Extra order columns cleared by this step. */
  clears?: string[];
  danger?: boolean;
}

const CANCEL_FIELD: WorkflowField = {
  key: "cancel_reason",
  label: "Reason (required)",
  type: "textarea",
  placeholder: "e.g. Customer did not reply after 3 follow-ups",
  required: true,
};

const MARKAZ_ID_FIELD: WorkflowField = {
  key: "markaz_order_id",
  label: "Markaz order ID (required)",
  type: "text",
  placeholder: "The order number from Markaz — copy it exactly",
  required: true,
};

const EXPECTED_DELIVERY_FIELD: WorkflowField = {
  key: "expected_delivery_date",
  label: "Expected delivery date (required)",
  type: "date",
  required: true,
};

const PAYOUT_METHOD_FIELD: WorkflowField = {
  key: "payout_method",
  label: "Payout method (required)",
  type: "select",
  options: [
    { value: "JazzCash", label: "JazzCash" },
    { value: "Easypaisa", label: "Easypaisa" },
    { value: "Bank transfer", label: "Bank transfer" },
    { value: "Other", label: "Other" },
  ],
  required: true,
};

const PAYOUT_REF_FIELD: WorkflowField = {
  key: "payout_reference",
  label: "Payout reference / transaction ID",
  type: "text",
  placeholder: "JazzCash transaction ID, if shown",
  required: false,
};

/** The next step(s) available from each status. */
export const NEXT_ACTIONS: Record<string, WorkflowAction[]> = {
  pending: [
    {
      id: "confirm",
      label: "Customer confirmed",
      to: "confirmed",
      eventType: "customer_confirmed",
      requires: [],
      sets: {},
    },
    {
      id: "cancel",
      label: "Cancel order",
      to: "cancelled",
      eventType: "cancelled",
      requires: [CANCEL_FIELD],
      danger: true,
    },
  ],
  confirmed: [
    {
      id: "markaz",
      label: "Markaz order placed",
      to: "markaz_placed",
      eventType: "markaz_placed",
      requires: [MARKAZ_ID_FIELD, EXPECTED_DELIVERY_FIELD],
      sets: { markaz_status: "placed" },
    },
    {
      id: "cancel",
      label: "Cancel order",
      to: "cancelled",
      eventType: "cancelled",
      requires: [CANCEL_FIELD],
      danger: true,
    },
  ],
  markaz_placed: [
    {
      id: "ship",
      label: "Mark shipped",
      to: "shipped",
      eventType: "shipped",
      requires: [EXPECTED_DELIVERY_FIELD],
      sets: { markaz_status: "shipped", fulfillment_status: "shipped" },
    },
    {
      id: "cancel",
      label: "Cancel order",
      to: "cancelled",
      eventType: "cancelled",
      requires: [CANCEL_FIELD],
      danger: true,
    },
  ],
  shipped: [
    {
      id: "deliver",
      label: "Delivered & COD collected",
      to: "delivered",
      eventType: "delivered",
      requires: [],
      sets: {
        cod_status: "collected",
        cod_collected_at: "NOW",
        delivered_at: "NOW",
        markaz_status: "delivered",
        fulfillment_status: "delivered",
        payment_status: "paid",
      },
    },
    {
      id: "refuse",
      label: "Customer refused parcel",
      to: "refused",
      eventType: "refused",
      requires: [
        {
          key: "cancel_reason",
          label: "What happened? (required)",
          type: "textarea",
          placeholder: "e.g. Customer refused at the door — return delivery cost is on us",
          required: true,
        },
        {
          key: "return_delivery_cost_note",
          label: "Return delivery cost (Rs, if known)",
          type: "number",
          placeholder: "e.g. 165",
          required: false,
        },
      ],
      sets: { cod_status: "refused", markaz_status: "issue" },
      danger: true,
    },
  ],
  delivered: [
    {
      id: "payout",
      label: "Payout received",
      to: "payout_received",
      eventType: "payout_received",
      requires: [PAYOUT_METHOD_FIELD, PAYOUT_REF_FIELD],
      sets: { payout_status: "received", payout_received_at: "NOW" },
    },
    {
      id: "return",
      label: "Start a return",
      to: "returned",
      eventType: "returned",
      requires: [],
      sets: { return_status: "requested" },
    },
  ],
  payout_received: [
    {
      id: "close",
      label: "Close order",
      to: "closed",
      eventType: "closed",
      requires: [],
      sets: {},
    },
  ],
  returned: [
    {
      id: "close",
      label: "Close order (return resolved)",
      to: "closed",
      eventType: "closed",
      requires: [],
      sets: {},
    },
  ],
  refused: [
    {
      id: "close",
      label: "Close order",
      to: "closed",
      eventType: "closed",
      requires: [],
      sets: {},
    },
  ],
  closed: [],
  cancelled: [],
  archived: [],
};

export const nextActionsFor = (status: string): WorkflowAction[] =>
  NEXT_ACTIONS[status] ?? [];

/** Pipeline position (0-based) for the stepper; -1 for diversions. */
export const pipelineIndex = (status: string): number =>
  (ORDER_PIPELINE as readonly string[]).indexOf(status);

// ------------------------------------------------------------------
// Timeline events (order_events table)
// ------------------------------------------------------------------

export interface OrderEvent {
  id: string;
  order_id: string;
  event_type: string;
  note: string | null;
  created_at: string;
}

export const EVENT_LABELS: Record<string, string> = {
  placed: "Order placed on the website",
  confirmation_prepared: "Confirmation message prepared — send it via WhatsApp Web, then mark it sent",
  confirmation_sent: "Confirmation sent to the customer",
  confirmation_reminder: "Confirmation reminder sent",
  confirmation_last_call: "Last call — still waiting for the customer's confirmation",
  customer_confirmed: "Customer confirmed the order",
  address_changed: "Delivery address changed",
  markaz_placed: "Markaz order placed",
  shipped: "Shipped by Markaz",
  delivered: "Delivered — COD collected",
  review_requested: "Review requested from the customer",
  cod_collected: "COD cash collected",
  payout_received: "Payout received from Markaz",
  closed: "Order closed",
  cancelled: "Order cancelled",
  refused: "Parcel refused by the customer",
  returned: "Return started",
  note: "Admin note",
};

export const eventLabel = (t: string) => EVENT_LABELS[t] ?? t;

export async function logOrderEvent(
  orderId: string,
  eventType: string,
  note?: string | null
): Promise<boolean> {
  const { error } = await (supabase as any).from("order_events").insert({
    order_id: orderId,
    event_type: eventType,
    note: note || null,
  });
  if (error) {
    console.error("Could not log order event:", error);
    return false;
  }
  return true;
}

export async function fetchOrderEvents(orderId: string): Promise<OrderEvent[]> {
  const { data, error } = await (supabase as any)
    .from("order_events")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data as OrderEvent[];
}

/** Run one workflow step: update the order, then log the timeline event.
 *  `values` are the required-field answers keyed by field key. */
export async function runWorkflowStep(
  order: WorkflowOrder,
  action: WorkflowAction,
  values: Record<string, string>
): Promise<{ ok: boolean; error?: string }> {
  const patch: Record<string, unknown> = {
    status: action.to,
    updated_at: new Date().toISOString(),
  };
  for (const f of action.requires) {
    const v = (values[f.key] || "").trim();
    if (f.required && !v) return { ok: false, error: `${f.label} is required for this step.` };
    if (v) patch[f.column ?? f.key] = f.type === "number" ? Number(v) : v;
  }
  for (const [k, v] of Object.entries(action.sets ?? {})) {
    patch[k] = v === "NOW" ? new Date().toISOString() : v;
  }
  for (const k of action.clears ?? []) patch[k] = null;
  // "return_delivery_cost_note" is only a note, not an order column.
  delete patch.return_delivery_cost_note;

  const { error } = await (supabase as any).from("orders").update(patch).eq("id", order.id);
  if (error) return { ok: false, error: error.message };

  const noteParts: string[] = [];
  if (values.markaz_order_id) noteParts.push(`Markaz order ${values.markaz_order_id}`);
  if (values.expected_delivery_date) noteParts.push(`expected delivery ${values.expected_delivery_date}`);
  if (values.cancel_reason) noteParts.push(values.cancel_reason);
  if (values.payout_method) noteParts.push(`${values.payout_method}${values.payout_reference ? ` · ref ${values.payout_reference}` : ""}`);
  if (values.return_delivery_cost_note) noteParts.push(`return delivery cost Rs ${values.return_delivery_cost_note}`);
  await logOrderEvent(order.id, action.eventType, noteParts.join(" — ") || null);
  return { ok: true };
}

// ------------------------------------------------------------------
// WhatsApp confirmation (sent via WhatsApp Web — see prepareWhatsAppConfirmation)
// ------------------------------------------------------------------

export interface ConfirmationDraft {
  /** Always false — this function only prepares the text. Sending happens
   *  via WhatsApp Web in the browser; the panel then marks it sent. */
  sent: boolean;
  message: string;
  notice: string;
}

const money = (n: number | null | undefined) =>
  typeof n === "number" && n > 0 ? `Rs ${n.toLocaleString("en-PK")}` : null;

/** The exact confirmation text, in the store's voice. */
export function buildConfirmationMessage(order: WorkflowOrder): string {
  const total = money(order.total) ?? order.product_price;
  const lines = [
    `Assalam-o-Alaikum ${order.customer_name || "customer"}, this is Gen Z Storee.`,
    ``,
    `Your order ${order.order_number || ""} is received:`,
    `• ${order.product_name}`,
    `• Total: ${total} — Cash on Delivery`,
    order.shipping_address?.city ? `• Delivery to: ${order.shipping_address.city}` : ``,
    ``,
    `Please reply within 12 hours:`,
    `1 — to CONFIRM this order`,
    `2 — to CHANGE the delivery address`,
    `3 — to CANCEL the order`,
    ``,
    `If we don't hear from you, we will NOT dispatch your order — we will send you a reminder. Your order is only placed once you confirm.`,
    `Delivery across Pakistan in 3–5 days.`,
    `Gen Z Storee — ${BUSINESS_WHATSAPP_NUMBER}`,
  ];
  return lines.filter((l) => l !== "").join("\n");
}

/**
 * Prepares the confirmation message text — the single source of the
 * message. It sends nothing itself: the message is sent from the
 * business WhatsApp (03263820112) via WhatsApp Web in the browser
 * (open wa.me/<customer number>, paste the text, send), and then marked
 * sent in the panel. Do NOT wire an API here — there is no WhatsApp API
 * integration; the route is WhatsApp Web. Returns sent: false because
 * sending happens outside this function.
 */
export function prepareWhatsAppConfirmation(order: WorkflowOrder): ConfirmationDraft {
  return {
    sent: false,
    message: buildConfirmationMessage(order),
    notice:
      `Send this to ${order.customer_phone || "the customer"} from the business WhatsApp ` +
      `${BUSINESS_WHATSAPP_NUMBER} via WhatsApp Web — open wa.me/<customer number> in the browser, paste the message and send — then mark it sent in the panel.`,
  };
}

/** Email fallback: a mailto link with the same confirmation text. */
export function confirmationMailto(order: WorkflowOrder): string | null {
  if (!order.customer_email) return null;
  const subject = `Please confirm your Gen Z Storee order ${order.order_number || ""}`;
  const body = buildConfirmationMessage(order);
  return `mailto:${order.customer_email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// ------------------------------------------------------------------
// Review request (sent after delivery, by hand via WhatsApp Web)
// ------------------------------------------------------------------

/** The exact review-request text, in the store's voice. Sent after the
 *  order is delivered, asking the customer to share their experience.
 *  No incentive is offered — real reviews only, never bought. */
export function buildReviewRequestMessage(order: WorkflowOrder): string {
  const lines = [
    `Assalam-o-Alaikum ${order.customer_name || "customer"}, this is Gen Z Storee.`,
    ``,
    `Your order ${order.order_number || ""} (${order.product_name}) was delivered — we hope you love it.`,
    ``,
    `Could you share a quick review? Just reply here with a few words about the product — it helps other shoppers in Pakistan choose with confidence.`,
    ``,
    `Thank you for shopping with Gen Z Storee — ${BUSINESS_WHATSAPP_NUMBER}`,
  ];
  return lines.filter((l) => l !== "").join("\n");
}

/**
 * Prepares the review-request message — same shape as the confirmation
 * draft; sends nothing itself. The admin sends it from the business
 * WhatsApp via WhatsApp Web after delivery, then logs it in the panel.
 * Do NOT wire an API here — there is no WhatsApp API integration.
 */
export function prepareReviewRequest(order: WorkflowOrder): ConfirmationDraft {
  return {
    sent: false,
    message: buildReviewRequestMessage(order),
    notice:
      `Send this to ${order.customer_phone || "the customer"} from the business WhatsApp ` +
      `${BUSINESS_WHATSAPP_NUMBER} via WhatsApp Web after the order is delivered — then log it in the panel.`,
  };
}

// ------------------------------------------------------------------
// Returns — 7-day window from delivery
// ------------------------------------------------------------------

export const RETURN_REASONS = [
  "Damaged in transit",
  "Defective / not working",
  "Wrong item delivered",
  "Does not match the listing",
  "Does not fit",
  "Changed mind",
  "Other",
];

export const MARKAZ_RETURN_STATUSES = [
  { value: "not_filed", label: "Not filed on Markaz yet" },
  { value: "filed", label: "Filed on Markaz" },
  { value: "pickup_scheduled", label: "Pickup scheduled" },
  { value: "picked_up", label: "Picked up" },
  { value: "received_inspected", label: "Received & inspected" },
  { value: "approved", label: "Return approved" },
  { value: "rejected", label: "Return rejected by Markaz/seller" },
];

export const RETURN_OUTCOMES = [
  { value: "replacement", label: "Replacement sent" },
  { value: "refund", label: "Full refund" },
  { value: "partial_refund", label: "Partial refund" },
  { value: "rejected", label: "Not eligible — no return" },
  { value: "pending", label: "Pending decision" },
];

export interface ReturnWindow {
  deliveredAt: string | null;
  deadline: Date | null;
  daysLeft: number | null;
  inWindow: boolean;
  expired: boolean;
  notDelivered: boolean;
}

/** 7-day return window from the delivery date (Markaz's rule, matched by our policy). */
export function returnWindowFor(order: WorkflowOrder, windowDays = 7): ReturnWindow {
  if (!order.delivered_at) {
    return { deliveredAt: null, deadline: null, daysLeft: null, inWindow: false, expired: false, notDelivered: true };
  }
  const delivered = new Date(order.delivered_at);
  const deadline = new Date(delivered.getTime() + windowDays * 24 * 60 * 60 * 1000);
  const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  return {
    deliveredAt: order.delivered_at,
    deadline,
    daysLeft,
    inWindow: daysLeft >= 0,
    expired: daysLeft < 0,
    notDelivered: false,
  };
}

// ------------------------------------------------------------------
// Markaz stock verification (manual re-check — no automated Markaz calls)
// ------------------------------------------------------------------

export const MARKAZ_STOCK_META: Record<string, { label: string; badge: string }> = {
  unknown: { label: "Not checked", badge: "bg-muted text-muted-foreground" },
  in_stock: { label: "In stock on Markaz", badge: "bg-green-400/10 text-green-400" },
  low: { label: "Low stock on Markaz", badge: "bg-amber-400/10 text-amber-400" },
  out_of_stock: { label: "Out of stock on Markaz", badge: "bg-red-400/10 text-red-400" },
  unavailable: { label: "Listing gone on Markaz", badge: "bg-red-400/10 text-red-400" },
};

export const stockLabel = (s?: string | null) =>
  MARKAZ_STOCK_META[s || "unknown"]?.label ?? "Not checked";

/** A product whose Markaz listing is gone or empty must not take orders. */
export const isDeadListing = (markazStockStatus?: string | null, stock?: number | null) =>
  markazStockStatus === "out_of_stock" || markazStockStatus === "unavailable";

// ------------------------------------------------------------------
// Small helpers
// ------------------------------------------------------------------

export const hoursSince = (iso: string): number =>
  Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60));

export const formatDateTime = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" }) : "—";

export const formatDate = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleDateString("en-PK", { dateStyle: "medium" }) : "—";
