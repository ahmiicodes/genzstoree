import { Search, ShoppingCart, ShieldCheck, Truck } from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Browse Products",
    description: "Explore our curated collection of premium products across categories.",
  },
  {
    icon: ShoppingCart,
    title: "Add to Cart",
    description: "Select your favorites and add them to your shopping cart.",
  },
  {
    icon: ShieldCheck,
    title: "Cash on Delivery",
    description: "Pay in cash when your order arrives — no advance payment, no online payment.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Free delivery — included in the listed price. Receive your order at your doorstep across Pakistan within 3-5 days.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">
            How It Works
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Shopping with Gen Z Store is simple and convenient. Just follow these easy steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <div
              key={i}
              className="relative text-center p-6 rounded-2xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-lg transition-all duration-400 group"
            >
              {/* Step number */}
              <div className="absolute -top-3 left-6 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                {i + 1}
              </div>
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/20 transition-colors">
                <step.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
