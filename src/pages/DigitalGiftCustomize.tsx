// Step 2 of 3 — Personalization details (adapted from Ahmii Codes).
// Seven fields, each skippable. The draft auto-saves to localStorage so the
// visitor never loses their details. "Send my details on WhatsApp" opens a
// WhatsApp chat with the Gen Z Storee business number (03263820112) carrying
// the product, the step-1 details and every filled personalization field.
// Customization cost is NEVER a fixed price here: the add-on depends on the
// scope and is discussed and confirmed with the client on WhatsApp before
// any work starts.

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, MessageCircle, Send, Trash2 } from "lucide-react";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getProductById, type Product } from "@/lib/productStore";
import {
  clearDigitalOrderDraft,
  digitalWhatsAppUrl,
  loadDigitalOrderDraft,
  priceDisplayFor,
  saveDigitalOrderDraft,
  useRegion,
  type DigitalOrderDraft,
} from "@/lib/region";

type FieldKey = "theirName" | "nickname" | "music" | "message" | "colorTheme" | "anythingElse" | "photoCount";

const FIELDS: { key: FieldKey; label: string; hint: string; kind: "input" | "textarea" | "photos" }[] = [
  { key: "theirName", label: "Their name", hint: "The name of the person this website is for", kind: "input" },
  { key: "nickname", label: "Nickname or pet name", hint: "Optional — the sweet name you call them", kind: "input" },
  { key: "music", label: "Background music", hint: "Track name or link (YouTube/Spotify). Leave empty to keep the default song", kind: "input" },
  { key: "message", label: "Your message", hint: "Write your message exactly how you want it shown", kind: "textarea" },
  { key: "colorTheme", label: "Colour theme", hint: "e.g. Pink & Gold, Red & Black", kind: "input" },
  { key: "anythingElse", label: "Anything else", hint: "Dates, inside jokes, extra instructions", kind: "textarea" },
  { key: "photoCount", label: "Photos to include", hint: "Choose 1–8 photos — you can share them on WhatsApp after this step", kind: "photos" },
];

