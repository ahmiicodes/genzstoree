import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroBanner from "../components/content/HeroBanner";
import CategoryChain from "../components/content/CategoryChain";
import ProductCarousel from "../components/content/ProductCarousel";
import CategoryProductSection from "../components/content/CategoryProductSection";
import EditorialSection from "../components/content/EditorialSection";
import FlashDeals from "../components/content/FlashDeals";
import Testimonials from "../components/content/Testimonials";
import NewArrivals from "../components/content/NewArrivals";
import WhatsAppButton from "../components/WhatsAppButton";
import RevealOnScroll from "../components/RevealOnScroll";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        <HeroBanner />

        <CategoryChain />

        <RevealOnScroll>
          <FlashDeals />
        </RevealOnScroll>

        <RevealOnScroll>
          <CategoryProductSection title="Women's Collection" category="women" viewAllSlug="women" />
        </RevealOnScroll>

        <RevealOnScroll delay={100} direction="right">
          <CategoryProductSection title="Men's Clothing" category="men" viewAllSlug="men" />
        </RevealOnScroll>

        <RevealOnScroll direction="scale">
          <ProductCarousel title="Trending Products" />
        </RevealOnScroll>

        <RevealOnScroll>
          <NewArrivals />
        </RevealOnScroll>

        <RevealOnScroll delay={50} direction="left">
          <CategoryProductSection title="Beauty & Cosmetics" category="beauty" viewAllSlug="beauty" />
        </RevealOnScroll>

        <RevealOnScroll>
          <Testimonials />
        </RevealOnScroll>

        <RevealOnScroll>
          <CategoryProductSection title="Bags & Accessories" category="bags" viewAllSlug="bags" />
        </RevealOnScroll>

        <RevealOnScroll delay={50} direction="right">
          <CategoryProductSection title="Electronics & Gadgets" category="electronics" viewAllSlug="electronics" />
        </RevealOnScroll>

        <RevealOnScroll delay={100} direction="scale">
          <EditorialSection />
        </RevealOnScroll>
      </main>

      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
