import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag as BagIcon } from "lucide-react";
import { useCart } from "@/lib/cartStore";
import { categories } from "@/lib/productStore";
import ShoppingBag from "./ShoppingBag";
import UserMenu from "./UserMenu";

const Navigation = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const { itemCount, setIsOpen } = useCart();
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const popularSearches = ["Trending Suits", "Perfumes", "Jewellery", "Skincare", "Men's Track Suits", "Gift Websites"];

  const handleMouseEnter = () => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    setIsProductsOpen(true);
  };

  const handleMouseLeave = () => {
    dropdownTimeout.current = setTimeout(() => setIsProductsOpen(false), 200);
  };

  return (
    <>
      <nav className="relative bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="flex items-center justify-between h-16 px-4 md:px-6">
          {/* Left: Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              className="lg:hidden p-2 text-foreground hover:text-primary transition-colors duration-300"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              <div className="w-5 h-5 relative">
                <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 top-2.5' : 'top-1.5'}`} />
                <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 top-2.5 ${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}`} />
                <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 top-2.5' : 'top-3.5'}`} />
              </div>
            </button>

            <Link to="/" className="flex items-center gap-0.5 shrink-0">
              <img src="/logo.png" alt="Gen Z Storee" className="h-10 w-auto mix-blend-screen" />
              <span className="font-display text-xl font-bold tracking-tight text-foreground">
                Storee
              </span>
            </Link>
          </div>

          {/* Center: Nav links */}
          <div className="hidden lg:flex items-center gap-8">
            <Link to="/" className="nav-link text-sm font-medium text-foreground/70 hover:text-foreground transition-colors duration-300 py-5">
              Home
            </Link>

            {/* Products with dropdown */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                className="nav-link text-sm font-medium text-foreground/70 hover:text-foreground transition-colors duration-300 py-5"
                onClick={() => setIsProductsOpen(prev => !prev)}
              >
                Products
              </button>

              <div
                className={`absolute top-full left-1/2 -translate-x-1/2 pt-1 w-[240px] transition-all duration-300 origin-top ${
                  isProductsOpen
                    ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                }`}
              >
                <div className="bg-card/95 backdrop-blur-xl border border-border/60 rounded-2xl shadow-[0_20px_60px_-15px_hsl(var(--primary)/0.15)] overflow-hidden p-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/category/${cat.toLowerCase().replace(/\s+&\s+/g, "-").replace(/'/g, "")}`}
                      className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-foreground/70 hover:text-foreground hover:bg-primary/8 transition-all duration-200 group"
                      onClick={() => setIsProductsOpen(false)}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/40 group-hover:bg-primary group-hover:scale-125 transition-all duration-300" />
                      {cat}
                    </Link>
                  ))}
                  <div className="border-t border-border/50 mt-1 pt-1">
                    <Link
                      to="/category/shop"
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-primary hover:bg-primary/10 transition-all duration-300"
                      onClick={() => setIsProductsOpen(false)}
                    >
                      View All →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <Link to="/about/our-story" className="nav-link text-sm font-medium text-foreground/70 hover:text-foreground transition-colors duration-300 py-5">
              About Us
            </Link>

            <Link to="/blog" className="nav-link text-sm font-medium text-foreground/70 hover:text-foreground transition-colors duration-300 py-5">
              Blog
            </Link>

          </div>

          {/* Right icons */}
          <div className="flex items-center space-x-1 shrink-0">
            <button className="p-2 text-foreground/60 hover:text-primary transition-colors duration-300" aria-label="Search" onClick={() => setIsSearchOpen(!isSearchOpen)}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </button>
            <button onClick={() => setIsOpen(true)} className="p-2 text-foreground/60 hover:text-primary transition-colors duration-300 relative" aria-label="Shopping bag">
              <BagIcon className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
            <div className="ml-1">
              <UserMenu />
            </div>
            <a href="https://wa.me/923124027080?text=Hi!%20I'd%20like%20to%20place%20an%20order." target="_blank" rel="noopener noreferrer" className="p-2 text-foreground/60 hover:text-primary transition-colors duration-300" aria-label="Order on WhatsApp">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Search overlay */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-fade-in">
            <div className="px-6 py-8">
              <div className="max-w-2xl mx-auto">
                <div className="relative mb-8">
                  <div className="flex items-center border-b border-primary/30 pb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-primary mr-3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                    <input type="text" placeholder="Search products..." className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-lg font-light" autoFocus />
                  </div>
                </div>
                <div>
                  <h3 className="text-muted-foreground text-xs font-light mb-4 tracking-widest uppercase">Popular Searches</h3>
                  <div className="flex flex-wrap gap-3">
                    {popularSearches.map((search, index) => (
                      <button key={index} className="text-foreground/60 hover:text-primary hover:border-primary/50 text-sm font-light py-2 px-4 border border-border rounded-full transition-all duration-300">
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-fade-in">
            <div className="px-6 py-6">
              <Link to="/" className="block text-sm font-medium text-foreground py-2.5" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-2 mt-4 font-medium">Categories</p>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/category/${cat.toLowerCase().replace(/\s+&\s+/g, "-").replace(/'/g, "")}`}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-foreground/70 hover:text-foreground hover:bg-primary/8 transition-all duration-200"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                    {cat}
                  </Link>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-border/50 space-y-2">
                <Link to="/about/our-story" className="block text-sm text-foreground/70 hover:text-primary transition-colors py-1.5" onClick={() => setIsMobileMenuOpen(false)}>About Us</Link>
                <Link to="/blog" className="block text-sm text-foreground/70 hover:text-primary transition-colors py-1.5" onClick={() => setIsMobileMenuOpen(false)}>Blog</Link>
                <Link to="/faq" className="block text-sm text-foreground/70 hover:text-primary transition-colors py-1.5" onClick={() => setIsMobileMenuOpen(false)}>FAQ</Link>
                <Link to="/about/customer-care" className="block text-sm text-foreground/70 hover:text-primary transition-colors py-1.5" onClick={() => setIsMobileMenuOpen(false)}>Customer Care</Link>
                <Link to="/about/delivery-info" className="block text-sm text-foreground/70 hover:text-primary transition-colors py-1.5" onClick={() => setIsMobileMenuOpen(false)}>Delivery Info</Link>
                <Link to="/account" className="block text-sm text-foreground/70 hover:text-primary transition-colors py-1.5" onClick={() => setIsMobileMenuOpen(false)}>My Account</Link>
                <Link to="/login" className="block text-sm text-primary font-medium py-1.5" onClick={() => setIsMobileMenuOpen(false)}>Sign in / Sign up</Link>
              </div>
            </div>
          </div>
        )}
      </nav>
      <ShoppingBag />
    </>
  );
};

export default Navigation;
