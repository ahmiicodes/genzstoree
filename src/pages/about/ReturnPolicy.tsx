import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import AboutSidebar from "../../components/about/AboutSidebar";
import SEOHead from "../../components/SEOHead";

const ReturnPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Return Policy — 7-Day Returns | Gen Z Storee" description="7-day easy returns at Gen Z Storee Pakistan. Unused items in original packaging, contact support on WhatsApp within 7 days." canonical="/about/return-policy" />
      <Header />
      
      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>
        
        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
          <PageHeader 
            title="Return & Exchange Policy" 
            subtitle="Your satisfaction is our priority"
          />
          
          <ContentSection title="Return Policy">
            <div className="space-y-8">
              <p className="text-lg text-muted-foreground leading-relaxed">
                At Gen Z Storee, we want you to be completely happy with your purchase. If something isn't right, we're here to help. Our return window matches the one our fulfilment partner Markaz offers on every product: 7 days from delivery.
              </p>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4 p-6 border border-border rounded-lg">
                  <h3 className="text-lg font-light text-foreground">7-Day Return Window</h3>
                  <p className="text-muted-foreground">
                    You can request a return or exchange within 7 days of receiving your order. Message us on WhatsApp (0326 3820112) with your order details and photos of the product.
                  </p>
                </div>
                <div className="space-y-4 p-6 border border-border rounded-lg">
                  <h3 className="text-lg font-light text-foreground">Damaged / Wrong Items</h3>
                  <p className="text-muted-foreground">
                    If you receive a damaged, defective, or wrong item, message us immediately on WhatsApp. We'll arrange a free replacement or full refund.
                  </p>
                </div>
              </div>
            </div>
          </ContentSection>

          <ContentSection title="Refunds — How You Get Your Money Back">
            <div className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                Once a return is approved and we have received and checked the item, your refund is sent to your JazzCash, Easypaisa or bank account within 3–5 business days. Because physical orders are Cash on Delivery, there is no card payment to reverse — the refund is a direct transfer to the account you give us. If you refused a Cash on Delivery parcel at the door, no cash was collected from you, so there is nothing to refund; the return delivery cost in that case is ours, not yours.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Digital gifts cannot be returned once development has started, because each one is built for one person. If we have not started your digital gift yet, message us on WhatsApp and we will discuss it with you.
              </p>
            </div>
          </ContentSection>

          <ContentSection title="How to Return">
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="space-y-3 text-center">
                  <div className="text-3xl">📱</div>
                  <h4 className="text-lg font-light text-foreground">Step 1</h4>
                  <p className="text-muted-foreground text-sm">
                    Message us on WhatsApp at 0326 3820112 with your order ID and photos
                  </p>
                </div>
                <div className="space-y-3 text-center">
                  <div className="text-3xl">📦</div>
                  <h4 className="text-lg font-light text-foreground">Step 2</h4>
                  <p className="text-muted-foreground text-sm">
                    Pack the item in its original packaging and hand it to the courier when they arrive
                  </p>
                </div>
                <div className="space-y-3 text-center">
                  <div className="text-3xl">✅</div>
                  <h4 className="text-lg font-light text-foreground">Step 3</h4>
                  <p className="text-muted-foreground text-sm">
                    Once we receive and inspect the item, we'll send a replacement or process a refund within 3-5 days
                  </p>
                </div>
              </div>
            </div>
          </ContentSection>

          <ContentSection title="Non-Returnable Items">
            <div className="space-y-4">
              <p className="text-muted-foreground leading-relaxed">
                The following items cannot be returned or exchanged:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Used, worn, washed, or altered products</li>
                <li>Perfumes and beauty products (once opened/sealed broken)</li>
                <li>Undergarments and intimate wear</li>
                <li>Items returned after 7 days</li>
                <li>Items without original packaging or tags</li>
              </ul>
            </div>
          </ContentSection>

          <ContentSection title="Need Help?">
            <div className="bg-muted/10 rounded-lg p-8">
              <h3 className="text-xl font-light text-foreground mb-4">Have a question about returns?</h3>
              <p className="text-muted-foreground mb-6">
                Our customer care team is available on WhatsApp and email to help you with any return or exchange queries. We respond within minutes during business hours.
              </p>
              <a href="mailto:Supportgenz@gmail.com" target="_blank" rel="noopener noreferrer">
                <button className="bg-gold text-primary-foreground px-6 py-3 text-sm font-medium tracking-wider uppercase hover:bg-gold-dark transition-all duration-500">
                  Email Us
                </button>
              </a>
            </div>
          </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default ReturnPolicy;
