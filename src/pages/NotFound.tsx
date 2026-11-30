import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import SEOHead from "../components/SEOHead";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <SEOHead title="Page Not Found | Gen Z Storee" description="The page you are looking for does not exist. Return to Gen Z Storee, Pakistan online shopping with Cash on Delivery." noindex />
      <div className="text-center space-y-4">
        <h1 className="mb-4 text-6xl font-light text-foreground">404</h1>
        <p className="text-xl text-muted-foreground">Oops! This page doesn't exist</p>
        <p className="text-sm text-muted-foreground">The page you're looking for may have been moved or removed.</p>
        <Link to="/" className="inline-block mt-4 bg-gold text-primary-foreground px-6 py-3 text-sm font-medium tracking-wider uppercase hover:bg-gold-dark transition-all duration-500">
          Back to Gen Z Store
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
