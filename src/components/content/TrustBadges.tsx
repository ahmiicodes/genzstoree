import { Link } from "react-router-dom";
import { Truck, ShieldCheck, CreditCard, Headphones, RotateCcw, MapPin } from "lucide-react";

const trustFeatures = [
  { icon: Truck, title: "Free Shipping", desc: "On orders over Rs. 3,000" },
  { icon: CreditCard, title: "Cash on Delivery", desc: "Pay when you receive" },
  { icon: RotateCcw, title: "7-Day Returns", desc: "Easy return policy" },
  { icon: ShieldCheck, title: "100% Authentic", desc: "Genuine products only" },
  { icon: MapPin, title: "All Pakistan", desc: "Delivering nationwide" },
  { icon: Headphones, title: "24/7 Support", desc: "WhatsApp & email" },
];

const TrustBadges = () => {
  return (
    <section className="py-12 px-6">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {trustFeatures.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center text-center p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-xs font-bold text-foreground mb-0.5">{item.title}</h3>
              <p className="text-[10px] text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
