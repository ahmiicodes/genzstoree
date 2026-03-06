import { Store, MessageCircle, Truck, Shield } from "lucide-react";

const AdminSettings = () => {
  const settingsGroups = [
    {
      title: "Store Information",
      icon: Store,
      items: [
        { label: "Store Name", value: "Gen Z Store" },
        { label: "Contact Email", value: "Supportgenz@gmail.com" },
        { label: "Currency", value: "PKR (Rs.)" },
        { label: "Country", value: "Pakistan 🇵🇰" },
      ],
    },
    {
      title: "WhatsApp & Orders",
      icon: MessageCircle,
      items: [
        { label: "WhatsApp Number", value: "+92 300 000 0000" },
        { label: "Payment Method", value: "Cash on Delivery (COD)" },
        { label: "Order Confirmation", value: "Via WhatsApp" },
      ],
    },
    {
      title: "Shipping",
      icon: Truck,
      items: [
        { label: "Delivery Area", value: "All over Pakistan" },
        { label: "Delivery Time", value: "3-5 business days" },
        { label: "Shipping Cost", value: "Included in price" },
      ],
    },
    {
      title: "Security",
      icon: Shield,
      items: [
        { label: "Admin Access", value: "Email + Password" },
        { label: "Two Factor Auth", value: "Not configured" },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Store configuration</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {settingsGroups.map(({ title, icon: Icon, items }) => (
          <div key={title} className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-medium text-foreground">{title}</h3>
            </div>
            <div className="space-y-3">
              {items.map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm text-foreground font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminSettings;
