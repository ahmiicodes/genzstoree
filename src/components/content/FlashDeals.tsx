import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { getProducts, type Product } from "@/lib/productStore";
import { Flame, Clock } from "lucide-react";

const FlashDeals = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 42, seconds: 18 });

  useEffect(() => {
    getProducts().then(all => {
      const deals = all.filter(p => p.discount_percent && p.discount_percent >= 10 && p.image);
      setProducts(deals.slice(0, 8));
    });
  }, []);

  const tick = useCallback(() => {
    setTimeLeft(prev => {
      let { hours, minutes, seconds } = prev;
      seconds--;
      if (seconds < 0) { seconds = 59; minutes--; }
      if (minutes < 0) { minutes = 59; hours--; }
      if (hours < 0) return { hours: 23, minutes: 59, seconds: 59 };
      return { hours, minutes, seconds };
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  if (products.length === 0) return null;

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <section className="w-full mb-12 px-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-destructive/10">
            <Flame className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-foreground">Flash Deals</h2>
            <p className="text-xs text-muted-foreground">Limited time offers — hurry up!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-xs text-muted-foreground font-medium mr-1">Ends in</span>
          <span className="countdown-digit">{pad(timeLeft.hours)}</span>
          <span className="text-foreground font-bold">:</span>
          <span className="countdown-digit">{pad(timeLeft.minutes)}</span>
          <span className="text-foreground font-bold">:</span>
          <span className="countdown-digit">{pad(timeLeft.seconds)}</span>
        </div>
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {products.map((product) => (
          <Link key={product.id} to={`/product/${product.id}`} className="group block">
            <div className="bold-card overflow-hidden">
              <div className="aspect-square overflow-hidden relative">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm">No Image</div>
                )}
                {product.discount_percent && (
                  <div className="absolute top-2 left-2 hot-badge">
                    🔥 {product.discount_percent}% OFF
                  </div>
                )}
                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 p-2">
                  <div className="bg-background/80 backdrop-blur-sm rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(15, Math.random() * 60 + 30)}%`,
                        background: `linear-gradient(90deg, hsl(var(--gradient-start)), hsl(var(--gradient-end)))`,
                      }}
                    />
                  </div>
                  <p className="text-[9px] text-white/80 text-center mt-0.5 font-medium">Selling fast!</p>
                </div>
              </div>
              <div className="p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <p className="text-base font-bold text-foreground">{product.price}</p>
                  {product.original_price && (
                    <span className="text-xs text-muted-foreground line-through">{product.original_price}</span>
                  )}
                </div>
                <h3 className="text-xs text-muted-foreground truncate">{product.name}</h3>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default FlashDeals;
