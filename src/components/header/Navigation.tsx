import { ArrowRight, ShoppingBag as BagIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "@/components/ThemeProvider";
import { Sun, Moon } from "lucide-react";
import { useCart } from "@/lib/cartStore";
import ShoppingBag from "./ShoppingBag";
import catElectronics from "@/assets/cat-electronics.jpg";
import catFashion from "@/assets/cat-fashion.jpg";
import catBeauty from "@/assets/cat-beauty.jpg";
import catHome from "@/assets/cat-home.jpg";

const Navigation = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { itemCount, setIsOpen } = useCart();

  const popularSearches = ["Eid Suits", "Perfumes", "Jewellery", "Skincare", "Men's Track Suits", "Eid Gifts"];

  const navItems = [
    {
      name: "Eid Collection",
      href: "/category/shop",
      submenuItems: ["Women's Unstitched", "Perfumes", "Jewellery", "Beauty", "Men's Clothing", "Home & Gifts"],
      images: [
        { src: catFashion, alt: "Eid Suits", label: "Women's Unstitched" },
        { src: catBeauty, alt: "Beauty", label: "Beauty" },
      ],
    },
    {
      name: "Trending",
      href: "/category/trending",
      submenuItems: ["Best Sellers", "New Arrivals", "Under Rs. 1,000", "Eid Special", "Gift Sets"],
      images: [
        { src: catElectronics, alt: "Trending", label: "Perfumes" },
        { src: catHome, alt: "Home & Gifts", label: "Home & Gifts" },
      ],
    },
    {
      name: "About",
      href: "/about/our-story",
      submenuItems: ["Our Story", "Customer Care", "Delivery Info", "Return Policy"],
      images: [],
    },
  ];

  return (
    <>
    <nav className="relative bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Mobile hamburger */}
        <button
          className="lg:hidden p-2 text-foreground hover:text-gold transition-colors duration-300"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <div className="w-5 h-5 relative">
            <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 top-2.5' : 'top-1.5'}`} />
            <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 top-2.5 ${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}`} />
            <span className={`absolute block w-5 h-px bg-current transform transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 top-2.5' : 'top-3.5'}`} />
          </div>
        </button>

        {/* Left nav - desktop */}
        <div className="hidden lg:flex space-x-8">
          {navItems.map((item) => (
            <div key={item.name} className="relative" onMouseEnter={() => setActiveDropdown(item.name)} onMouseLeave={() => setActiveDropdown(null)}>
              <Link to={item.href} className="luxury-link text-foreground/70 hover:text-foreground transition-colors duration-300 text-sm font-light py-6 block tracking-wider uppercase">
                {item.name}
              </Link>
            </div>
          ))}
        </div>

        {/* Center logo */}
        <div className="absolute left-1/2 transform -translate-x-1/2">
          <Link to="/" className="block">
            <span className="font-display text-xl font-semibold tracking-tight gold-shimmer">
              Gen Z Store
            </span>
          </Link>
        </div>

        {/* Right icons */}
        <div className="flex items-center space-x-1">
          <button onClick={toggleTheme} className="p-2 text-foreground/60 hover:text-gold transition-colors duration-300" aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          <button className="p-2 text-foreground/60 hover:text-gold transition-colors duration-300" aria-label="Search" onClick={() => setIsSearchOpen(!isSearchOpen)}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </button>
          {/* Cart icon */}
          <button onClick={() => setIsOpen(true)} className="p-2 text-foreground/60 hover:text-gold transition-colors duration-300 relative" aria-label="Shopping bag">
            <BagIcon className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
          <a href="https://wa.me/923000000000?text=Hi!%20I'd%20like%20to%20place%20an%20order." target="_blank" rel="noopener noreferrer" className="p-2 text-foreground/60 hover:text-gold transition-colors duration-300" aria-label="Order on WhatsApp">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </a>
        </div>
      </div>

      {/* Dropdown */}
      {activeDropdown && (
        <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-fade-in" onMouseEnter={() => setActiveDropdown(activeDropdown)} onMouseLeave={() => setActiveDropdown(null)}>
          <div className="px-6 py-8">
            <div className="flex justify-between w-full">
              <div className="flex-1">
                <ul className="space-y-2">
                  {navItems.find(item => item.name === activeDropdown)?.submenuItems.map((subItem, index) => (
                    <li key={index}>
                      <Link to={activeDropdown === "About" ? `/about/${subItem.toLowerCase().replace(/\s+/g, '-')}` : `/category/${subItem.toLowerCase().replace(/\s+&\s+/g, '-')}`} className="luxury-link text-foreground/60 hover:text-foreground transition-colors duration-300 text-sm font-light block py-2 tracking-wide">
                        {subItem}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              {navItems.find(item => item.name === activeDropdown)?.images.length ? (
                <div className="flex space-x-6">
                  {navItems.find(item => item.name === activeDropdown)?.images.map((image, index) => (
                    <Link key={index} to={`/category/${image.label.toLowerCase().replace(/\s+&\s+/g, '-')}`} className="w-[400px] h-[280px] cursor-pointer group relative img-zoom block">
                      <img src={image.src} alt={image.alt} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="absolute bottom-3 left-3 text-foreground text-xs font-light flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
                        <span className="tracking-wider uppercase">{image.label}</span>
                        <ArrowRight size={12} />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Search overlay */}
      {isSearchOpen && (
        <div className="absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-fade-in">
          <div className="px-6 py-8">
            <div className="max-w-2xl mx-auto">
              <div className="relative mb-8">
                <div className="flex items-center border-b border-gold/30 pb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-gold mr-3">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                  </svg>
                  <input type="text" placeholder="Search products..." className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none text-lg font-light" autoFocus />
                </div>
              </div>
              <div>
                <h3 className="text-muted-foreground text-xs font-light mb-4 tracking-widest uppercase">Popular Searches</h3>
                <div className="flex flex-wrap gap-3">
                  {popularSearches.map((search, index) => (
                    <button key={index} className="text-foreground/60 hover:text-gold hover:border-gold/50 text-sm font-light py-2 px-4 border border-border rounded-full transition-all duration-300">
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
        <div className="lg:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-xl border-b border-border/50 z-50 animate-slide-in">
          <div className="px-6 py-8">
            <div className="space-y-6">
              {navItems.map((item) => (
                <div key={item.name}>
                  <Link to={item.href} className="text-foreground hover:text-gold transition-colors duration-300 text-lg font-light block py-2 tracking-wider" onClick={() => setIsMobileMenuOpen(false)}>
                    {item.name}
                  </Link>
                  <div className="mt-3 pl-4 space-y-2 border-l border-gold/20">
                    {item.submenuItems.map((subItem, subIndex) => (
                      <Link key={subIndex} to={item.name === "About" ? `/about/${subItem.toLowerCase().replace(/\s+/g, '-')}` : `/category/${subItem.toLowerCase().replace(/\s+&\s+/g, '-')}`} className="text-muted-foreground hover:text-gold text-sm font-light block py-1 transition-colors duration-300" onClick={() => setIsMobileMenuOpen(false)}>
                        {subItem}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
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
