import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import LargeHero from "../components/content/LargeHero";
import FiftyFiftySection from "../components/content/FiftyFiftySection";
import OneThirdTwoThirdsSection from "../components/content/OneThirdTwoThirdsSection";
import ProductCarousel from "../components/content/ProductCarousel";
import EditorialSection from "../components/content/EditorialSection";
import WhatsAppButton from "../components/WhatsAppButton";
import RevealOnScroll from "../components/RevealOnScroll";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        <LargeHero />

        <RevealOnScroll>
          <FiftyFiftySection />
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <ProductCarousel />
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <OneThirdTwoThirdsSection />
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <EditorialSection />
        </RevealOnScroll>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
