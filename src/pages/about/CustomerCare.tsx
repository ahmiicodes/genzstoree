import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../../components/ui/accordion";
import AboutSidebar from "../../components/about/AboutSidebar";
import SEOHead from "../../components/SEOHead";

const CustomerCare = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Customer Care — Gen Z Storee Pakistan" description="Contact Gen Z Storee support on WhatsApp 0326 3820112 or email Supportgenz@gmail.com. Mon–Sat, 10AM–8PM PKT." canonical="/about/customer-care" />
      <Header />
      
      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>
        
        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
        <PageHeader 
          title="Customer Care" 
          subtitle="We're here to help you with your shopping experience"
        />
        
        <ContentSection title="Contact Us">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <h3 className="text-lg font-light text-foreground">WhatsApp</h3>
              <a href="https://wa.me/923263820112" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">0326 3820112</a>
              <p className="text-sm text-muted-foreground">Mon–Sat: 10AM – 8PM (PKT)<br />Response within minutes<br />Support only — orders are placed on our website</p>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-light text-foreground">Email</h3>
              <p className="text-muted-foreground">Supportgenz@gmail.com</p>
              <p className="text-sm text-muted-foreground">Response within 24 hours</p>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-light text-foreground">Order on Our Website</h3>
              <a href="/category/shop">
                <Button variant="outline" className="rounded-none">
                  Shop Now
                </Button>
              </a>
              <p className="text-sm text-muted-foreground">Orders are placed on our website and paid by Cash on Delivery</p>
            </div>
          </div>
        </ContentSection>

        <ContentSection title="Cancel or Change Your Order">
          <div className="space-y-3 text-muted-foreground">
            <p className="text-sm">
              Changed your mind? Message us on WhatsApp{" "}
              <a href="https://wa.me/923263820112" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">0326 3820112</a>{" "}
              or email Supportgenz@gmail.com with your order number (it looks like GZ-...) and tell us what to change or cancel.
            </p>
            <ul className="text-sm space-y-2 list-disc pl-5">
              <li><span className="font-semibold text-foreground">Before you confirm your order:</span> changes and cancellations are free — just message us.</li>
              <li><span className="font-semibold text-foreground">After confirmation but before dispatch:</span> message us and we will try to stop or change it.</li>
              <li><span className="font-semibold text-foreground">After dispatch:</span> the 7-day return policy applies — see our Return Policy.</li>
            </ul>
            <p className="text-sm">
              Please confirm within 12 hours — if we don&apos;t hear from you, we will NOT dispatch your order; we will send you a reminder, and your order is only placed once you confirm. If you never reply, your order stays unconfirmed and is never sent to our supplier.
            </p>
          </div>
        </ContentSection>

        <ContentSection title="Frequently Asked Questions">
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="cod" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                How does Cash on Delivery (COD) work?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Simply place your order on our website. We'll confirm your order and ship it to your address. You pay the delivery person in cash, in Pakistani Rupees, when you receive your package. No upfront payment, no card, no online payment.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="shipping" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                What are your delivery timeframes?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We deliver across Pakistan within 3-5 days. Major cities (Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad) usually receive orders within 2-3 days. Remote areas may take 5-7 days.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="returns" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                What is your return policy?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We offer a 7-day return/exchange policy. If you receive a damaged or wrong product, message us on WhatsApp immediately with photos. We'll arrange a replacement or refund. Items must be unused and in original packaging.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="order" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                How do I place an order?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Browse our products, add what you like to your cart, and place your order on our website with your name, address, and phone number. We'll confirm your order, and you pay in cash on delivery.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="cancel-change" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                How do I cancel or change my order?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Message us on WhatsApp 0326 3820112 or email Supportgenz@gmail.com with your order number and what you&apos;d like to change or cancel. Changes and cancellations are free before you confirm your order. After confirmation but before dispatch, message us and we&apos;ll try to stop or change it. After dispatch, our 7-day return policy applies. Please confirm within 12 hours — if we don&apos;t hear from you, we will NOT dispatch your order; we will send you a reminder, and your order is only placed once you confirm.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="tracking" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                Can I track my order?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Yes! Once your order is shipped, we'll share a tracking number and courier details on WhatsApp. You can track your parcel through the courier's website.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="areas" className="border border-border rounded-lg px-6">
              <AccordionTrigger className="text-left hover:no-underline">
                Which areas do you deliver to?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We deliver to all cities and towns across Pakistan, including Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta, Sialkot, Gujranwala, Hyderabad, and all other areas covered by courier services.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </ContentSection>

        <ContentSection title="Send Us a Message">
          <div>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-light text-foreground">Full Name</label>
                  <Input className="rounded-none" placeholder="Enter your full name" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-light text-foreground">Phone Number</label>
                  <Input className="rounded-none" placeholder="+92 3XX XXXXXXX" />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-light text-foreground">Email (Optional)</label>
                <Input type="email" className="rounded-none" placeholder="Enter your email" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-light text-foreground">Order ID (Optional)</label>
                <Input className="rounded-none" placeholder="Enter your order ID if applicable" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-light text-foreground">How can we help you?</label>
                <Textarea 
                  className="rounded-none min-h-[120px]" 
                  placeholder="Please describe your inquiry in detail"
                />
              </div>
              
              <Button type="submit" className="w-full rounded-none">
                Send Message
              </Button>
            </form>
          </div>
        </ContentSection>
        </main>
      </div>
      
      <Footer />
    </div>
  );
};

export default CustomerCare;
