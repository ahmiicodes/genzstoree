import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { getProducts, checkIsAdmin, type Product } from "@/lib/productStore";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminOverview from "@/components/admin/AdminOverview";
import AdminProducts from "@/components/admin/AdminProducts";
import AdminCategories from "@/components/admin/AdminCategories";
import AdminImport from "@/components/admin/AdminImport";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminOrders from "@/components/admin/AdminOrders";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("dashboard");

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
    const data = await getProducts();
    setProducts(data);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-6">
          {activeSection === "dashboard" && <AdminOverview products={products} />}
          {activeSection === "orders" && <AdminOrders />}
          {activeSection === "products" && <AdminProducts products={products} onRefresh={refresh} />}
          {activeSection === "categories" && <AdminCategories products={products} />}
          {activeSection === "import" && <AdminImport onRefresh={refresh} />}
          {activeSection === "settings" && <AdminSettings />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
