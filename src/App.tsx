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
  return <ChatBot />;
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
