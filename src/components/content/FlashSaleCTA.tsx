import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Zap, Flame } from "lucide-react";

function getEndOfDay() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return end.getTime();
}

function useCountdown() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, getEndOfDay() - Date.now());
      setTimeLeft({
        hours: Math.floor(diff / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return timeLeft;
}

const pad = (n: number) => String(n).padStart(2, "0");

const FlashSaleCTA = () => {
  const { hours, minutes, seconds } = useCountdown();

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="relative rounded-3xl overflow-hidden p-10 md:p-16 text-center"
          style={{ background: `linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-hover)))` }}
        >
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white/5 blur-3xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm mb-6">
              <Flame size={14} className="text-primary-foreground animate-pulse" />
              <span className="text-primary-foreground text-xs font-bold tracking-wider uppercase">
                ⏰ Sale Ending Soon — Up to 50% Off
              </span>
            </div>

            {/* Countdown */}
            <div className="flex items-center justify-center gap-3 mb-6">
              {[
                { value: pad(hours), label: "Hours" },
                { value: pad(minutes), label: "Minutes" },
                { value: pad(seconds), label: "Seconds" },
              ].map((t, i) => (
                <div key={t.label} className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <span className="text-4xl md:text-5xl font-bold text-primary-foreground tabular-nums bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 min-w-[72px]">
                      {t.value}
                    </span>
                    <span className="text-[10px] text-primary-foreground/60 uppercase tracking-widest mt-1">{t.label}</span>
                  </div>
                  {i < 2 && <span className="text-3xl font-bold text-primary-foreground/40 -mt-4">:</span>}
                </div>
              ))}
            </div>

            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
              Don't Leave Without
              <br />Your Perfect Deal! 🔥
            </h2>
            <p className="text-primary-foreground/80 text-sm md:text-base max-w-lg mx-auto mb-8">
              Thousands of happy customers across. Secure global checkout. Free shipping on orders over Rs. 3,000.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/category/shop"
                className="inline-flex items-center gap-2 px-8 py-4 bg-background text-foreground font-bold rounded-xl hover:bg-background/90 transition-all duration-300 text-sm tracking-wider shadow-lg hover:-translate-y-0.5"
              >
                <Zap size={16} />
                Shop the Sale Now
                <ArrowRight size={14} />
              </Link>
              <a
                href="https://wa.me/923124027080?text=Hi!%20I'd%20like%20to%20place%20an%20order."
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
              <span>💵 Secure global checkout</span>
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
