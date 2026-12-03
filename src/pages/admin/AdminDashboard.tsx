import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getAllProductsAdmin, checkIsAdmin, type Product } from "@/lib/productStore";
import { useIsMobile } from "@/hooks/use-mobile";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminProducts from "@/components/admin/AdminProducts";
import AdminCategories from "@/components/admin/AdminCategories";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminOrders from "@/components/admin/AdminOrders";
import AdminRecords from "@/components/admin/AdminRecords";
import AdminCustomers from "@/components/admin/AdminCustomers";
import AdminReturns from "@/components/admin/AdminReturns";
import AdminEmails from "@/components/admin/AdminEmails";
import AdminReviews from "@/components/admin/AdminReviews";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("dashboard");
  // Dashboard queues jump to Orders with a status pre-selected.
  const [ordersFilter, setOrdersFilter] = useState<string | undefined>(undefined);

  useEffect(() => {
    const init = async () => {
      const isAdmin = await checkIsAdmin();
      if (!isAdmin) { navigate("/admin"); return; }
      await refresh();
      setLoading(false);
    };
    init();
  }, [navigate]);

  const refresh = async () => {
    const data = await getAllProductsAdmin();
    setProducts(data);
  };

  const goToOrders = (status: string) => {
    setOrdersFilter(status);
    setActiveSection("orders");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <AdminSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <main className={`flex-1 overflow-y-auto ${isMobile ? 'pt-14' : ''}`}>
        <div className="max-w-6xl mx-auto p-4 md:p-6">
          {activeSection === "dashboard" && (
            <AdminOverview
              products={products}
              onGoToOrders={goToOrders}
              onGoToReturns={() => setActiveSection("returns")}
              onGoToProducts={() => setActiveSection("products")}
            />
          )}
          {activeSection === "orders" && (
            <AdminOrders
              key={ordersFilter ?? "all"}
              initialStatusFilter={ordersFilter}
              onGoToReturns={() => setActiveSection("returns")}
            />
          )}
          {activeSection === "returns" && <AdminReturns products={products} />}
          {activeSection === "emails" && <AdminEmails />}
          {activeSection === "reviews" && <AdminReviews />}
          {activeSection === "records" && <AdminRecords products={products} />}
          {activeSection === "payouts" && <AdminRecords products={products} mode="payouts" />}
          {activeSection === "customers" && <AdminCustomers products={products} />}
          {activeSection === "products" && <AdminProducts products={products} onRefresh={refresh} />}
          {activeSection === "categories" && <AdminCategories products={products} />}
          {activeSection === "settings" && <AdminSettings />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
