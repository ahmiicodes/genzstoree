import catBeauty from "@/assets/cat-beauty.jpg";
import catHome from "@/assets/cat-home.jpg";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const OneThirdTwoThirdsSection = () => {
  return (
    <section className="w-full mb-20 px-6">
      <div className="text-center mb-10">
        <p className="text-gold text-xs tracking-[0.3em] uppercase font-light mb-3">Premium Selection</p>
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground">Shop By Interest</h2>
        <div className="luxury-divider mt-4" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Link to="/category/beauty" className="group block">
            <div className="relative w-full h-[500px] lg:h-[700px] img-zoom rounded-2xl overflow-hidden glow-border">
              <img src={catBeauty} alt="Beauty & Skincare" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="font-display text-xl text-foreground mb-1">Beauty & Skincare</h3>
                <p className="text-foreground/60 text-sm font-light mb-2">Serums, moisturizers & makeup essentials</p>
                <div className="flex items-center gap-1 text-gold text-xs tracking-wider uppercase">
                  <span>Explore</span>
                  <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </div>
          </Link>
        </div>
        <div className="lg:col-span-2">
          <Link to="/category/home-kitchen" className="group block">
            <div className="relative w-full h-[500px] lg:h-[700px] img-zoom rounded-2xl overflow-hidden glow-border">
              <img src={catHome} alt="Home & Kitchen" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <h3 className="font-display text-xl text-foreground mb-1">Home & Kitchen</h3>
                <p className="text-foreground/60 text-sm font-light mb-2">Kitchen gadgets, home decor & daily essentials</p>
                <div className="flex items-center gap-1 text-gold text-xs tracking-wider uppercase">
                  <span>Explore</span>
                  <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default OneThirdTwoThirdsSection;
