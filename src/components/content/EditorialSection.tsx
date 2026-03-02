import catKids from "@/assets/cat-kids.jpg";
import { ArrowRight, CheckCircle } from "lucide-react";

const EditorialSection = () => {
  const features = [
    "Cash on Delivery available all over Pakistan",
    "Order easily via WhatsApp",
    "Delivery across all major cities",
    "Best prices guaranteed",
  ];

  return (
    <section className="w-full mb-20 px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div className="space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-soft" />
            <span className="text-primary text-xs tracking-wider uppercase font-semibold">Why Gen Z Store</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-[1.15]">
            Your One-Stop
            <br />
            <span className="gradient-text">Premium Shop</span>
          </h2>
          <p className="text-foreground/60 text-sm font-light leading-relaxed">
            Gen Z Store brings you the most trending products from across Pakistan's top marketplaces. Browse, pick your favorites, and order via WhatsApp. We handle the rest!
          </p>
          <div className="space-y-3 text-sm text-foreground/70">
            {features.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-muted/30 hover:border-primary/30 hover:bg-primary/5 transition-all duration-300">
                <CheckCircle size={16} className="text-primary flex-shrink-0" />
                <p className="font-medium">{item}</p>
              </div>
            ))}
          </div>
          <a
            href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20know%20more%20about%20Gen%20Z%20Store."
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gradient inline-flex items-center gap-2 text-sm tracking-wider uppercase hover:gap-3"
          >
            <span>Chat with us</span>
            <ArrowRight size={14} />
          </a>
        </div>

        <div className="order-first md:order-last">
          <div className="relative aspect-square img-zoom rounded-3xl overflow-hidden border-2 border-border group shadow-2xl">
            <img src={catKids} alt="Kids & Baby products" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default EditorialSection;
