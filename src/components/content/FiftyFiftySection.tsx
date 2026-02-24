import catElectronics from "@/assets/cat-electronics.jpg";
import catFashion from "@/assets/cat-fashion.jpg";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const FiftyFiftySection = () => {
  const sections = [
    { img: catElectronics, title: "Electronics & Gadgets", subtitle: "Wireless earbuds, smartwatches, power banks & more", link: "/category/electronics" },
    { img: catFashion, title: "Fashion & Clothing", subtitle: "Trendy kurtas, dupattas, accessories & collections", link: "/category/fashion" },
  ];

  return (
    <section className="w-full mb-20 px-6">
      <div className="text-center mb-10">
        <p className="text-gold text-xs tracking-[0.3em] uppercase font-light mb-3">Featured Categories</p>
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-foreground">Explore Our Collections</h2>
        <div className="luxury-divider mt-4" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((s, i) => (
          <Link key={i} to={s.link} className="group block">
            <div className="relative aspect-square img-zoom rounded-2xl overflow-hidden glow-border">
              <img src={s.img} alt={s.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-700">
                <h3 className="font-display text-lg text-foreground mb-1">{s.title}</h3>
                <p className="text-foreground/70 text-sm font-light">{s.subtitle}</p>
                <div className="flex items-center gap-1 text-gold text-xs mt-2 tracking-wider uppercase">
                  <span>Discover</span>
                  <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default FiftyFiftySection;
