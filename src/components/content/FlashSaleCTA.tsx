import { Link } from "react-router-dom";
import { ArrowRight, Zap } from "lucide-react";

const FlashSaleCTA = () => {
  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/90 to-primary-hover p-10 md:p-16 text-center"
          style={{
            background: `linear-gradient(135deg, hsl(var(--gold)), hsl(var(--gold-dark)))`,
          }}
        >
          {/* Decorative elements */}
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-sm mb-6">
              <Zap size={14} className="text-primary-foreground" />
              <span className="text-primary-foreground text-xs font-semibold tracking-wider uppercase">
                Flash Sale — Up to 50% Off
              </span>
            </div>

            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
              Don't Miss Out on Amazing Deals
            </h2>
            <p className="text-primary-foreground/80 text-sm md:text-base max-w-lg mx-auto mb-8">
              Order via WhatsApp or browse our store. Cash on Delivery available across all of Pakistan.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/category/shop"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-background font-bold rounded-xl hover:bg-white/90 transition-all duration-300 text-sm tracking-wider shadow-lg"
              >
                Shop the Sale
                <ArrowRight size={14} />
              </Link>
              <a
                href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20place%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 border-2 border-white/30 text-primary-foreground font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 text-sm tracking-wider"
              >
                WhatsApp Order
              </a>
            </div>

            <p className="text-primary-foreground/60 text-xs mt-6">
              Free shipping on orders over Rs. 3,000 • Cash on Delivery available
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FlashSaleCTA;
