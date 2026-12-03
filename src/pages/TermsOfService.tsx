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
            <p className="text-muted-foreground">Last updated: December 3, 2026</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Agreement to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing and using the Gen Z Storee website and services, you accept and agree to be bound by these Terms of Service. These terms govern your use of our website, products, and ordering services. Gen Z Storee is an online store based in Pakistan. Physical products are sold in Pakistan only; digital gifts are sold worldwide.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">How Ordering Works (Physical Products)</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Gen Z Storee is a Pakistan online store. Physical orders are placed on our website and fulfilled through our partner Markaz. Here's how it works:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Browse products on our website and place your order with your name, phone number and delivery address.</li>
                <li>We send you an order confirmation by email and by WhatsApp message. Your order asks you to reply <strong className="text-foreground">1 to confirm, 2 to change your address, or 3 to cancel</strong>.</li>
                <li><strong className="text-foreground">Your order is only placed with our fulfilment partner once you confirm.</strong> You have 12 hours to confirm. If you do not reply within 12 hours, we will not dispatch your order — we will send you a reminder instead, and if you never reply the order is cancelled. We never dispatch an order that has not been confirmed.</li>
                <li>Once you confirm, we place the order with Markaz and the parcel is shipped by courier (PostEx, EasyShip or Dex).</li>
                <li>Pay in cash, in Pakistani Rupees, when you receive your order (Cash on Delivery).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Pricing & Payment</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Prices</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    All physical product prices are listed in Pakistani Rupees (Rs. / PKR). The price you see is the full price, including delivery and Cash on Delivery charges — there is no separate delivery charge at checkout. We reserve the right to update prices without prior notice; the price shown when you place your order is the price you pay.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Payment Method</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Physical products are Cash on Delivery (COD) only. You pay the full order amount, in Pakistani Rupees, to the delivery person when you receive your parcel. No advance payment, no card, and no online payment is accepted for physical products.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Shipping & Delivery</h2>
              <p className="text-muted-foreground leading-relaxed">
                We deliver physical products across Pakistan only, via Markaz and its courier partners (PostEx, EasyShip and Dex). Delivery takes 3–5 business days — 2–3 days for major cities and 5–7 days for remote areas. Delivery dates are estimates and may vary due to courier delays or unforeseen circumstances. We do not deliver physical products outside Pakistan.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Order Cancellation & Changes</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                To cancel or change your order, message us on WhatsApp at 0326 3820112 or email Supportgenz@gmail.com with your order number.
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li><strong className="text-foreground">Before you confirm:</strong> free to cancel or change — just reply 3 (cancel) or 2 (change address) to the confirmation message, or contact us.</li>
                <li><strong className="text-foreground">After you confirm but before dispatch:</strong> we will try to cancel or change it for you — message us as soon as possible.</li>
                <li><strong className="text-foreground">After dispatch:</strong> the order cannot be cancelled. If there is a problem with the parcel, use our 7-day return process instead (see our Return Policy).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Returns & Refunds</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We accept returns within 7 days of delivery, subject to the following conditions:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Items must be unused and in original packaging.</li>
                <li>Message us on WhatsApp with photos of the issue and your order number.</li>
                <li>Once a return is approved, the refund is sent to your JazzCash, Easypaisa or bank account. Refunds are processed within 3–5 business days after the returned item is received and checked.</li>
                <li>If you refuse a Cash on Delivery parcel at the door, no cash is collected from you. The return delivery cost is ours, not yours.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Full details are in our Return Policy.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Digital Gifts</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Digital gifts (personalised birthday, anniversary and proposal surprise websites) are sold worldwide and are ordered through WhatsApp, not through website checkout.
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Prices are shown for your region (for example USD, GBP, INR or PKR). The price you are quoted on WhatsApp is the price you pay.</li>
                <li>Customisation (names, photos, messages, colours and other changes) is quoted per customer — the cost is discussed with you on WhatsApp before we start, and there is no fixed customisation fee on the website.</li>
                <li>Payment for digital gifts is arranged with you on WhatsApp (PayPal, crypto, bank transfer or mobile payment, as agreed).</li>
                <li><strong className="text-foreground">No refund once development has started.</strong> Because each digital gift is built for one person, once we have started building it for you it cannot be returned or refunded. If we have not started yet, contact us on WhatsApp and we will discuss it with you.</li>
                <li>Delivery is a live preview link and the finished website, shared with you on WhatsApp.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Product Availability</h2>
              <p className="text-muted-foreground leading-relaxed">
                Stock is checked against our fulfilment partner before an order is dispatched. If a product, size or colour is no longer available, we will contact you and offer an alternative or cancel the order — you will not be charged for an order that cannot be fulfilled.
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
