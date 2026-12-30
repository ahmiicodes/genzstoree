import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, Settings, LogOut, Store,
  Tag, ChevronLeft, ChevronRight, ShoppingCart, Menu, X,
  ClipboardList, Wallet, Users, RotateCcw, Mail, MessageSquare
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

interface AdminSidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "returns", label: "Returns", icon: RotateCcw },
  { id: "emails", label: "Emails", icon: Mail },
  { id: "reviews", label: "Reviews", icon: MessageSquare },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Tag },
  { id: "records", label: "Records", icon: ClipboardList },
  { id: "payouts", label: "Payouts", icon: Wallet },
  { id: "customers", label: "Customers", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];

const AdminSidebar = ({ activeSection, onSectionChange }: AdminSidebarProps) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingOrders, setPendingOrders] = useState(0);
  useEffect(() => { const load=()=>supabase.from("orders").select("id",{count:"exact",head:true}).eq("status","pending").then(({count})=>setPendingOrders(count||0)); load(); const t=setInterval(load,60000); return ()=>clearInterval(t); }, []);

  // Close mobile sidebar on section change
  const handleSectionChange = (section: string) => {
    onSectionChange(section);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  // Close on escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-sidebar-border">
        {(!collapsed || isMobile) && (
          <span className="font-display text-sm font-semibold text-sidebar-foreground gold-shimmer">
            Gen Z Storee
          </span>
        )}
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="min-w-11 min-h-11 inline-flex items-center justify-center text-sidebar-foreground hover:text-gold transition-colors">
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button onClick={() => setCollapsed(!collapsed)} className="min-w-11 min-h-11 inline-flex items-center justify-center text-sidebar-foreground hover:text-gold transition-colors">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSectionChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-accent text-gold font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-gold' : ''}`} />
              {(!collapsed || isMobile) && <span className="flex-1 text-left">{item.label}</span>}
              {item.id==="orders" && pendingOrders>0 && <span aria-label={`${pendingOrders} unconfirmed orders`} className="min-w-6 h-6 px-1.5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold inline-flex items-center justify-center">{pendingOrders}</span>}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-2 border-t border-sidebar-border space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          <Store className="w-4 h-4 flex-shrink-0" />
          {(!collapsed || isMobile) && <span>View Store</span>}
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </>
  );

  // Mobile: hamburger + overlay sidebar
  if (isMobile) {
    return (
      <>
        {/* Mobile top bar */}
        <div className="fixed top-0 left-0 right-0 z-50 h-14 bg-sidebar border-b border-sidebar-border flex items-center px-4 gap-3">
          <button onClick={() => setMobileOpen(true)} className="min-w-11 min-h-11 inline-flex items-center justify-center text-sidebar-foreground hover:text-gold transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display text-sm font-semibold text-sidebar-foreground gold-shimmer">
            Gen Z Storee Admin
          </span>
          {pendingOrders>0 && <button onClick={()=>handleSectionChange("orders")} className="ml-auto min-w-11 min-h-11 px-2 rounded-full bg-destructive text-destructive-foreground text-xs font-bold">{pendingOrders} new</button>}
        </div>

        {/* Overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-[70] flex">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
            <aside className="relative w-64 h-full bg-sidebar flex flex-col z-10 animate-in slide-in-from-left duration-200">
              {sidebarContent}
            </aside>
          </div>
        )}
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside className={`${collapsed ? 'w-16' : 'w-60'} h-screen sticky top-0 bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300`}>
      {sidebarContent}
    </aside>
  );
};

export default AdminSidebar;
