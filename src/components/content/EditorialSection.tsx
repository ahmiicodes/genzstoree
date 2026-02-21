import catKids from "@/assets/cat-kids.jpg";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const EditorialSection = () => {
  return (
    <section className="w-full mb-16 px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-4 max-w-[630px]">
          <h2 className="text-2xl font-normal text-foreground leading-tight md:text-xl">
            Your One-Stop Shop in Pakistan
          </h2>
          <p className="text-sm font-light text-foreground leading-relaxed">
            Ahmiicart brings you the most trending products from across Pakistan's top marketplaces. From electronics to fashion, beauty to home essentials — we curate the best deals so you don't have to search everywhere. Simply browse, pick your favorites, and order via WhatsApp. We handle the rest!
          </p>
          <div className="space-y-2 text-sm font-light text-foreground">
            <p>✓ Cash on Delivery available nationwide</p>
            <p>✓ Order easily via WhatsApp</p>
            <p>✓ Delivery across all major cities in Pakistan</p>
            <p>✓ Best prices guaranteed</p>
          </div>
          <a
            href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20know%20more%20about%20Ahmiicart."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-light text-foreground hover:text-foreground/80 transition-colors duration-200"
          >
            <span>Chat with us on WhatsApp</span>
            <ArrowRight size={12} />
          </a>
        </div>

        <div className="order-first md:order-last">
          <div className="w-full aspect-square overflow-hidden">
            <img src={catKids} alt="Kids & Baby products" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default EditorialSection;
