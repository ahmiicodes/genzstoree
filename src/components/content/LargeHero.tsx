import heroImage from "@/assets/hero-marketplace.jpg";

const LargeHero = () => {
  return (
    <section className="w-full mb-20 relative px-6">
      {/* Glow orbs */}
      <div className="glow-orb w-64 h-64 -top-20 -left-20" />
      <div className="glow-orb w-48 h-48 top-1/3 right-10" style={{ animationDelay: '2s' }} />

      <div className="w-full aspect-[16/7] overflow-hidden relative rounded-3xl glow-border">
        <img
          src={heroImage}
          alt="Gen Z Store - Pakistan's trending marketplace"
          className="w-full h-full object-cover scale-105 animate-[scale-in_1.2s_ease-out_forwards]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />

        {/* Content overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 lg:p-16">
          <div className="max-w-xl space-y-4">
            <p className="text-gold text-xs tracking-[0.3em] uppercase font-light animate-fade-in opacity-0 stagger-1">
              Exclusive Collection
            </p>
            <h1 className="font-display text-3xl md:text-5xl lg:text-6xl font-semibold text-foreground leading-[1.1] animate-fade-in opacity-0 stagger-2">
              Pakistan's Premium
              <br />
              <span className="gold-shimmer">Marketplace</span>
            </h1>
            <p className="text-foreground/70 text-sm md:text-base font-light max-w-md animate-fade-in opacity-0 stagger-3">
              Curated deals on fashion, beauty, electronics & more — delivered to your doorstep
            </p>
            <div className="flex gap-4 animate-fade-in opacity-0 stagger-4">
              <a
                href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20place%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-sm font-semibold tracking-wider uppercase hover:bg-primary/90 transition-all duration-500 rounded-xl shadow-[0_4px_20px_hsl(var(--primary)/0.4)]"
              >
                Shop Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LargeHero;
