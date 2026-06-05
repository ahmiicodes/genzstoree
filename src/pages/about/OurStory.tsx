import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import AboutSidebar from "../../components/about/AboutSidebar";

const OurStory = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>
        
        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
          <PageHeader 
            title="Our Story" 
            subtitle="Bringing's best products to your doorstep"
          />
          
          <ContentSection>
            <div className="space-y-6">
              <h3 className="text-xl font-light text-foreground">Who We Are</h3>
              <p className="text-muted-foreground leading-relaxed">
                Gen Z Store was born from a simple idea — make it easier foris to shop trending, high-quality products without the hassle. We curate the best deals from topi marketplaces and deliver them straight to your door with Secure global checkout across all of.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're looking for elegant unstitched suits, premium perfumes, stylish jewellery, or the latest beauty products — Gen Z Store brings it all together in one place. Just browse, pick your favorites, and order via WhatsApp. It's that simple.
              </p>
            </div>
          </ContentSection>

          <ContentSection title="Why Choose Gen Z Store?">
            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">Secure global checkout</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We understand trust matters. That's why we offer Secure global checkout (COD) across all cities and towns in. Pay only when your order arrives at your doorstep — no upfront payment needed.
                </p>
              </div>
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">WhatsApp Ordering</h3>
                <p className="text-muted-foreground leading-relaxed">
                  No complicated checkout forms. Simply tap the WhatsApp button on any product, confirm your order details, and we handle the rest. Fast, personal, and hassle-free shopping experience.
                </p>
              </div>
            </div>
          </ContentSection>

          <ContentSection title="Our Promise">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">🇵🇰 Delivery All Over</h3>
                <p className="text-muted-foreground">
                  We deliver to every city, town, and village across within 3-5 business days.
                </p>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">💯 Quality Guaranteed</h3>
                <p className="text-muted-foreground">
                  Every product is hand-picked and quality-checked before shipping. If you're not satisfied, we'll make it right.
                </p>
              </div>
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">💬 Personal Service</h3>
                <p className="text-muted-foreground">
                  Our team is available on WhatsApp to answer questions, help you choose, and track your orders in real-time.
                </p>
              </div>
            </div>
          </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default OurStory;
