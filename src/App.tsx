import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ThemeProvider } from "./components/ThemeProvider";
import { CartProvider } from "./lib/cartStore";
import { RegionProvider } from "./lib/region";
import { AuthProvider } from "./hooks/useAuth";
import ScrollToTop from "./components/ScrollToTop";
import ChatBot from "./components/ChatBot";
import CookieConsentBanner from "./components/CookieConsentBanner";

// Route code-splitting: every page was eagerly imported, so the first load
// shipped one 1,587 kB JS bundle. Pages now load on demand; the homepage
// chunk stays small and admin/auth/checkout code is only fetched when used.
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/auth/Login"));
// Signup route REMOVED (Dec 2026 audit, H4 — public signup disabled by
// Gen 2026-12-03): checkout is guest-only and only the 3 existing
// accounts remain. The Signup.tsx file is left unreferenced (snapshot
// pushes cannot delete files); the Supabase Auth dashboard switch
// "Allow new users to sign up" must also be turned off by the owner as
// belt-and-braces — the Auth API would otherwise still accept signUp.
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const Account = lazy(() => import("./pages/Account"));
const Category = lazy(() => import("./pages/Category"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderForm = lazy(() => import("./pages/OrderForm"));
const NotFound = lazy(() => import("./pages/NotFound"));
const OurStory = lazy(() => import("./pages/about/OurStory"));
const CustomerCare = lazy(() => import("./pages/about/CustomerCare"));
const DeliveryInfo = lazy(() => import("./pages/about/DeliveryInfo"));
const ReturnPolicy = lazy(() => import("./pages/about/ReturnPolicy"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const DigitalGiftCustomize = lazy(() => import("./pages/DigitalGiftCustomize"));

const queryClient = new QueryClient();

// The chat button is for shoppers only: on /admin and /admin/dashboard it
// floated over the admin panel's own buttons, so it stays hidden there.
const StorefrontChatBot = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith("/admin")) return null;
  const onProduct = pathname.startsWith("/product/");
  return (
    <>
      <ChatBot />
      <a
        href="https://wa.me/923263820112?text=Assalamualaikum!%20Mujhe%20product%20ke%20baare%20mein%20poochna%20hai."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className={`fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 ${onProduct ? "bottom-24 lg:bottom-6" : "bottom-6"}`}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"/></svg>
      </a>
    </>
  );
};

const PageFallback = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <p className="text-muted-foreground animate-pulse">Loading…</p>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
      <CartProvider>
      <RegionProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/category/:category" element={<Category />} />
            {/*
              /product/:productId accepts a slug OR a legacy UUID
              (ProductDetail resolves via getProductBySlugOrId).
              TODO after the products.slug migration lands: add a
              301 redirect from /product/<UUID> to /product/<slug>
              so old links pass their ranking to the canonical slug URL.
            */}
            <Route path="/product/:productId" element={<ProductDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order" element={<OrderForm />} />
            <Route path="/order/customize" element={<DigitalGiftCustomize />} />
            <Route path="/about/our-story" element={<OurStory />} />
            <Route path="/about/customer-care" element={<CustomerCare />} />
            {/* /contact is the address customers expect; it lives on the Customer Care page. */}
            <Route path="/contact" element={<Navigate to="/about/customer-care" replace />} />
            <Route path="/about/delivery-info" element={<DeliveryInfo />} />
            <Route path="/about/return-policy" element={<ReturnPolicy />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/login" element={<Login />} />
            {/* No /signup route: public signup is disabled (Dec 2026). */}
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          <StorefrontChatBot />
          <CookieConsentBanner />
        </BrowserRouter>
      </TooltipProvider>
      </RegionProvider>
      </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
