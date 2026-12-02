import { useState, useRef, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag as BagIcon, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cartStore";
import { categories } from "@/lib/productStore";
import { categorySlug } from "@/lib/categoryMap";
import ShoppingBag from "./ShoppingBag";
import UserMenu from "./UserMenu";
import CountrySelector from "../region/CountrySelector";

const Navigation = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { itemCount, setIsOpen } = useCart();
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigate = useNavigate();

  const popularSearches = ["Trending Suits", "Perfumes", "Jewellery", "Skincare", "Men's Track Suits", "Gift Websites"];

  const runSearch = (q: string) => {
    const query = q.trim();
    setIsSearchOpen(false);
    navigate(query ? `/category/shop?q=${encodeURIComponent(query)}` : "/category/shop");
  };

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(searchQuery);
  };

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
              className="lg:hidden min-w-11 min-h-11 p-2.5 text-foreground hover:text-primary transition-colors duration-300 flex items-center justify-center"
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
                      to={`/category/${categorySlug(cat)}`}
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
                      View all
                      <ArrowRight size={14} />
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
          <div className="flex items-center gap-1.5 shrink-0">
            <CountrySelector />
            <button className="p-2 text-foreground/60 hover:text-primary transition-colors duration-300" aria-label="Search" onClick={() => setIsSearchOpen(!isSearchOpen)}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </button>
            <button onClick={() => setIsOpen(true)} className="p-2 text-foreground/60 hover:text-primary transition-colors duration-300 relative" aria-label="Shopping bag">
              <BagIcon className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </button>
            <div className="ml-1">
              <UserMenu />
            </div>
          </div>
        </div>

        {/* Search overlay */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-fade-in">
            <div className="px-6 py-8">
              <form className="max-w-2xl mx-auto" role="search" onSubmit={onSearchSubmit}>
                <div className="relative mb-8">
                  <div className="flex items-center border-b border-primary/30 pb-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-primary mr-3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                    </svg>
                    <label htmlFor="nav-search" className="sr-only">Search products</label>
                    <input
                      id="nav-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products..."
                      className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-lg font-light"
                      autoFocus
                    />
                  </div>
                </div>
                <div>
                  <h3 className="text-muted-foreground text-xs font-light mb-4">Popular searches</h3>
                  <div className="flex flex-wrap gap-3">
                    {popularSearches.map((search, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => runSearch(search)}
                        className="text-foreground/60 hover:text-primary hover:border-primary/50 text-sm font-light py-2 px-4 border border-border rounded-full transition-all duration-300"
                      >
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-fade-in">
            <div className="px-6 py-6">
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2 font-medium">Country &amp; currency — digital gift prices follow your country</p>
                <CountrySelector />
              </div>
              <Link to="/" className="block text-sm font-medium text-foreground py-2.5" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <p className="text-xs text-muted-foreground mb-2 mt-4 font-medium">Categories</p>
              <div className="space-y-1">
                {categories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/category/${categorySlug(cat)}`}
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
