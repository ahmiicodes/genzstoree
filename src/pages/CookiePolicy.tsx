import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Cookie Policy — Gen Z Storee"
        description="How Gen Z Storee uses cookies and similar technologies, including Google Analytics, and how you can control them."
        canonical="/cookie-policy"
      />
      <Header />

      <main className="pt-6">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <header className="mb-12 text-center">
            <h1 className="text-4xl font-light text-foreground mb-4">Cookie Policy</h1>
            <p className="text-muted-foreground">Last updated: December 3, 2026</p>
          </header>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">What Cookies Are</h2>
              <p className="text-muted-foreground leading-relaxed">
                Cookies are small files stored on your device when you visit a website. They let the website remember things — for example, your cookie choice, or which region's prices to show for digital gifts. Some cookies are needed for the site to work; others are used for analytics.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Cookies We Use</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Strictly necessary cookies</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    These are needed for the website to work at all: keeping you signed in to the admin panel (admin only), remembering your cookie consent choice, and remembering the region detected for digital gift pricing. They are always on, and they do not track you.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Analytics cookies — Google Analytics (GA4)</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We use Google Analytics (GA4) to understand how visitors use the store — which pages are visited, which products people look at, and roughly where visitors come from. Google Analytics sets cookies on your device and collects anonymous usage data, including your IP address (which Google may store). Analytics cookies are <strong className="text-foreground">off by default</strong>: they are only enabled if you choose "Accept" in the cookie banner. If you choose "Decline", no analytics cookies are set and Google Analytics does not track your visit.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-light text-foreground mb-2">Third-party content</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Some pages embed content from other services — for example YouTube videos for digital gift previews, and product images hosted on our fulfilment partner's servers. Those services may set their own cookies when you view that content. We do not control those cookies; see the privacy policies of YouTube (Google) and Markaz for details.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Your Choice</h2>
              <p className="text-muted-foreground leading-relaxed">
                When you first visit Gen Z Storee you will see a cookie banner asking whether to allow analytics cookies. You can accept or decline — the store works the same either way. Your choice is remembered on your device, and you can change it at any time by clearing your browser's cookies for this site and visiting again, or by using your browser's cookie controls.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-light text-foreground mb-4">Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about this Cookie Policy, please contact us:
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

export default CookiePolicy;
