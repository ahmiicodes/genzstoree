import { Banknote, Truck, RotateCcw, ShieldCheck } from "lucide-react";

const REASONS = [
  {
    icon: Banknote,
    title: "Cash on Delivery",
    text: "Pay in cash when your order arrives at your door.",
  },
  {
    icon: Truck,
    title: "Delivery Across Pakistan",
    text: "Orders reach you in 3–5 working days, anywhere in Pakistan.",
  },
  {
    icon: RotateCcw,
    title: "7-Day Returns",
    text: "Changed your mind? Return it within 7 days of delivery.",
  },
  {
    icon: ShieldCheck,
    title: "Checked Before Dispatch",
    text: "Every product is checked for quality before it ships.",
  },
];

const WhyShopWithUs = () => (
  <section className="py-12 md:py-16">
    <div className="container mx-auto">
      <div className="mb-10">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground">
          Why Shop With Us
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Shopping that is simple, safe and made for Pakistan.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {REASONS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="bold-card p-6">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Icon size={22} />
            </div>
            <h3 className="font-semibold text-foreground mb-1.5">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default WhyShopWithUs;
