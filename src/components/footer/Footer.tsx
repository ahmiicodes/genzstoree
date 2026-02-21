import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full bg-background text-foreground pt-8 pb-2 px-6 border-t border-border mt-48">
      <div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-8">
          {/* Brand */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Ahmiicart</h2>
            <p className="text-sm font-light text-muted-foreground leading-relaxed max-w-md mb-6">
              Pakistan's trending marketplace — shop the best deals on electronics, fashion, beauty & more. Order via WhatsApp!
            </p>

            <div className="space-y-2 text-sm font-light text-muted-foreground">
              <div>
                <p className="font-normal text-foreground mb-1">Order via WhatsApp</p>
                <a
                  href="https://wa.me/923000000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground transition-colors"
                >
                  +92 300 000 0000
                </a>
              </div>
              <div>
                <p className="font-normal text-foreground mb-1 mt-3">Email</p>
                <p>support@ahmiicart.pk</p>
              </div>
              <div>
                <p className="font-normal text-foreground mb-1 mt-3">Delivery</p>
                <p>All major cities in Pakistan</p>
                <p>Cash on Delivery available</p>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-sm font-normal mb-4">Shop</h4>
              <ul className="space-y-2">
                <li><Link to="/category/electronics" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Electronics</Link></li>
                <li><Link to="/category/fashion" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Fashion</Link></li>
                <li><Link to="/category/beauty" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Beauty</Link></li>
                <li><Link to="/category/home-kitchen" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Home & Kitchen</Link></li>
                <li><Link to="/category/mobile-accessories" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Mobile Accessories</Link></li>
                <li><Link to="/category/kids-baby" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Kids & Baby</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-normal mb-4">Support</h4>
              <ul className="space-y-2">
                <li><Link to="/about/customer-care" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Customer Care</Link></li>
                <li><Link to="/about/delivery-info" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Delivery Info</Link></li>
                <li><Link to="/about/return-policy" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Return Policy</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-normal mb-4">Connect</h4>
              <ul className="space-y-2">
                <li>
                  <a href="https://wa.me/923000000000" target="_blank" rel="noopener noreferrer" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">
                    WhatsApp
                  </a>
                </li>
                <li><a href="#" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Instagram</a></li>
                <li><a href="#" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">Facebook</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border -mx-6 px-6 pt-2">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm font-light text-muted-foreground mb-1 md:mb-0">
            © 2025 Ahmiicart. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <Link to="/privacy-policy" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="text-sm font-light text-muted-foreground hover:text-foreground transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
