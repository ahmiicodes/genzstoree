import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, Truck, Banknote, RotateCcw } from "lucide-react";

// Hero covers are HD professional stock photos (Pexels, free licence),
// chosen per slide theme — text-free, logo-free and watermark-free, so the
// site's own overlay text reads cleanly. NOT supplier/product photos: the
// user rejected Markaz product shots on the big banner as low-quality.
// Remote URLs (not local files) because snapshot pushes cannot carry
// binary assets. All URLs verified 200 + >=1920px wide (2026-12-03).
const slides = [
  {
    image: "https://images.pexels.com/photos/18662969/pexels-photo-18662969.jpeg?auto=compress&cs=tinysrgb&w=1920",
    title: "Tech & Smart Gadgets",
    subtitle: "Smartwatches, earbuds, headphones and a wireless mic — priced in PKR, Cash on Delivery across Pakistan.",
    badge: "Cash on Delivery",
    link: "/category/tech-gadgets",
    cta: "Shop gadgets",
    objectPosition: "center",
  },
  {
    image: "https://images.pexels.com/photos/27078164/pexels-photo-27078164.jpeg?auto=compress&cs=tinysrgb&w=1920",
    title: "Winter Fashion — Dhanak Suits & Shawls",
    subtitle: "Dhanak suits and shawls for men and women — check each listing for fabric details.",
    badge: "Winter collection",
    link: "/category/fashion-apparel",
    cta: "Shop fashion",
    objectPosition: "center 30%",
  },
  {
    image: "https://images.pexels.com/photos/35270330/pexels-photo-35270330.jpeg?auto=compress&cs=tinysrgb&w=1920",
    title: "Bags for Everyday",
    subtitle: "Structured rexine tote bags made for daily use.",
    badge: "New in",
    link: "/category/bags-accessories",
    cta: "Shop bags",
    objectPosition: "center 25%",
  },
  {
    image: "https://images.pexels.com/photos/10028673/pexels-photo-10028673.jpeg?auto=compress&cs=tinysrgb&w=1920",
    title: "Grooming Essentials",
    subtitle: "Mini hair straightener and grooming essentials for home use.",
    badge: "New in",
    link: "/product/mini-hair-straightener-pink-tourmaline-ceramic",
    cta: "Shop grooming",
    objectPosition: "center",
  },
  {
    image: "https://images.pexels.com/photos/6580406/pexels-photo-6580406.jpeg?auto=compress&cs=tinysrgb&w=1920",
    title: "Home Organisers",
    subtitle: "Foldable shoe storage bags — a tidier home, delivered flat-pack.",
    badge: "New in",
    link: "/product/grey-foldable-shoe-storage-bags",
    cta: "Shop home",
    objectPosition: "center",
  },
  {
    image: "https://images.pexels.com/photos/6631417/pexels-photo-6631417.jpeg?auto=compress&cs=tinysrgb&w=1920",
    title: "Digital Gifts, Made Personal",
    subtitle: "Personalised birthday, anniversary and proposal websites — delivered worldwide.",
    badge: "Delivered worldwide",
    link: "/category/digital-gifts",
    cta: "Browse digital gifts",
    objectPosition: "center",
  },
];

const HeroSlider = () => {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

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
    if (isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next, isPaused]);

  return (
    <section
      className="relative w-full h-[62vh] min-h-[420px] max-h-[800px] md:h-[85vh] md:min-h-[500px] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {slides.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-700 ease-in-out"
          style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 1 : 0 }}
        >
          <img
            src={slide.image}
            alt={slide.title}
            width={1920}
            height={1080}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            style={{ objectPosition: slide.objectPosition }}
            loading={i === 0 ? "eager" : "lazy"}
            srcSet={`${slide.image.replace("w=1920","w=640")} 640w, ${slide.image.replace("w=1920","w=1024")} 1024w, ${slide.image} 1920w`}
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/5" />
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 z-10 flex items-end pb-16 md:pb-20">
        <div className="container w-full">
          <div className="max-w-2xl">
            {/* Badge */}
            <div
              key={`badge-${current}`}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-destructive/90 backdrop-blur-sm mb-4"
            >
              <span className="text-destructive-foreground text-xs font-bold">
                {slides[current].badge}
              </span>
            </div>

            <h1
              key={current}
              className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-3 animate-fade-in"
            >
              {slides[current].title}
            </h1>
            <p className="text-white/80 text-sm md:text-lg mb-6 max-w-lg">
              {slides[current].subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={slides[current].link}
                className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all duration-300 text-sm shadow-[0_4px_24px_hsl(var(--primary)/0.5)] hover:shadow-[0_8px_32px_hsl(var(--primary)/0.6)] hover:-translate-y-0.5"
              >
                {slides[current].cta}
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Trust row — the three facts that decide an order, as icons and plain words. */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-6">
              <span className="flex items-center gap-1.5 text-white/70 text-xs">
                <Truck size={14} />
                Delivery in 3–5 days across Pakistan
              </span>
              <span className="flex items-center gap-1.5 text-white/70 text-xs">
                <Banknote size={14} />
                Cash on Delivery
              </span>
              <span className="flex items-center gap-1.5 text-white/70 text-xs">
                <RotateCcw size={14} />
                7-day returns
              </span>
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
            className={`h-2 rounded-full transition-all duration-500 ${
              i === current ? "w-8 bg-primary" : "w-4 bg-white/40 hover:bg-white/60"
            }`}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={i === current}
          />
        ))}
      </div>

      {/* Arrows — positioned at bottom-right, away from text */}
      <div className="absolute bottom-4 right-4 md:right-8 z-20 flex items-center gap-2">
        <button
          onClick={prev}
          className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
          aria-label="Previous slide"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          onClick={next}
          className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300"
          aria-label="Next slide"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
};

export default HeroSlider;
