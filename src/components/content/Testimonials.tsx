import { useState, useEffect } from "react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  { name: "Ayesha K.", location: "Lahore", rating: 5, text: "Fabric was exactly like the picture. Super happy!" },
  { name: "Ahmed R.", location: "Karachi", rating: 5, text: "Best perfume prices in Pakistan. 10/10 would buy again." },
  { name: "Fatima S.", location: "Islamabad", rating: 5, text: "Got so many compliments on my jewellery set 😍" },
  { name: "Usman M.", location: "Faisalabad", rating: 5, text: "Smartwatch arrived in 3 days. Works perfectly!" },
  { name: "Hira B.", location: "Rawalpindi", rating: 5, text: "WhatsApp ordering is so easy. Love the service!" },
  { name: "Zainab T.", location: "Multan", rating: 4, text: "Good quality bags. Packaging was neat too." },
  { name: "Ali H.", location: "Peshawar", rating: 5, text: "COD makes everything stress-free. Great store!" },
  { name: "Sara N.", location: "Sialkot", rating: 5, text: "Ordered twice already. Never disappointed 💯" },
  { name: "Nadia P.", location: "Gujranwala", rating: 5, text: "Amazing collection of unstitched suits. Best prices I've found online!" },
  { name: "Hassan W.", location: "Hyderabad", rating: 5, text: "Received my electronics order next day. Incredible speed! 🚀" },
  { name: "Maryam A.", location: "Bahawalpur", rating: 5, text: "The jewellery quality is outstanding for this price range. Love it!" },
  { name: "Bilal K.", location: "Quetta", rating: 4, text: "Even delivers to Quetta fast. Very impressed with the service." },
  { name: "Sana R.", location: "Sargodha", rating: 5, text: "My go-to store for perfumes now. Original products every time 💕" },
  { name: "Imran T.", location: "Mardan", rating: 5, text: "Bought gifts for the family. Everything was beautifully packed!" },
  { name: "Rabia M.", location: "Sukkur", rating: 5, text: "Customer support on WhatsApp is so responsive. 5 stars!" },
  { name: "Kamran S.", location: "Abbottabad", rating: 5, text: "Best online shopping experience in Pakistan. Period. 🔥" },
];

// Duplicate for seamless infinite scroll
const doubledTestimonials = [...testimonials, ...testimonials];

const Testimonials = () => {
  const [paused, setPaused] = useState(false);

  return (
    <section className="w-full mb-12 overflow-hidden">
      <div className="text-center mb-8 px-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 w-fit mx-auto mb-4">
          <Star size={12} className="text-primary fill-primary" />
          <span className="text-primary text-xs tracking-wider uppercase font-semibold">Customer Love</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          What Our Customers Say
        </h2>
        <p className="text-sm text-muted-foreground mt-2">Real reviews from real shoppers across Pakistan</p>
      </div>

      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="flex gap-4 w-max"
          style={{
            animation: `scroll-left 20s linear infinite`,
            animationPlayState: paused ? "paused" : "running",
          }}
        >
          {doubledTestimonials.map((t, i) => (
            <div
              key={i}
              className="bold-card p-5 w-[280px] md:w-[300px] flex-shrink-0 flex flex-col"
            >
              <Quote size={18} className="text-primary/20 mb-2" />
              <p className="text-sm text-foreground/80 leading-relaxed flex-1 mb-3">
                "{t.text}"
              </p>
              <div className="flex items-center gap-1 mb-2">
                {Array.from({ length: 5 }, (_, j) => (
                  <Star
                    key={j}
                    size={12}
                    className={j < t.rating ? "text-accent fill-accent" : "text-muted-foreground/30"}
                  />
                ))}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
