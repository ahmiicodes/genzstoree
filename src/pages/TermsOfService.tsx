import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Terms of Service — Gen Z Storee"
        description="The terms governing your use of Gen Z Storee, including ordering, payment, shipping, and account responsibilities."
        canonical="/terms-of-service"
      />
      <Header />
      
      <main className="pt-6">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-light text-foreground mb-4">Terms of Service</h1>
            <p className="text-muted-foreground">Last updated: February 21, 2025</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Agreement to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing and using the Gen Z Storee website and services, you accept and agree to be bound by these Terms of Service. These terms govern your use of our website, products, and ordering services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">How Ordering Works</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Gen Z Storee is a Pakistan online store. Orders are placed on our website. Here's how it works:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Browse products on our website</li>
                <li>Place your order on our website and confirm your details</li>
                <li>Confirm your order details (product, quantity, delivery address)</li>
                <li>We process and ship your order via trusted courier partners</li>
                <li>Pay in cash, in Pakistani Rupees, when you receive your order (Cash on Delivery)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Pricing & Payment</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Prices</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    All prices are listed in Pakistani Rupees (Rs. / PKR). Free delivery across Pakistan — delivery and COD charges included in the listed price. No separate delivery charge at checkout. Cash on Delivery only, pay in cash on arrival. We reserve the right to update prices without prior notice.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Payment Method</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We exclusively accept Cash on Delivery (COD). You pay the full order amount, in Pakistani Rupees, to the delivery person when you receive your parcel. No advance payment, no card, and no online payment is accepted.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Shipping & Delivery</h2>
              <p className="text-muted-foreground leading-relaxed">
                We deliver across Pakistan only, via trusted courier partners (TCS, Leopards, M&P). Delivery takes 3-5 days — 2-3 days for major cities and 5-7 days for remote areas. Delivery dates are estimates and may vary due to courier delays or unforeseen circumstances. Free delivery across Pakistan — delivery and COD charges included in the listed price. No separate delivery charge at checkout. Cash on Delivery only, pay in cash on arrival.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Returns & Exchanges</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We accept returns and exchanges within 7 days of delivery, subject to the following conditions:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Items must be unused and in original packaging</li>
                <li>Opened perfumes and beauty products are non-returnable</li>
                <li>Message us on WhatsApp with photos of the issue</li>
                <li>Refunds are processed within 3-5 business days after inspection</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Order Cancellation</h2>
              <p className="text-muted-foreground leading-relaxed">
                You can cancel your order before it is dispatched by messaging us on WhatsApp. Once an order has been shipped, it cannot be cancelled. You may use our return policy instead.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed">
                Gen Z Storee shall not be liable for any damages arising from the use of our website or products beyond the purchase price of the item. We are not responsible for courier delays, lost packages after delivery confirmation, or product misuse.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These terms are governed by and construed in accordance with the laws of Pakistan. Any disputes shall be subject to the jurisdiction of courts in Pakistan.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Contact Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about these Terms, please contact us:
              </p>
              <div className="mt-4 text-muted-foreground">
                <p>WhatsApp (support only): 0326 3820112</p>
                <p>Email: Supportgenz@gmail.com</p>
              </div>
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default TermsOfService;
