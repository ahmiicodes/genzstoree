import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Mail, AlertTriangle, RefreshCw, Search, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

// Emails: what each customer received, what got sent, what failed.
// Data source: public.email_send_log. Rows are grouped by message_id —
// the audit ('pending') row carries the exact subject + content the
// customer received; the processor's sent/failed/dlq rows carry the
// delivery outcome. The latest row in a group is the current status.
// Rows written before the body columns existed show "content not stored".

interface EmailLogRow {
  id: string;
  message_id: string | null;
  template_name: string;
  recipient_email: string;
  status: string;
  error_message: string | null;
  subject: string | null;
  body_html: string | null;
  body_text: string | null;
  created_at: string;
}

interface EmailGroup {
  messageId: string;
  template: string;
  recipient: string;
  status: string;
  error: string | null;
  firstSeen: string;
  lastSeen: string;
  subject: string | null;
  bodyHtml: string | null;
  bodyText: string | null;
  attempts: number;
}

interface QueueCounts {
  transactional: number;
  auth: number;
  transactional_dlq: number;
  auth_dlq: number;
}

const STATUS_LABELS: Record<string, string> = {
  sent: "Sent",
  pending: "Queued",
  failed: "Failed",
  rate_limited: "Rate limited — retrying",
  dlq: "Failed — not delivered",
};

const STATUS_CLASS: Record<string, string> = {
  sent: "bg-teal-500/10 text-teal-400 border-teal-500/30",
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  failed: "bg-destructive/10 text-destructive border-destructive/30",
  rate_limited: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  dlq: "bg-destructive/10 text-destructive border-destructive/30",
};

function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

function groupRows(rows: EmailLogRow[]): EmailGroup[] {
  const map = new Map<string, EmailGroup>();
  // Rows arrive newest-first; the first row seen per message is the latest.
  for (const r of rows) {
    const key = r.message_id || r.id;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        messageId: key,
        template: r.template_name,
        recipient: r.recipient_email,
        status: r.status,
        error: r.error_message,
        firstSeen: r.created_at,
        lastSeen: r.created_at,
        subject: r.subject,
        bodyHtml: r.body_html,
        bodyText: r.body_text,
        attempts: 1,
      });
    } else {
      existing.attempts += 1;
      if (r.created_at < existing.firstSeen) existing.firstSeen = r.created_at;
      // The audit ('pending') row carries the content — keep it even
      // when a later sent/failed/dlq row is the current status.
      if (r.status === "pending") {
        if (r.subject) existing.subject = r.subject;
        if (r.body_html) existing.bodyHtml = r.body_html;
        if (r.body_text) existing.bodyText = r.body_text;
      }
    }
  }
  return [...map.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}

