import { Link } from "react-router-dom";
import { ArrowRight, Truck, Banknote, RotateCcw } from "lucide-react";

// NOTE: this band used to show a countdown to "sale ends tonight" with a
// timer that reset every midnight — a fake urgency claim for a sale that
// does not exist. It is now a plain Cash on Delivery / free delivery band.
const FlashSaleCTA = () => {
  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="relative rounded-3xl overflow-hidden p-10 md:p-16 text-center"
          style={{ background: `linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-hover)))` }}
        >
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10">
            <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-4">
              Cash on Delivery across Pakistan.
            </h2>
            <p className="text-primary-foreground/80 text-sm md:text-base max-w-lg mx-auto mb-8">
              Pay in cash when your order arrives. Free delivery, no advance payment. Delivery in 3–5 days across Pakistan.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/category/shop"
                className="inline-flex items-center gap-2 px-8 py-4 bg-background text-foreground font-bold rounded-xl hover:bg-background/90 transition-all duration-300 text-sm shadow-lg hover:-translate-y-0.5"
              >
                Shop now
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-6 text-primary-foreground/70 text-xs">
              <span className="flex items-center gap-1.5">
                <Truck size={14} />
                Delivery across Pakistan
              </span>
              <span className="flex items-center gap-1.5">
                <Banknote size={14} />
                Cash on Delivery
              </span>
              <span className="flex items-center gap-1.5">
                <RotateCcw size={14} />
                7-day returns
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FlashSaleCTA;
