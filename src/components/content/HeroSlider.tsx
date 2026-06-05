import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, Flame, Clock } from "lucide-react";
import heroSlide1 from "@/assets/hero-slide-1.jpg";
import heroSlide2 from "@/assets/hero-slide-2.jpg";
import heroSlide3 from "@/assets/hero-slide-3.jpg";

const slides = [
  {
    image: heroSlide1,
    title: "Premium Fashion",
    subtitle: "Up to 50% OFF — Limited time only!",
    badge: "🔥 SALE LIVE",
    link: "/category/women's-unstitched",
    cta: "Shop Collection",
  },
  {
    image: heroSlide2,
    title: "New Arrivals 2026",
    subtitle: "Fresh styles just dropped — Order before stock runs out!",
    badge: "⭐ NEW IN",
    link: "/category/shop",
    cta: "Shop New Arrivals",
  },
  {
    image: heroSlide3,
    title: "Tech & Gadgets",
    subtitle: "Unbeatable prices on electronics — Secure global checkout!",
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
              <a
                href="https://wa.me/923124027080?text=Hi!%20I%27d%20like%20to%20order%20from%20Gen%20Z%20Store."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-4 bg-[hsl(142,70%,45%)] text-white font-bold rounded-xl hover:bg-[hsl(142,70%,40%)] transition-all duration-300 text-sm tracking-wider shadow-[0_4px_20px_hsl(142_70%_45%/0.4)]"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                WhatsApp Order
              </a>
            </div>

            {/* Trust badge */}
            <div className="flex flex-wrap items-center gap-2 md:gap-4 mt-6 animate-fade-in stagger-3 opacity-0">
              <div className="flex items-center gap-1.5 text-white/60 text-xs">
                <Clock size={12} />
                <span>Limited Stock</span>
              </div>
              <span className="text-white/30 hidden md:inline">•</span>
              <span className="text-white/60 text-xs">🚚 Free Delivery 3,000+</span>
              <span className="text-white/30 hidden md:inline">•</span>
              <span className="text-white/60 text-xs">💵 COD</span>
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
