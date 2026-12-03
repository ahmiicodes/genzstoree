import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Privacy Policy — Gen Z Storee"
        description="How Gen Z Storee collects, uses, and protects your personal data when you shop, browse, or contact us."
        canonical="/privacy-policy"
      />
      <Header />

      <main className="pt-6">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-light text-foreground mb-4">Privacy Policy</h1>
            <p className="text-muted-foreground">Last updated: December 3, 2026</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">
                At Gen Z Storee ("we," "our," or "us"), we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains what we collect, why we collect it, and who actually receives it when you visit our website, place an order, or contact us. Gen Z Storee is an online store based in Pakistan. Our physical products are delivered across Pakistan only; our digital gifts are sold worldwide.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Information We Collect</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Order information (what you give us)</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    When you place an order on our website we collect:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                    <li>Full name and phone number</li>
                    <li>Delivery address (city, area, full address)</li>
                    <li>Email address (if provided — it is used to send your order confirmation)</li>
                    <li>Order details: products, quantities, prices, and any customisation details you ask for (digital gifts)</li>
                    <li>Messages you send us about your order — including the exact text, date and time, so we can keep a record of confirmations, changes, cancellations and return requests</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Browsing information (collected automatically)</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We automatically collect limited information about your device and browsing, including your IP address, browser type, approximate location (country/region, used only to show the right currency for digital gifts), and the pages you visit. This is used to improve the website and to understand which products people are looking for. See our Cookie Policy for how analytics cookies are handled.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Reviews</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    If you leave a product review we collect the name you give, your rating and your comment. Reviews are held for approval before they appear on the website.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">How We Use Your Information</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Processing and fulfilling your Cash on Delivery orders</li>
                <li>Sending order confirmations and delivery updates by email and by WhatsApp message, and asking you to confirm your order within 12 hours</li>
                <li>Providing customer support and responding to your questions</li>
                <li>Handling cancellations, changes and returns, and keeping a record of them</li>
                <li>Improving our website and product range</li>
                <li>Sending promotional messages only if you have agreed to receive them</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Who Receives Your Information</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We do not sell your personal information to anyone. Your data is shared only with the parties who need it to fulfil your order or run the website:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li><strong className="text-foreground">Markaz (our fulfilment partner)</strong> — every physical order is fulfilled through Markaz. Your name, phone number and delivery address are sent to Markaz so the parcel can be packed and delivered, and Markaz passes those details to the courier.</li>
                <li><strong className="text-foreground">Couriers (PostEx, EasyShip and Dex, via Markaz)</strong> — the courier delivering your parcel receives your name, phone number and delivery address so they can contact you and deliver the parcel. Cash on Delivery is collected by the courier on our behalf.</li>
                <li><strong className="text-foreground">WhatsApp / Meta</strong> — order confirmations, delivery updates and support messages are sent over WhatsApp. Your phone number and message content are processed by WhatsApp (Meta) as part of delivering those messages.</li>
                <li><strong className="text-foreground">Email delivery (Lovable)</strong> — order confirmation emails are sent through our email service, which processes your email address and the order details in the confirmation.</li>
                <li><strong className="text-foreground">Hosting and database (Lovable and Supabase)</strong> — our website and its database are hosted by Lovable and Supabase. Order and customer records are stored there, protected by access controls, and are only visible to the store admin.</li>
                <li><strong className="text-foreground">Google Analytics (GA4)</strong> — anonymous browsing statistics are collected by Google Analytics. Analytics cookies are only enabled if you accept them in the cookie banner; see our Cookie Policy.</li>
                <li>When required by law or by the authorities in Pakistan.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-4">
                Digital gift orders are handled differently: your customisation details are discussed with you on WhatsApp, and any payment for a digital gift is arranged with you directly on WhatsApp (PayPal, crypto, bank transfer or mobile payment, as agreed). No online payment is taken on this website.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">How Long We Keep Your Data</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li><strong className="text-foreground">Orders:</strong> kept for 2 years. After that, orders are anonymised — your name, phone, email and address are removed, while the order totals are kept for the store's accounts.</li>
                <li><strong className="text-foreground">Order confirmation email bodies:</strong> kept for 90 days, then wiped. The message id and delivery status are kept for audit.</li>
                <li><strong className="text-foreground">Customer profiles:</strong> kept until you ask us to delete them.</li>
                <li><strong className="text-foreground">Returns records:</strong> kept for 2 years, then anonymised in the same way as orders.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Your Rights — Access and Deletion</h2>
              <p className="text-muted-foreground leading-relaxed">
                You can ask us at any time what personal data we hold about you, and you can ask us to delete it. To make a request, message us on WhatsApp at 0326 3820112 or email Supportgenz@gmail.com with your name and phone number. When we delete your data we anonymise your orders and returns — your name, phone, email and address are replaced, while the order totals stay in the accounts. Please note that data already shared with Markaz or a courier for an order that is already in progress cannot be pulled back from them.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Data Security</h2>
              <p className="text-muted-foreground leading-relaxed">
                Access to customer data is restricted to the store admin. Order records are stored in a protected database, and the admin panel is protected by a PIN with a lockout after repeated failed attempts. The public website never shows another customer's order details, and product cost and supplier information is never exposed on the storefront. No method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Children</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our store is aimed at general shoppers. If you are under 18, please place orders with a parent or guardian.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about this Privacy Policy, or want to ask for your data to be deleted, please contact us:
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

export default PrivacyPolicy;
