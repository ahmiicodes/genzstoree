import { Star, Quote } from "lucide-react";
import {
  Carousel, CarouselContent, CarouselItem,
} from "@/components/ui/carousel";

const testimonials = [
  {
    name: "Ayesha K.",
    location: "Lahore",
    rating: 5,
    text: "Amazing quality! I ordered an unstitched suit and the fabric was exactly as shown. Delivery was super fast too. Highly recommend Gen Z Store! 💕",
    product: "Women's Unstitched Suit",
  },
  {
    name: "Ahmed R.",
    location: "Karachi",
    rating: 5,
    text: "Best perfumes at unbeatable prices. I've ordered 3 times now and every time the quality has been top-notch. COD makes it so convenient!",
    product: "Imported Perfume",
  },
  {
    name: "Fatima S.",
    location: "Islamabad",
    rating: 4,
    text: "The jewellery collection is gorgeous! I got matching sets for Eid and received so many compliments. Will definitely order again.",
    product: "Gold Plated Jewellery Set",
  },
  {
    name: "Usman M.",
    location: "Faisalabad",
    rating: 5,
    text: "Finally a store that delivers what they promise. The electronics section has great deals. Got my smartwatch in just 3 days!",
    product: "Smart Watch",
  },
  {
    name: "Hira B.",
    location: "Rawalpindi",
    rating: 5,
    text: "WhatsApp ordering is so easy! The team is very responsive and helpful. Best online shopping experience in Pakistan.",
    product: "Beauty Kit",
  },
];

const Testimonials = () => {
  return (
    <section className="w-full mb-12 px-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 w-fit mx-auto mb-4">
          <Star size={12} className="text-primary fill-primary" />
          <span className="text-primary text-xs tracking-wider uppercase font-semibold">Customer Love</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          What Our Customers Say
        </h2>
        <p className="text-sm text-muted-foreground mt-2">Real reviews from real shoppers across Pakistan</p>
      </div>

      <Carousel opts={{ align: "start", loop: true }} className="w-full">
        <CarouselContent>
          {testimonials.map((t, i) => (
            <CarouselItem key={i} className="basis-full md:basis-1/2 lg:basis-1/3 pr-4">
              <div className="bold-card p-6 h-full flex flex-col">
                <Quote size={24} className="text-primary/20 mb-3" />
                <p className="text-sm text-foreground/80 leading-relaxed flex-1 mb-4">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }, (_, j) => (
                    <Star
                      key={j}
                      size={14}
                      className={j < t.rating ? "text-accent fill-accent" : "text-muted-foreground/30"}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.location}</p>
                  </div>
                  <span className="text-[10px] text-primary font-medium bg-primary/10 px-2 py-1 rounded-full">
                    {t.product}
                  </span>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default Testimonials;
