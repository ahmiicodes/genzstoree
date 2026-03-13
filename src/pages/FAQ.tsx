import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import RevealOnScroll from "../components/RevealOnScroll";

const faqs = [
  {
    question: "How can I place an order?",
    answer: "You can place an order directly through our website by adding items to your cart and proceeding to checkout. You can also order via WhatsApp by clicking the WhatsApp button on any product page.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept Cash on Delivery (COD) across all of Pakistan. Online bank transfers and JazzCash/EasyPaisa payments are also available at checkout.",
  },
  {
    question: "How long does delivery take?",
    answer: "Orders are typically delivered within 3-5 business days across Pakistan. Major cities like Karachi, Lahore, and Islamabad may receive orders within 2-3 days.",
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 7-day return policy. If you're not satisfied with your purchase, you can return it within 7 days of delivery in its original condition for a full refund or exchange.",
  },
  {
    question: "Are the products authentic?",
    answer: "Yes! We guarantee 100% authentic products. All items are sourced directly from verified manufacturers and trusted suppliers.",
  },
  {
    question: "Do you offer free shipping?",
    answer: "Yes, we offer free shipping on all orders above Rs. 3,000. Orders below this amount have a flat delivery fee of Rs. 200.",
  },
  {
    question: "Can I track my order?",
    answer: "Yes, once your order is dispatched, you'll receive a tracking number via SMS and WhatsApp. You can use it to track your delivery in real-time.",
  },
  {
    question: "Do you deliver internationally?",
    answer: "Currently, we only deliver within Pakistan. We are working on expanding our delivery services to international destinations soon.",
  },
  {
    question: "How do I contact customer support?",
    answer: "You can reach us via WhatsApp at +92 300 0000000, email at support@genzstore.pk, or through the Customer Care page on our website. We're available 24/7.",
  },
  {
    question: "Can I cancel my order?",
    answer: "Yes, you can cancel your order before it's dispatched by contacting us on WhatsApp or through our Customer Care page. Once dispatched, cancellation is not possible but you can use our return policy.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="FAQ — Frequently Asked Questions | Gen Z Store Pakistan"
        description="Find answers to common questions about Gen Z Store Pakistan. Learn about Cash on Delivery, shipping, returns, order tracking, payment methods and more. Shop with confidence!"
        keywords="Gen Z Store FAQ, online shopping questions Pakistan, cash on delivery FAQ, shipping Pakistan, return policy Pakistan, order tracking Pakistan, Gen Z Store help"
        canonical="/faq"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": faqs.map(faq => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": { "@type": "Answer", "text": faq.answer }
          }))
        }}
      />
      <Header />

      <main className="py-16 px-6">
        <div className="container mx-auto max-w-3xl">
          <RevealOnScroll>
            <div className="text-center mb-12">
              <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Frequently Asked Questions
              </h1>
              <p className="text-muted-foreground text-sm md:text-base max-w-lg mx-auto">
                Got questions? We've got answers. Find everything you need to know about shopping with Gen Z Store.
              </p>
              <div className="luxury-divider mt-6" />
            </div>
          </RevealOnScroll>

          <div className="space-y-3">
            {faqs.map((faq, i) => {
              const isOpen = openIndex === i;
              return (
                <RevealOnScroll key={i}>
                  <div className="border border-border/60 rounded-2xl overflow-hidden bg-card hover:border-primary/30 transition-colors duration-300">
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      className="w-full flex items-center justify-between px-6 py-5 text-left group"
                    >
                      <span className="text-sm md:text-base font-semibold text-foreground group-hover:text-primary transition-colors duration-300 pr-4">
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-muted-foreground group-hover:text-primary shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      className="overflow-hidden transition-all duration-300 ease-in-out"
                      style={{
                        maxHeight: isOpen ? "300px" : "0px",
                        opacity: isOpen ? 1 : 0,
                      }}
                    >
                      <div className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>

          <RevealOnScroll>
            <div className="mt-12 text-center p-8 rounded-2xl border border-border/60 bg-card">
              <h3 className="text-lg font-bold text-foreground mb-2">Still have questions?</h3>
              <p className="text-muted-foreground text-sm mb-4">Our team is here to help you 24/7</p>
              <a
                href="https://wa.me/923124027080?text=Hi!%20I%20have%20a%20question."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 text-sm"
              >
                💬 Chat on WhatsApp
              </a>
            </div>
          </RevealOnScroll>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FAQ;
