import catKids from "@/assets/cat-kids.jpg";
import { ArrowRight, CheckCircle } from "lucide-react";
import FloatingParticles from "@/components/FloatingParticles";

const EditorialSection = () => {
  const features = [
    "Cash on Delivery available all over Pakistan",
    "Order easily via WhatsApp",
    "Delivery across all major cities",
    "Best prices guaranteed",
  ];

  return (
    <section className="w-full mb-20 px-6 relative">
      <FloatingParticles count={8} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div className="space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold/20 bg-gold/5 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-soft" />
            <span className="text-gold text-xs tracking-[0.2em] uppercase font-light">Why Gen Z Store</span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-semibold text-foreground leading-[1.15]">
            Your One-Stop
            <br />
            <span className="gold-shimmer">Premium Shop</span>
          </h2>
          <p className="text-foreground/60 text-sm font-light leading-relaxed">
            Gen Z Store brings you the most trending products from across Pakistan's top marketplaces. Browse, pick your favorites, and order via WhatsApp. We handle the rest!
          </p>
          <div className="space-y-3 text-sm font-light text-foreground/70">
            {features.map((item, i) => (
              <div key={i} className="flex items-center gap-3 glass-panel !p-3 !rounded-xl group hover:border-gold/30 transition-all duration-500">
                <CheckCircle size={14} className="text-gold flex-shrink-0" />
                <p>{item}</p>
              </div>
            ))}
          </div>
          <a
            href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20know%20more%20about%20Gen%20Z%20Store."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-gold text-sm font-light tracking-wider uppercase hover:gap-3 transition-all duration-300"
          >
            <span>Chat with us</span>
            <ArrowRight size={14} />
          </a>
        </div>

        <div className="order-first md:order-last">
          <div className="relative aspect-square img-zoom rounded-2xl overflow-hidden glow-border group">
            <img src={catKids} alt="Kids & Baby products" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default EditorialSection;
