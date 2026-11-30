import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import AboutSidebar from "../../components/about/AboutSidebar";
import SEOHead from "../../components/SEOHead";

const DeliveryInfo = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Delivery Info — Gen Z Storee Pakistan" description="Delivery across Pakistan in 3–5 days, free delivery included in the listed price. Cash on Delivery only, pay in cash on arrival." canonical="/about/delivery-info" />
      <Header />
      
      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>
        
        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
          <PageHeader 
            title="Delivery Information" 
            subtitle="Fast and reliable delivery across Pakistan"
          />
          
          <ContentSection title="Delivery Across Pakistan">
            <div className="grid md:grid-cols-2 gap-12 mb-16">
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">Standard Delivery</h3>
                <p className="text-muted-foreground leading-relaxed">
                  All orders are delivered via trusted courier partners across Pakistan. Delivery takes 3-5 days — 2-3 days for major cities and 5-7 days for remote areas.
                </p>
              </div>
              <div className="space-y-6">
                <h3 className="text-xl font-light text-foreground">Cash on Delivery (COD)</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Pay in cash, in Pakistani Rupees, when your order arrives at your doorstep. No card or online payment needed. Cash on Delivery is available for all orders across Pakistan.
                </p>
              </div>
            </div>

            <div className="bg-muted/10 rounded-lg p-8">
              <h3 className="text-2xl font-light text-foreground mb-6">Delivery Timeframes</h3>
              <div className="grid md:grid-cols-3 gap-8">
                <div>
                  <div className="text-3xl font-light text-primary mb-2">2-3 Days</div>
                  <p className="text-sm text-muted-foreground">Major Cities — Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad</p>
                </div>
                <div>
                  <div className="text-3xl font-light text-primary mb-2">3-5 Days</div>
                  <p className="text-sm text-muted-foreground">Other Cities — Multan, Peshawar, Quetta, Sialkot, Hyderabad & more</p>
                </div>
                <div>
                  <div className="text-3xl font-light text-primary mb-2">5-7 Days</div>
                  <p className="text-sm text-muted-foreground">Remote Areas — Towns and villages covered by courier services</p>
                </div>
              </div>
            </div>
          </ContentSection>

          <ContentSection title="Shipping Charges">
            <div className="space-y-8">
              <p className="text-lg text-muted-foreground leading-relaxed">
                Free delivery across Pakistan — delivery and COD charges included in the listed price. No separate delivery charge at checkout. Cash on Delivery only, pay in cash on arrival.
              </p>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-light text-foreground">Order Confirmation</h3>
                  <p className="text-muted-foreground">
                    After placing your order on our website, you'll receive a confirmation message with your order details, expected delivery date, and tracking information once shipped.
                  </p>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-light text-foreground">Order Tracking</h3>
                  <p className="text-muted-foreground">
                    Once your order is dispatched, we'll share a tracking number on WhatsApp. You can track your parcel through the courier's website or app.
                  </p>
                </div>
              </div>
            </div>
          </ContentSection>

          <ContentSection title="Cities We Deliver To">
            <div className="space-y-6">
              <p className="text-muted-foreground leading-relaxed">
                We deliver to all major and minor cities across Pakistan, including but not limited to:
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala", "Hyderabad", "Bahawalpur", "Sargodha", "Sukkur", "Abbottabad", "Mardan"].map((city) => (
                  <div key={city} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="w-1.5 h-1.5 bg-gold rounded-full flex-shrink-0" />
                    {city}
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground italic">...and all other areas covered by TCS, Leopards, and M&P courier services.</p>
            </div>
          </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default DeliveryInfo;
