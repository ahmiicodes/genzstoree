import { useState, useEffect } from "react";
import { Star, Quote } from "lucide-react";

const testimonials = [
  { name: "Emma R.", location: "London, UK", rating: 5, text: "Quality was exactly like the pictures. Super happy with my order!" },
  { name: "James T.", location: "New York, USA", rating: 5, text: "Best prices I've found online. 10/10 would buy again." },
  { name: "Sophia M.", location: "Sydney, Australia", rating: 5, text: "Got so many compliments on my jewellery set 😍" },
  { name: "Liam W.", location: "Toronto, Canada", rating: 5, text: "Smartwatch arrived in a week. Works perfectly!" },
  { name: "Hannah B.", location: "Berlin, Germany", rating: 5, text: "Checkout was smooth and shipping was fast. Love it!" },
  { name: "Olivia P.", location: "Paris, France", rating: 4, text: "Good quality bag. Packaging was neat too." },
  { name: "Noah H.", location: "Dublin, Ireland", rating: 5, text: "Genz Store makes shopping stress-free. Great store!" },
  { name: "Ava N.", location: "Los Angeles, USA", rating: 5, text: "Ordered twice already. Never disappointed 💯" },
  { name: "Mia D.", location: "Manchester, UK", rating: 5, text: "Amazing collection. Best prices I've found online!" },
  { name: "Ethan W.", location: "Chicago, USA", rating: 5, text: "Received my electronics order quickly. Incredible service! 🚀" },
  { name: "Charlotte A.", location: "Vancouver, Canada", rating: 5, text: "The jewellery quality is outstanding for this price range." },
  { name: "Lucas K.", location: "Melbourne, Australia", rating: 4, text: "Ships worldwide fast. Very impressed with the service." },
  { name: "Isabella R.", location: "Amsterdam, Netherlands", rating: 5, text: "My go-to store now. Original products every time 💕" },
  { name: "Mason T.", location: "Madrid, Spain", rating: 5, text: "Bought gifts for the family. Everything was beautifully packed!" },
  { name: "Zoe M.", location: "Auckland, New Zealand", rating: 5, text: "Customer support was so responsive. 5 stars!" },
  { name: "Henry S.", location: "Edinburgh, UK", rating: 5, text: "Best online shopping experience. Period. 🔥" },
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
        <p className="text-sm text-muted-foreground mt-2">Real reviews from real shoppers worldwide</p>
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
