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
            Pakistan online store — curated trending fashion, beauty, electronics, jewellery & custom digital gifts. Delivery across Pakistan, Cash on Delivery only.
          </p>
          <div className="luxury-divider mt-6" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Contact */}
          <div>
            <h3 className="text-gold text-sm font-semibold mb-4">Contact</h3>
            <div className="space-y-3 text-sm font-light text-muted-foreground">
              <a href="mailto:Supportgenz@gmail.com" className="block hover:text-gold transition-colors duration-300">
                Supportgenz@gmail.com
              </a>
              <p>Support Mon–Sat, 10AM–8PM (PKT)</p>
              <p className="text-gold font-medium">Cash on Delivery (COD) only — no online payment</p>
              <a href="https://wa.me/923263820112" target="_blank" rel="noopener noreferrer" className="block hover:text-gold transition-colors duration-300">WhatsApp (support only): 0326 3820112</a>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h3 className="text-gold text-sm font-semibold mb-4">Shop</h3>
            <ul className="space-y-2">
              {[
                { label: "Women's Unstitched", slug: "womens-unstitched" },
                { label: "Women's Stitched", slug: "womens-stitched" },
                { label: "Men's Clothing", slug: "mens-clothing" },
                { label: "Perfumes", slug: "perfumes" },
                { label: "Jewellery", slug: "jewellery" },
                { label: "Electronics", slug: "electronics" },
                { label: "Beauty & Health", slug: "beauty-health" },
                { label: "Mobile Accessories", slug: "mobile-accessories" },
                { label: "Home & Gifts", slug: "home-gifts" },
                { label: "Bags & Clutches", slug: "bags-clutches" },
                { label: "Kids & Baby", slug: "kids-baby" },
                { label: "Digital Gifts", slug: "digital-gifts" },
                { label: "All Products", slug: "shop" },
              ].map((item) => (
                <li key={item.slug}>
                  <Link to={`/category/${item.slug}`} className="text-sm font-light text-muted-foreground hover:text-gold transition-colors duration-300">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-gold text-sm font-semibold mb-4">Support</h3>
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
            <h3 className="text-gold text-sm font-semibold mb-4">Connect</h3>
            <div className="flex items-center gap-3 mb-4">
              {[
                { href: "https://www.instagram.com/genzstoreeofficial/", label: "Instagram", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg> },
                { href: "https://www.youtube.com/@genzstoreeofficial", label: "YouTube", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg> },
                { href: "https://www.tiktok.com/@genzstoreeofficial", label: "TikTok", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.86a8.28 8.28 0 004.76 1.5v-3.4a4.85 4.85 0 01-1-.27z"/></svg> },
                { href: "https://www.facebook.com/genzstoreeofficial", label: "Facebook", icon: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg> },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full border border-border/50 flex items-center justify-center text-muted-foreground hover:text-gold hover:border-gold transition-colors duration-300"
                >
                  {social.icon}
                </a>
              ))}
            </div>
            <div className="p-3 border border-gold/20 rounded">
              <p className="text-xs text-gold font-medium">Cash on Delivery</p>
              <p className="text-xs text-muted-foreground mt-1">Pay in cash when your order arrives. No cards, no online payment.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border/50 -mx-6 px-6 pt-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-xs font-light text-muted-foreground mb-1 md:mb-0">
            © 2026 Gen Z Storee. All rights reserved. Delivery across Pakistan.
          </p>
          <div className="flex space-x-6">
            <Link to="/privacy-policy" className="text-xs font-light text-muted-foreground hover:text-gold transition-colors duration-300">Privacy Policy</Link>
            <Link to="/terms-of-service" className="text-xs font-light text-muted-foreground hover:text-gold transition-colors duration-300">Terms of Service</Link>
            <Link to="/cookie-policy" className="text-xs font-light text-muted-foreground hover:text-gold transition-colors duration-300">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
