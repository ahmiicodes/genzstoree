import { Link } from "react-router-dom";
import { ArrowRight, Zap, Flame, Clock } from "lucide-react";

const FlashSaleCTA = () => {
  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="relative rounded-3xl overflow-hidden p-10 md:p-16 text-center"
          style={{
            background: `linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-hover)))`,
          }}
        >
          {/* Decorative */}
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/5 blur-3xl" />

          <div className="relative z-10">
            {/* Urgency badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm mb-6">
              <Flame size={14} className="text-primary-foreground animate-pulse" />
              <span className="text-primary-foreground text-xs font-bold tracking-wider uppercase">
                ⏰ Sale Ending Soon — Up to 50% Off
              </span>
            </div>

            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
              Don't Leave Without
              <br />Your Perfect Deal! 🔥
            </h2>
            <p className="text-primary-foreground/80 text-sm md:text-base max-w-lg mx-auto mb-8">
              Thousands of happy customers across Pakistan. Cash on Delivery. Free shipping on orders over Rs. 3,000.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/category/shop"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-background font-bold rounded-xl hover:bg-white/90 transition-all duration-300 text-sm tracking-wider shadow-lg hover:-translate-y-0.5"
              >
                <Zap size={16} />
                Shop the Sale Now
                <ArrowRight size={14} />
              </Link>
              <a
                href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20place%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/40 text-primary-foreground font-bold rounded-xl hover:bg-white/10 transition-all duration-300 text-sm tracking-wider"
              >
                💬 WhatsApp Order
              </a>
            </div>

            <div className="flex items-center justify-center gap-4 mt-6 text-primary-foreground/60 text-xs">
              <span>🚚 Free Shipping</span>
              <span>•</span>
              <span>💵 Cash on Delivery</span>
              <span>•</span>
              <span>🔄 7-Day Returns</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FlashSaleCTA;
