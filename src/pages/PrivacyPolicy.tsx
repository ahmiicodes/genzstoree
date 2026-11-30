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
            <p className="text-muted-foreground">Last updated: February 21, 2025</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">
                At Gen Z Storee ("we," "our," or "us"), we respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website, place an order, or interact with our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Information We Collect</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Personal Information</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We may collect personal information that you provide when placing an order on our website, including:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                    <li>Full name and phone number</li>
                    <li>Delivery address (city, area, full address)</li>
                    <li>Email address (if provided)</li>
                    <li>Order preferences and communication history</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Usage Information</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We automatically collect certain information about your device and browsing patterns, including IP address, browser type, and pages visited, to improve our website and shopping experience.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">How We Use Your Information</h2>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Processing and fulfilling your Cash on Delivery orders</li>
                <li>Sending order confirmations and delivery updates via WhatsApp or email</li>
                <li>Providing customer support and responding to inquiries</li>
                <li>Improving our website and product offerings</li>
                <li>Sending promotional messages (with your consent, via WhatsApp or email)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Information Sharing</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We do not sell or trade your personal information. We only share your data with:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>Courier partners (TCS, Leopards, M&P) for order delivery</li>
                <li>When required by law or authorities in Pakistan</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Data Security</h2>
              <p className="text-muted-foreground leading-relaxed">
                We implement appropriate measures to protect your personal information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about this Privacy Policy, please contact us:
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
