// Customer reviews for the homepage — restored Dec 2026 with genuine,
// verifiable reviews only. The previous version was removed on 2026-11-30
// because it showed invented reviews with worldwide names and cities.
// This version reads the approved reviews live from Supabase and shows
// only the 6 clean, genuine buyer reviews chosen in getHomepageReviews()
// (see src/lib/productStore.ts). It renders nothing if there are no
// reviews to show — never invent one.
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Star, Quote } from "lucide-react";
import { getHomepageReviews, type HomepageReviewsData } from "@/lib/productStore";

const Testimonials = () => {
  const [data, setData] = useState<HomepageReviewsData | null>(null);

  useEffect(() => {
    getHomepageReviews().then(setData);
  }, []);

  if (!data || data.reviews.length === 0) return null;

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto">
        <div className="mb-10">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            What Our Customers Say
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {data.averageRating.toFixed(1)} out of 5 from {data.totalCount} verified
            reviews — real words from real buyers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {data.reviews.map((review) => (
            <div key={review.id} className="bold-card p-6 flex flex-col">
              <Quote className="w-6 h-6 text-primary/40 mb-4" />
              <div className="flex gap-0.5 mb-3" aria-label={`${review.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= review.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <p className="text-foreground text-[15px] leading-relaxed flex-1">
                &ldquo;{review.comment}&rdquo;
              </p>
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-border/60">
                {review.product_image && (
                  <img
                    src={review.product_image}
                    alt={review.product_name}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                    loading="lazy"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {review.reviewer_name}
                  </p>
                  <Link
                    to={
                      review.product_slug
                        ? `/product/${review.product_slug}`
                        : "/category/shop"
                    }
                    className="text-xs text-muted-foreground hover:text-primary truncate block"
                  >
                    {review.product_name}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
