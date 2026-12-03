import { useState, useEffect } from "react";
import { Star, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";

interface Review {
  id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

interface ProductReviewsProps {
  productId: string;
}

const StarRating = ({ rating, onRate, interactive = false, size = "w-4 h-4" }: {
  rating: number;
  onRate?: (r: number) => void;
  interactive?: boolean;
  size?: string;
}) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(star => (
      <button
        key={star}
        type="button"
        disabled={!interactive}
        onClick={() => onRate?.(star)}
        className={interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}
      >
        <Star
          className={`${size} ${star <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
        />
      </button>
    ))}
  </div>
);

const ProductReviews = ({ productId }: ProductReviewsProps) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    const { data } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .eq("is_approved", true)
      .order("created_at", { ascending: false });
    setReviews((data as Review[]) || []);
    setLoading(false);
  };

  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    if (!user) {
      toast({ title: "Please sign in", description: "You need an account to post a review." });
      navigate("/login");
      return;
    }
    setSubmitting(true);

    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      reviewer_name: name.trim() || "Anonymous",
      rating,
      comment: comment.trim(),
      user_id: user.id,
    } as any);

    if (error) {
      toast({ title: "Error", description: "Could not submit review.", variant: "destructive" });
    } else {
      // New reviews are held for admin approval before they appear
      // (Dec 2026 audit, M1) — the genuine Markaz reviews already on
      // the page stay visible; this one shows up once approved.
      toast({ title: "Thank you!", description: "Your review was submitted and will appear once approved." });
      setName("");
      setRating(5);
      setComment("");
      setShowForm(false);
    }
    setSubmitting(false);
  };

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 30) return `${days} days ago`;
    if (days < 365) return `${Math.floor(days / 30)} months ago`;
    return `${Math.floor(days / 365)} years ago`;
  };

  if (loading) return null;

  return (
    <section className="w-full px-6 mt-12 lg:mt-16">
      <div className="max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-lg font-medium text-foreground">Customer Reviews</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </p>
          </div>
          {!showForm && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(true)}
              className="text-xs"
            >
              Write a Review
            </Button>
          )}
        </div>

        {/* Summary + Form row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
          {/* Rating Summary */}
          {reviews.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-light text-foreground">
                  {avgRating.toFixed(1)}
                </span>
                <div>
                  <StarRating rating={Math.round(avgRating)} size="w-4 h-4" />
                  <p className="text-xs text-muted-foreground mt-1">
                    Based on {reviews.length} reviews
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                {ratingCounts.map(({ star, count }) => (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-muted-foreground">{star}</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all"
                        style={{ width: reviews.length ? `${(count / reviews.length) * 100}%` : "0%" }}
                      />
                    </div>
                    <span className="w-6 text-right text-muted-foreground">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Review Form */}
          {showForm && (
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit} className="border border-border rounded-lg p-5 space-y-4">
                <h3 className="text-sm font-medium text-foreground">Write your review</h3>
                
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Your Rating</label>
                  <StarRating rating={rating} onRate={setRating} interactive size="w-5 h-5" />
                </div>

                <Input
                  placeholder="Your name (optional)"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="text-sm"
                />

                <Textarea
                  placeholder="Share your experience with this product..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  required
                  rows={3}
                  className="text-sm resize-none"
                />

                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={submitting} className="text-xs">
                    <Send className="w-3 h-3 mr-1.5" />
                    {submitting ? "Posting..." : "Post Review"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowForm(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Review List */}
        {reviews.length > 0 ? (
          <div className="space-y-6">
            {reviews.map(review => (
              <div key={review.id} className="border-b border-border/50 pb-5 last:border-0">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{review.reviewer_name}</p>
                    <div className="flex items-center gap-2">
                      <StarRating rating={review.rating} size="w-3 h-3" />
                      <span className="text-xs text-muted-foreground">
                        {timeAgo(review.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm text-muted-foreground leading-relaxed ml-11">
                    {review.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          !showForm && (
            <div className="text-center py-12 border border-dashed border-border rounded-lg">
              <Star className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No reviews yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Be the first to review this product</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowForm(true)}
                className="mt-4 text-xs"
              >
                Write a Review
              </Button>
            </div>
          )
        )}
      </div>
    </section>
  );
};

export default ProductReviews;