const DigitalGiftCustomize = () => {
  const navigate = useNavigate();
  const { region } = useRegion();
  const [draft, setDraft] = useState<DigitalOrderDraft | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [sent, setSent] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const d = loadDigitalOrderDraft();
    setDraft(d);
    if (d) {
      getProductById(d.productId).then(setProduct);
    }
    setLoaded(true);
  }, []);

  // Auto-save every change.
  useEffect(() => {
    if (draft && loaded) saveDigitalOrderDraft(draft);
  }, [draft, loaded]);

  const doneCount = useMemo(() => {
    if (!draft) return 0;
    return FIELDS.filter((f) => {
      if (draft.skipped?.includes(f.key)) return true;
      if (f.key === "photoCount") return typeof draft.photoCount === "number";
      const v = draft[f.key];
      return typeof v === "string" && v.trim().length > 0;
    }).length;
  }, [draft]);
  const pct = Math.round((doneCount / FIELDS.length) * 100);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Customize Your Digital Gift — Gen Z Storee" description="Personalize your digital gift website." noindex />
        <Header />
        <main className="max-w-2xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-black text-foreground mb-2">No order in progress</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Start from a template first — pick one, tap "Order Now", and choose "With Customization".
          </p>
          <Button asChild className="rounded-xl">
            <Link to="/category/digital-gifts">Browse Digital Gifts</Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const price = product ? priceDisplayFor(product, region) : null;

  const setField = (key: FieldKey, value: string | number | undefined) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = { ...prev, [key]: value };
      next.skipped = (prev.skipped || []).filter((s) => s !== key);
      return next;
    });
  };

  const skipField = (key: FieldKey) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const skipped = [...(prev.skipped || [])];
      if (!skipped.includes(key)) skipped.push(key);
      const next = { ...prev, skipped };
      if (key === "photoCount") delete next.photoCount;
      else delete next[key];
      return next;
    });
  };

  const unskipField = (key: FieldKey) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return { ...prev, skipped: (prev.skipped || []).filter((s) => s !== key) };
    });
  };

  const isSkipped = (key: FieldKey) => draft.skipped?.includes(key) ?? false;

  const buildMessage = () => {
    const lines = [
      `Hi! I want to order "${draft.productName}" with customization.`,
      `*Customer Name:* ${draft.customerName}`,
      `*Email:* ${draft.email}`,
      `*Country:* ${draft.country}`,
    ];
    if (price && !price.isFree) lines.push(`*Price:* ${price.saleText}`);
    if (draft.phone) lines.push(`*Phone:* ${draft.phone}`);
    const add = (label: string, value?: string | number) => {
      if (value === undefined || value === null || String(value).trim() === "") return;
      lines.push(`*${label}:* ${value}`);
    };
    add("Their name", draft.theirName);
    add("Nickname", draft.nickname);
    add("Background music", draft.music);
    add("Your message", draft.message);
    add("Colour theme", draft.colorTheme);
    add("Anything else", draft.anythingElse);
    if (typeof draft.photoCount === "number") {
      lines.push(`*Photos to share on WhatsApp:* ${draft.photoCount}`);
    }
    lines.push("", "Please confirm the customization add-on and payment details.");
    return lines.join("\n");
  };

  const handleSend = () => {
    window.open(digitalWhatsAppUrl(buildMessage()), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const handleDiscard = () => {
    clearDigitalOrderDraft();
    navigate(`/product/${product?.slug || draft.productId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Customize Your Digital Gift — Step 2 of 3 | Gen Z Storee" description="Add your names, photos, message and music to your digital gift website." noindex />
      <Header />

      <main className="pt-4 pb-16">
        <div className="max-w-2xl mx-auto px-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft size={16} />
            Back
          </button>

          {/* Step header */}
          <div className="mb-6">
            <p className="text-xs font-bold text-primary uppercase tracking-wider">Step 2 of 3 — Personalization details</p>
            <h1 className="text-2xl font-black text-foreground mt-1">Make it theirs</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Ordering <span className="font-bold text-foreground">{draft.productName}</span>
              {price && !price.isFree && (
                <> · <span className="font-bold text-primary">{price.saleText}</span> <span className="text-xs">(50% OFF)</span></>
              )}
            </p>
            {/* Progress */}
            <div className="mt-4">
              <div className="flex justify-between text-xs font-semibold text-muted-foreground mb-1.5">
                <span>{doneCount} of {FIELDS.length} details</span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              No account needed — order as a guest. Your draft is saved automatically on this device.
            </p>
          </div>

          {sent ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <p className="text-xs font-bold text-primary uppercase tracking-wider">Step 3 of 3 — Confirm</p>
              <h2 className="text-xl font-black text-foreground mt-1 mb-2">Details sent to WhatsApp</h2>
              <p className="text-sm text-muted-foreground mb-1">
                We've opened WhatsApp with your details — send the message to confirm your order.
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                We'll reply with the customization quote and payment details, and start after your approval. Your live link is delivered on WhatsApp, ready in a few hours.
              </p>
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/category/digital-gifts">Browse More Templates</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Fields */}
              <div className="space-y-4">
                {FIELDS.map((f) => {
                  const skipped = isSkipped(f.key);
                  const value = f.key === "photoCount" ? draft.photoCount : draft[f.key];
                  return (
                    <div key={f.key} className="rounded-2xl border border-border bg-card p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Label className="text-sm font-bold text-foreground">{f.label}</Label>
                          <p className="text-xs text-muted-foreground mt-0.5">{f.hint}</p>
                        </div>
                        {skipped ? (
                          <button onClick={() => unskipField(f.key)} className="text-xs font-bold text-primary hover:underline shrink-0">
                            Add it
                          </button>
                        ) : (
                          <button onClick={() => skipField(f.key)} className="text-xs font-semibold text-muted-foreground hover:text-foreground shrink-0">
                            Skip
                          </button>
                        )}
                      </div>
                      {!skipped && (
                        <div className="mt-3">
                          {f.kind === "input" && (
                            <Input
                              value={(value as string) || ""}
                              onChange={(e) => setField(f.key, e.target.value)}
                              placeholder={f.hint}
                              className="rounded-xl bg-muted/30 border-border/50 h-11"
                            />
                          )}
                          {f.kind === "textarea" && (
                            <Textarea
                              value={(value as string) || ""}
                              onChange={(e) => setField(f.key, e.target.value)}
                              placeholder={f.hint}
                              className="rounded-xl bg-muted/30 border-border/50 min-h-[80px]"
                            />
                          )}
                          {f.kind === "photos" && (
                            <div className="flex flex-wrap gap-2">
                              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                                <button
                                  key={n}
                                  onClick={() => setField("photoCount", n)}
                                  className={`w-10 h-10 rounded-lg text-sm font-bold transition-colors ${
                                    draft.photoCount === n
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted/50 text-foreground hover:bg-muted border border-border/50"
                                  }`}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      {skipped && (
                        <p className="text-xs text-muted-foreground mt-2">Skipped — you can add this later on WhatsApp.</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Pricing note */}
              <div className="rounded-2xl border border-border bg-card p-5 mt-4">
                <h3 className="text-sm font-bold text-foreground mb-1">About the price</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  The default price covers the standard template. Customizations are added separately — the final add-on
                  depends on the scope, and we'll discuss and confirm it with you on WhatsApp before starting. Nothing is
                  charged until you approve.
                </p>
              </div>

              {/* What happens next */}
              <div className="rounded-2xl border border-border bg-card p-5 mt-4">
                <h3 className="text-sm font-bold text-foreground mb-3">What happens next</h3>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex gap-2.5"><span className="font-black text-primary">1.</span> Your details open in WhatsApp — send the message to confirm.</li>
                  <li className="flex gap-2.5"><span className="font-black text-primary">2.</span> We confirm the customization add-on based on scope, before starting.</li>
                  <li className="flex gap-2.5"><span className="font-black text-primary">3.</span> We reply with payment details and start after your approval.</li>
                  <li className="flex gap-2.5"><span className="font-black text-primary">4.</span> Your live link is delivered on WhatsApp after the agreed timeline.</li>
                </ol>
              </div>

              {/* Actions */}
              <Button onClick={handleSend} className="w-full h-14 rounded-2xl font-black text-base bg-primary hover:bg-primary/90 text-primary-foreground mt-6">
                <Send size={16} className="mr-2" />
                Send my details on WhatsApp
              </Button>
              <button
                onClick={handleDiscard}
                className="mt-3 flex items-center justify-center gap-2 w-full text-sm text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 size={14} />
                Discard draft
              </button>
              <p className="text-xs text-center text-muted-foreground mt-3 flex items-center justify-center gap-1.5">
                <MessageCircle size={12} />
                Photos (1–8) are shared with us on WhatsApp after this step.
              </p>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DigitalGiftCustomize;