const AdminEmails = () => {
  const [rows, setRows] = useState<EmailLogRow[]>([]);
  const [queue, setQueue] = useState<QueueCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [templateFilter, setTemplateFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<EmailGroup | null>(null);
  const [viewMode, setViewMode] = useState<"html" | "text">("html");

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    const { data, error } = await (supabase as any)
      .from("email_send_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) {
      setLoadError(error.message);
    } else if (Array.isArray(data)) {
      setRows(data as EmailLogRow[]);
    }
    try {
      const { data: qData } = await (supabase as any).rpc("admin_email_queue_counts");
      if (qData && typeof qData === "object") setQueue(qData as QueueCounts);
    } catch { /* queue counts not yet migrated — panel still works */ }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const groups = useMemo(() => groupRows(rows), [rows]);

  const templates = useMemo(() => {
    const s = new Set(groups.map((g) => g.template));
    return [...s].sort();
  }, [groups]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups.filter((g) => {
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (templateFilter !== "all" && g.template !== templateFilter) return false;
      if (q && !g.recipient.toLowerCase().includes(q) && !g.messageId.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [groups, statusFilter, templateFilter, search]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { sent: 0, pending: 0, failed: 0, rate_limited: 0, dlq: 0 };
    groups.forEach((g) => {
      if (g.status in c) c[g.status] += 1;
    });
    return c;
  }, [groups]);

  const emailsDisabled = groups.some(
    (g) => g.status === "dlq" && (g.error || "").includes("Emails disabled for this project")
  );

  const openEmail = (g: EmailGroup) => {
    setViewMode(g.bodyHtml ? "html" : "text");
    setSelected(g);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-2xl font-display font-semibold text-foreground">Emails</h2>
          <p className="text-sm text-muted-foreground mt-1">
            What each customer received — sent, queued, failed and bounced. Click an email to see the exact content.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </Button>
      </div>

      {emailsDisabled && (
        <div className="flex gap-3 items-start bg-destructive/10 border border-destructive/30 rounded-lg px-4 py-3">
          <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-xs text-destructive leading-relaxed">
            <strong>Email sending is disabled for this project in Lovable</strong> — new order emails are being
            queued but not delivered. In Lovable: open the project → <strong>More → Emails</strong> → enable emails
            and make sure the sender domain is <strong>Active</strong> (needs a paid workspace plan). Until then,
            order confirmations still go out by WhatsApp.
          </p>
        </div>
      )}

      {/* Queue state */}
      {queue && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-4">
            <p className="text-xl font-semibold text-foreground">{queue.transactional}</p>
            <p className="text-[11px] text-muted-foreground">Queued — order emails</p>
            <p className="text-[10px] text-muted-foreground/70">Waiting to send</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xl font-semibold text-foreground">{queue.auth}</p>
            <p className="text-[11px] text-muted-foreground">Queued — sign-in emails</p>
            <p className="text-[10px] text-muted-foreground/70">Waiting to send</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xl font-semibold text-destructive">{queue.transactional_dlq}</p>
            <p className="text-[11px] text-muted-foreground">Failed — order emails</p>
            <p className="text-[10px] text-muted-foreground/70">Not delivered, needs a re-send</p>
          </div>
          <div className="glass-card p-4">
            <p className="text-xl font-semibold text-destructive">{queue.auth_dlq}</p>
            <p className="text-[11px] text-muted-foreground">Failed — sign-in emails</p>
            <p className="text-[10px] text-muted-foreground/70">Not delivered, needs a re-send</p>
          </div>
        </div>
      )}

      {/* Status totals */}
      <div className="flex gap-2 flex-wrap">
        {(["sent", "pending", "failed", "rate_limited", "dlq"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(statusFilter === s ? "all" : s)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              statusFilter === s
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {statusLabel(s)} · {counts[s]}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="relative flex-1 min-w-52">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by recipient email or message ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={templateFilter} onValueChange={setTemplateFilter}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="All templates" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All templates</SelectItem>
            {templates.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loadError && (
        <p className="text-xs text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-3 py-2">
          Could not load emails: {loadError}
        </p>
      )}

      {/* Email list */}
      <div className="glass-card divide-y divide-border/50 overflow-hidden">
        <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
          <div className="flex-1">Recipient</div>
          <div className="w-40 hidden md:block">Template</div>
          <div className="w-40 hidden md:block">Status</div>
          <div className="w-28 hidden md:block">Date</div>
          <div className="w-16" />
        </div>
        {loading && <p className="p-6 text-sm text-muted-foreground text-center">Loading…</p>}
        {!loading && filtered.length === 0 && (
          <p className="p-12 text-center text-muted-foreground text-sm">
            {groups.length === 0 ? "No emails yet — the first order confirmation will appear here." : "No emails match these filters."}
          </p>
        )}
        {filtered.map((g) => (
          <div key={g.messageId} className="flex items-center gap-4 p-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{g.recipient}</p>
              <p className="text-[10px] text-muted-foreground truncate">
                {g.subject || g.messageId}
                {g.attempts > 1 && ` · ${g.attempts} log entries`}
              </p>
              {g.error && (
                <p className="text-[10px] text-destructive truncate">{g.error}</p>
              )}
            </div>
            <div className="w-40 hidden md:block text-xs text-muted-foreground truncate">{g.template}</div>
            <div className="w-40 hidden md:block">
              <Badge variant="outline" className={`text-[10px] ${STATUS_CLASS[g.status] ?? ""}`}>
                {statusLabel(g.status)}
              </Badge>
            </div>
            <div className="w-28 hidden md:block text-xs text-muted-foreground">
              {new Date(g.lastSeen).toLocaleDateString()} {new Date(g.lastSeen).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
            <div className="w-16">
              <Button variant="ghost" size="sm" onClick={() => openEmail(g)} className="gap-1 text-xs">
                <Eye className="w-3.5 h-3.5" /> View
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Email detail */}
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Mail className="w-4 h-4" /> {selected.subject || selected.template}
                </DialogTitle>
                <DialogDescription>
                  To {selected.recipient} · {selected.template} · {new Date(selected.lastSeen).toLocaleString()}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="outline" className={`text-[10px] ${STATUS_CLASS[selected.status] ?? ""}`}>
                    {statusLabel(selected.status)}
                  </Badge>
                  {selected.error && (
                    <span className="text-xs text-destructive">{selected.error}</span>
                  )}
                </div>
                {selected.bodyHtml || selected.bodyText ? (
                  <>
                    <div className="flex gap-2">
                      <Button variant={viewMode === "html" ? "default" : "outline"} size="sm" onClick={() => setViewMode("html")} disabled={!selected.bodyHtml}>
                        As the customer sees it
                      </Button>
                      <Button variant={viewMode === "text" ? "default" : "outline"} size="sm" onClick={() => setViewMode("text")} disabled={!selected.bodyText}>
                        Plain text
                      </Button>
                    </div>
                    {viewMode === "html" && selected.bodyHtml ? (
                      <iframe
                        sandbox=""
                        srcDoc={selected.bodyHtml}
                        title="Email preview"
                        className="w-full h-96 bg-white rounded-lg border"
                      />
                    ) : selected.bodyText ? (
                      <pre className="whitespace-pre-wrap text-xs text-foreground bg-muted/20 rounded-lg border p-4 max-h-96 overflow-y-auto">
                        {selected.bodyText}
                      </pre>
                    ) : (
                      <p className="text-sm text-muted-foreground">No plain-text version stored for this email.</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground bg-muted/20 rounded-lg border p-4">
                    Content not stored for this email — it was sent before the panel started saving the exact
                    content. New emails show the full content here.
                  </p>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEmails;
