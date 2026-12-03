import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, Check, Trash2, RefreshCw, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Review moderation (Dec 2026 audit, M1): customer reviews are held
// unpublished until an admin approves them. New reviews are inserted
// with is_approved=false; only approved reviews are shown on product
// pages. The 19 genuine Markaz reviews already in the database were
// set approved by the security migration, so they stay visible.
//
// Admins read ALL reviews via the RLS policy "Admins can read all
// reviews" and update/delete them via "Admins can moderate reviews".

interface AdminReview {
  id: string;
  product_id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  is_approved: boolean;
  created_at: string;
  product_name: string;
}

const AdminReviews = () => {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "approved" | "all">("pending");
  const { toast } = useToast();

  const fetchReviews = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("reviews")
      .select("id, product_id, reviewer_name, rating, comment, is_approved, created_at, products(name)")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Error", description: "Could not load reviews.", variant: "destructive" });
    } else {
      setReviews(
        ((data ?? []) as unknown as (Omit<AdminReview, "product_name"> & { products: { name: string } | null })[]).map(
          (r) => ({ ...r, product_name: r.products?.name ?? "Unknown product" })
        )
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const approve = async (id: string) => {
    const { error } = await supabase.from("reviews").update({ is_approved: true }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Could not approve review.", variant: "destructive" });
    } else {
      toast({ title: "Approved", description: "The review is now visible on the product page." });
      setReviews((rs) => rs.map((r) => (r.id === id ? { ...r, is_approved: true } : r)));
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this review? This cannot be undone.")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: "Could not delete review.", variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "The review was removed." });
      setReviews((rs) => rs.filter((r) => r.id !== id));
    }
  };

  const shown = reviews.filter((r) =>
    filter === "pending" ? !r.is_approved : filter === "approved" ? r.is_approved : true
  );
  const pendingCount = reviews.filter((r) => !r.is_approved).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="h-6 w-6" /> Reviews
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            New customer reviews are held for approval before they appear on product pages.
            {pendingCount > 0 && (
              <span className="text-amber-400 font-medium"> {pendingCount} waiting for review.</span>
            )}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchReviews} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      <div className="flex gap-2">
        {(
          [
            ["pending", `Pending (${pendingCount})`],
            ["approved", "Approved"],
            ["all", "All"],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            variant={filter === key ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading reviews…</p>
      ) : shown.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {filter === "pending"
              ? "No reviews waiting for approval."
              : "No reviews in this view."}
          </CardContent>
        </Card>
      ) : (
        shown.map((r) => (
          <Card key={r.id}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <CardTitle className="text-base">{r.product_name}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    {r.reviewer_name} · {new Date(r.created_at).toLocaleString("en-GB")}
                  </p>
                </div>
                <Badge variant={r.is_approved ? "default" : "secondary"}>
                  {r.is_approved ? "Approved" : "Pending"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`}
                  />
                ))}
                <span className="text-sm ml-1">{r.rating}/5</span>
              </div>
              {r.comment && <p className="text-sm text-foreground/90">{r.comment}</p>}
              <div className="flex gap-2">
                {!r.is_approved && (
                  <Button size="sm" onClick={() => approve(r.id)}>
                    <Check className="h-4 w-4 mr-1" /> Approve
                  </Button>
                )}
                <Button size="sm" variant="destructive" onClick={() => remove(r.id)}>
                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
};

export default AdminReviews;
