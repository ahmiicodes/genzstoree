import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full bg-card text-foreground pt-16 pb-4 px-6 border-t border-border/50 mt-20">
      <div>
        {/* Top section with brand */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-1">
            <img src="/logo.png" alt="Gen Z Storee" className="h-14 w-auto mix-blend-screen" />
            <span className="font-display text-2xl font-bold text-foreground">Storee</span>
          </div>
          <p className="text-sm font-light text-muted-foreground mt-3 max-w-md mx-auto">
            Pakistan's premium marketplace — curated deals on fashion, beauty, electronics & more. Cash on Delivery all over Pakistan.
          </p>
          <div className="luxury-divider mt-6" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Contact */}
          <div>
            <h4 className="text-gold text-xs tracking-[0.2em] uppercase font-light mb-4">Contact</h4>
            <div className="space-y-3 text-sm font-light text-muted-foreground">
              <a href="https://wa.me/923124027080" target="_blank" rel="noopener noreferrer" className="block hover:text-gold transition-colors duration-300">
                WhatsApp: +92 312 4027080
              </a>
              <p>Supportgenz@gmail.com</p>
              
              <p className="text-gold font-medium">Cash on Delivery Available</p>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-gold text-xs tracking-[0.2em] uppercase font-light mb-4">Shop</h4>
            <ul className="space-y-2">
              {["Women's Unstitched", "Perfumes", "Jewellery", "Beauty", "Men's Clothing"].map((item) => (
                <li key={item}>
                  <Link to={`/category/${item.toLowerCase().replace(/[']\s*/g, '').replace(/\s+/g, '-')}`} className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-gold text-xs tracking-[0.2em] uppercase font-light mb-4">Support</h4>
            <ul className="space-y-2">
              {[
                { label: "Customer Care", to: "/about/customer-care" },
                { label: "Delivery Info", to: "/about/delivery-info" },
                { label: "Return Policy", to: "/about/return-policy" },
                { label: "Our Story", to: "/about/our-story" },
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-gold text-xs tracking-[0.2em] uppercase font-light mb-4">Connect</h4>
            <ul className="space-y-2">
              <li>
                <a href="https://wa.me/923124027080" target="_blank" rel="noopener noreferrer" className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">
                  WhatsApp
                </a>
              </li>
              <li><a href="#" className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">Instagram</a></li>
              
              <li><a href="https://tiktok.com/@genzstore130" target="_blank" rel="noopener noreferrer" className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300 flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.86a8.28 8.28 0 004.76 1.5v-3.4a4.85 4.85 0 01-1-.27z"/></svg>
                TikTok
              </a></li>
            </ul>
            <div className="mt-4 p-3 border border-gold/20 rounded">
              <p className="text-xs text-gold font-medium">💳 Payment</p>
              <p className="text-xs text-muted-foreground mt-1">Cash on Delivery (COD) — Pay when you receive your order</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border/50 -mx-6 px-6 pt-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs font-light text-muted-foreground mb-1 md:mb-0">
            © 2025 Gen Z Storee. All rights reserved. Delivering across Pakistan 🇵🇰
          </p>
          <div className="flex space-x-6">
            <Link to="/privacy-policy" className="text-xs font-light text-muted-foreground hover:text-gold transition-colors duration-300">Privacy Policy</Link>
            <Link to="/terms-of-service" className="text-xs font-light text-muted-foreground hover:text-gold transition-colors duration-300">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
