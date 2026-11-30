import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import AboutSidebar from "../../components/about/AboutSidebar";
import SEOHead from "../../components/SEOHead";

const OurStory = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Our Story — Gen Z Storee Pakistan" description="Gen Z Storee is Pakistan's online store for trending fashion, electronics, beauty and digital gifts. Prices in PKR, Cash on Delivery only." canonical="/about/our-story" />
      <Header />
      
      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>
        
        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
          <PageHeader 
            title="Our Story" 
            subtitle="Pakistan's best-loved finds, delivered to your doorstep"
          />
          
          <ContentSection>
            <div className="space-y-6">
              <h3 className="text-xl font-light text-foreground">Who We Are</h3>
              <p className="text-muted-foreground leading-relaxed">
                Gen Z Storee started with a simple idea — make it easier for people across Pakistan to shop trending, high-quality products without the hassle. We hand-pick the products worth your money and deliver them straight to your door across Pakistan. Pay in cash when your order arrives — no advance payment.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether you're looking for elegant unstitched suits, premium perfumes, stylish jewellery, or the latest beauty products — Gen Z Storee brings it all together in one place. Just browse, pick your favourites, and order on our website. It's that simple.
              </p>
            </div>
          </ContentSection>

          <ContentSection title="Why Choose Gen Z Store?">
            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">Cash on Delivery</h3>
                <p className="text-muted-foreground leading-relaxed">
                  We understand trust matters. That's why every order is Cash on Delivery across all cities and towns in Pakistan. Pay only when your order arrives at your doorstep — no upfront payment, no online payment.
                </p>
              </div>
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">Order on Our Website</h3>
                <p className="text-muted-foreground leading-relaxed">
                  No complicated forms. Browse the site, place your order, confirm your details, and we handle the rest. Fast, personal, and hassle-free shopping.
                </p>
              </div>
            </div>
          </ContentSection>

          <ContentSection title="Our Promise">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <h3 className="text-lg font-light text-foreground">🇵🇰 Delivery All Over</h3>
                <p className="text-muted-foreground">
                  We deliver to every city, town, and village across Pakistan within 3-5 business days.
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
                  Our team is available on WhatsApp and email to answer questions, help you choose, and track your orders.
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
