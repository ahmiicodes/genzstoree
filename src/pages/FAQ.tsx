import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/SEOHead";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import RevealOnScroll from "../components/RevealOnScroll";

const faqs = [
  {
    question: "How can I place an order?",
    answer: "Place your order directly on our website — add items to your cart and check out with your name, delivery address, and phone number. No advance payment is needed; you pay in cash when your order arrives.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "Cash on Delivery (COD) only. You pay in cash, in Pakistani Rupees (Rs.), when your order arrives at your doorstep. We do not accept cards, bank transfer, JazzCash / EasyPaisa, or any online payment.",
  },
  {
    question: "How long does delivery take?",
    answer: "Delivery takes 3-5 days across Pakistan. Major cities like Karachi, Lahore, and Islamabad usually receive orders within 2-3 days, while remote areas may take 5-7 days.",
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 7-day return policy. If you're not satisfied with your purchase, or you receive a damaged or wrong item, message us on WhatsApp (0326 3820112) within 7 days of delivery with your order details and photos. Items must be unused and in original packaging.",
  },
  {
    question: "Are the products quality-checked?",
    answer: "Yes — every order is checked before dispatch. If something still arrives damaged or wrong, contact us on WhatsApp within 7 days and we'll arrange a replacement or refund.",
  },
  {
    question: "Do you offer free shipping?",
    answer: "Free delivery across Pakistan — delivery and COD charges included in the listed price. No separate delivery charge at checkout. Cash on Delivery only, pay in cash on arrival.",
  },
  {
    question: "Can I track my order?",
    answer: "Yes, once your order is dispatched, you'll receive tracking details on WhatsApp. You can use them to track your delivery through the courier's website.",
  },
  {
    question: "Do you deliver internationally?",
    answer: "No — physical orders are delivered within Pakistan only. We do not deliver outside Pakistan.",
  },
  {
    question: "How do I contact customer support?",
    answer: "Message us on WhatsApp at 0326 3820112 (support only) or email Supportgenz@gmail.com. We're available Mon–Sat, 10AM – 8PM (PKT).",
  },
  {
    question: "Can I cancel my order?",
    answer: "Yes, you can cancel your order before it's dispatched by messaging us on WhatsApp with your order details. Once dispatched, cancellation is not possible but you can use our 7-day return policy.",
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="FAQ — Frequently Asked Questions | Gen Z Storee Pakistan"
        description="Find answers to common questions about Gen Z Storee Pakistan. Learn about Cash on Delivery (COD) in PKR, delivery in 3–5 days across Pakistan, 7-day returns, order tracking and more."
        keywords="Gen Z Storee FAQ, online shopping Pakistan questions, cash on delivery FAQ, COD Pakistan, delivery Pakistan, return policy, order tracking, Gen Z Storee help"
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
                Got questions? We've got answers. Find everything you need to know about shopping with Gen Z Storee in Pakistan.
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
              <p className="text-muted-foreground text-sm mb-4">Our team is here to help you, Mon–Sat 10AM – 8PM (PKT)</p>
              <a
                href="https://wa.me/923263820112"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all duration-300 text-sm"
              >
                💬 Chat with Support on WhatsApp
              </a>
              <p className="text-muted-foreground text-xs mt-3">
                Or email us at{" "}
                <a href="mailto:Supportgenz@gmail.com" className="underline">
                  Supportgenz@gmail.com
                </a>
              </p>
            </div>
          </RevealOnScroll>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FAQ;
