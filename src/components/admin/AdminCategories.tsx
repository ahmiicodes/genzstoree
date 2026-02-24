import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Tag } from "lucide-react";
import type { Product } from "@/lib/productStore";
import { categories } from "@/lib/productStore";

interface AdminCategoriesProps {
  products: Product[];
}

const AdminCategories = ({ products }: AdminCategoriesProps) => {
  const catData = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach(p => m.set(p.category, (m.get(p.category) || 0) + 1));
    return categories.map(cat => ({
      name: cat,
      count: m.get(cat) || 0,
    }));
  }, [products]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Categories</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your product categories</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {catData.map(({ name, count }) => (
          <div key={name} className="glass-card p-5 flex items-center justify-between group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{name}</p>
                <p className="text-xs text-muted-foreground">{count} products</p>
              </div>
            </div>
            <Badge variant={count > 0 ? "default" : "outline"} className="text-xs">
              {count}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCategories;
