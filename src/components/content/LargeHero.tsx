import heroImage from "@/assets/hero-marketplace.jpg";

const LargeHero = () => {
  return (
    <section className="w-full mb-16 px-6">
      <div className="w-full aspect-[16/9] mb-3 overflow-hidden">
        <img
          src={heroImage}
          alt="Ahmiicart - Pakistan's trending marketplace"
          className="w-full h-full object-cover"
        />
      </div>
      <div>
        <h2 className="text-sm font-normal text-foreground mb-1">
          Pakistan's Trending Marketplace
        </h2>
        <p className="text-sm font-light text-foreground">
          Shop the best deals on electronics, fashion, beauty & more — delivered to your doorstep
        </p>
      </div>
    </section>
  );
};

export default LargeHero;
