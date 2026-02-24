import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import LargeHero from "../components/content/LargeHero";
import CategoryChain from "../components/content/CategoryChain";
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

        <CategoryChain />

        <RevealOnScroll>
          <ProductCarousel title="Super Savings" subtitle="Best Deals" />
        </RevealOnScroll>

        <RevealOnScroll delay={100}>
          <ProductCarousel title="Best Delivery Products" subtitle="Fast Shipping" />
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
