import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full bg-card text-foreground pt-16 pb-4 px-6 border-t border-border/50 mt-20">
      <div>
        {/* Top section with brand */}
        <div className="text-center mb-12">
          <span className="font-display text-2xl font-semibold gold-shimmer">Ahmiicart</span>
          <p className="text-sm font-light text-muted-foreground mt-3 max-w-md mx-auto">
            Pakistan's premium marketplace — curated deals on fashion, beauty, electronics & more.
          </p>
          <div className="luxury-divider mt-6" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Contact */}
          <div>
            <h4 className="text-gold text-xs tracking-[0.2em] uppercase font-light mb-4">Contact</h4>
            <div className="space-y-3 text-sm font-light text-muted-foreground">
              <a href="https://wa.me/923000000000" target="_blank" rel="noopener noreferrer" className="block hover:text-gold transition-colors duration-300">
                +92 300 000 0000
              </a>
              <p>support@ahmiicart.pk</p>
              <p>Cash on Delivery Available</p>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-gold text-xs tracking-[0.2em] uppercase font-light mb-4">Shop</h4>
            <ul className="space-y-2">
              {["Electronics", "Fashion", "Beauty", "Home & Kitchen", "Kids & Baby"].map((item) => (
                <li key={item}>
                  <Link to={`/category/${item.toLowerCase().replace(/\s+&\s+/g, '-')}`} className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">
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
                <a href="https://wa.me/923000000000" target="_blank" rel="noopener noreferrer" className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">
                  WhatsApp
                </a>
              </li>
              <li><a href="#" className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">Instagram</a></li>
              <li><a href="#" className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">Facebook</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-border/50 -mx-6 px-6 pt-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs font-light text-muted-foreground mb-1 md:mb-0">
            © 2025 Ahmiicart. All rights reserved.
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
