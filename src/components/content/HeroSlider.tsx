import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, Flame, Clock } from "lucide-react";
import heroSlide1 from "@/assets/hero-slide-1.jpg";
import heroSlide2 from "@/assets/hero-slide-2.jpg";
import heroSlide3 from "@/assets/hero-slide-3.jpg";

const slides = [
  {
    image: heroSlide1,
    title: "Premium Western Fashion",
    subtitle: "Trending styles shipped worldwide — Up to 50% OFF.",
    badge: "🔥 SALE LIVE",
    link: "/category/fashion-apparel",
    cta: "Shop Collection",
  },
  {
    image: heroSlide2,
    title: "Pet, Beauty & Lifestyle",
    subtitle: "Premium pet food, skincare and everyday essentials — delivered globally.",
    badge: "⭐ NEW IN",
    link: "/category/shop",
    cta: "Shop New Arrivals",
  },
  {
    image: heroSlide3,
    title: "Tech & Smart Gadgets",
    subtitle: "Latest electronics with secure checkout & worldwide shipping.",
    badge: "⚡ FLASH DEALS",
    link: "/category/electronics",
    cta: "Grab Now",
  },
];

const HeroSlider = () => {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrent(index);
      setTimeout(() => setIsTransitioning(false), 700);
    },
    [isTransitioning]
  );

  const next = useCallback(() => goTo((current + 1) % slides.length), [current, goTo]);
  const prev = useCallback(() => goTo((current - 1 + slides.length) % slides.length), [current, goTo]);

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <section className="relative w-full h-[85vh] min-h-[500px] max-h-[800px] overflow-hidden">
      {slides.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 1 : 0 }}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
            style={{
              animation: i === current ? "hero-zoom 20s ease-in-out alternate infinite" : "none",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/5" />
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 z-10 flex items-end pb-16 md:pb-20">
        <div className="container mx-auto px-6 w-full">
          <div className="max-w-2xl">
            {/* Urgency badge */}
            <div
              key={`badge-${current}`}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-destructive/90 backdrop-blur-sm mb-4 animate-fade-in"
            >
              <Flame size={14} className="text-destructive-foreground animate-pulse" />
              <span className="text-destructive-foreground text-xs font-bold tracking-wider">
                {slides[current].badge}
              </span>
            </div>

            <h1
              key={current}
              className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-3 animate-fade-in"
            >
              {slides[current].title}
            </h1>
            <p className="text-white/80 text-sm md:text-lg mb-6 max-w-lg animate-fade-in stagger-1 opacity-0">
              {slides[current].subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 animate-fade-in stagger-2 opacity-0">
              <Link
                to={slides[current].link}
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all duration-300 text-sm tracking-wider shadow-[0_4px_24px_hsl(var(--primary)/0.5)] hover:shadow-[0_8px_32px_hsl(var(--primary)/0.6)] hover:-translate-y-0.5"
              >
                {slides[current].cta}
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Trust badge */}
            <div className="flex flex-wrap items-center gap-2 md:gap-4 mt-6 animate-fade-in stagger-3 opacity-0">
              <div className="flex items-center gap-1.5 text-white/60 text-xs">
                <Clock size={12} />
                <span>Limited Stock</span>
              </div>
              <span className="text-white/30 hidden md:inline">•</span>
              <span className="text-white/60 text-xs">🌍 Worldwide Shipping</span>
              <span className="text-white/30 hidden md:inline">•</span>
              <span className="text-white/60 text-xs">🔒 Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`h-1 rounded-full transition-all duration-500 ${
              i === current ? "w-8 bg-primary" : "w-4 bg-white/40 hover:bg-white/60"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

      {/* Arrows — positioned at bottom-right, away from text */}
      <div className="absolute bottom-4 right-4 md:right-8 z-20 flex items-center gap-2">
        <button
          onClick={prev}
          className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
          aria-label="Previous slide"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          onClick={next}
          className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
          aria-label="Next slide"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
};

export default HeroSlider;
