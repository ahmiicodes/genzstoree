import catKids from "@/assets/cat-kids.jpg";
import { ArrowRight, CheckCircle } from "lucide-react";

const EditorialSection = () => {
  const features = [
    "Cash on Delivery across Pakistan",
    "Order updates on WhatsApp and email",
    "Delivery in 3–5 days across Pakistan",
    "Prices in PKR — pay in rupees on delivery",
  ];

  return (
    <section className="w-full mb-20 px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div className="space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold/20 bg-gold/5 w-fit">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-soft" />
            <span className="text-gold text-xs tracking-wider uppercase font-semibold">Why Gen Z Store</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground leading-[1.15]">
            Your One-Stop
            <br />
            <span className="gradient-text">Premium Shop</span>
          </h2>
          <p className="text-foreground/60 text-sm font-light leading-relaxed">
            Gen Z Storee picks the trending products Pakistan is actually buying — fashion, beauty, electronics and more. Order on our website and pay in cash when it arrives at your door.
          </p>
          <div className="space-y-3 text-sm text-foreground/70">
            {features.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-muted/30 hover:border-gold/30 hover:bg-gold/5 transition-all duration-300">
                <CheckCircle size={16} className="text-gold flex-shrink-0" />
                <p className="font-medium">{item}</p>
              </div>
            ))}
          </div>
          <a
            href="mailto:Supportgenz@gmail.com"
            className="btn-gradient inline-flex items-center gap-2 text-sm tracking-wider uppercase hover:gap-3"
          >
            <span>Contact us</span>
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
