import { MapPin, Truck } from "lucide-react";

const cities = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad",
  "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala",
  "Hyderabad", "Bahawalpur", "Sargodha", "Sukkur", "Mardan",
];

const DeliveryBanner = () => {
  return (
    <section className="py-10 px-6" aria-label="Delivery across Pakistan">
      <div className="container mx-auto">
        <div className="rounded-2xl border border-border/50 bg-card p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Truck className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">We Deliver Across 🇵🇰</h2>
              <p className="text-xs text-muted-foreground">Free delivery across Pakistan — delivery and COD charges included in the listed price. Cash on Delivery only, delivery in 3–5 days.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {cities.map(city => (
              <span
                key={city}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors cursor-default"
              >
                <MapPin size={10} />
                {city}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-primary/10 text-primary">
              + All Cities
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DeliveryBanner;
