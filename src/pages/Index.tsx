import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroSlider from "../components/content/HeroSlider";
import CategoryChain from "../components/content/CategoryChain";
import TrustBadges from "../components/content/TrustBadges";
import FeaturedProducts from "../components/content/FeaturedProducts";
import NewArrivals from "../components/content/NewArrivals";
import BestSellers from "../components/content/BestSellers";
import HowItWorks from "../components/content/HowItWorks";
import Testimonials from "../components/content/Testimonials";
import DeliveryBanner from "../components/content/DeliveryBanner";
import FlashSaleCTA from "../components/content/FlashSaleCTA";
import Newsletter from "../components/content/Newsletter";
import WhatsAppButton from "../components/WhatsAppButton";
import RevealOnScroll from "../components/RevealOnScroll";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        <HeroSlider />

        <RevealOnScroll>
          <CategoryChain />
        </RevealOnScroll>

        <RevealOnScroll>
          <TrustBadges />
        </RevealOnScroll>

        <RevealOnScroll>
          <FeaturedProducts />
        </RevealOnScroll>

        <RevealOnScroll>
          <NewArrivals />
        </RevealOnScroll>

        <RevealOnScroll>
          <BestSellers />
        </RevealOnScroll>

        <RevealOnScroll>
          <HowItWorks />
        </RevealOnScroll>

        <RevealOnScroll>
          <Testimonials />
        </RevealOnScroll>

        <RevealOnScroll>
          <DeliveryBanner />
        </RevealOnScroll>

        <RevealOnScroll direction="scale">
          <FlashSaleCTA />
        </RevealOnScroll>

        <RevealOnScroll>
          <Newsletter />
        </RevealOnScroll>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
