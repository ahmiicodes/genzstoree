import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link, Loader2, Upload, FileText, Globe } from "lucide-react";
import {
  addProductsBatch, scrapeMarkazProduct, addProduct,
  categories, type Product,
} from "@/lib/productStore";
import { useToast } from "@/hooks/use-toast";

interface AdminImportProps {
  onRefresh: () => Promise<void>;
}

const AdminImport = ({ onRefresh }: AdminImportProps) => {
  const { toast } = useToast();
  const [cloneUrl, setCloneUrl] = useState("");
  const [cloneLoading, setCloneLoading] = useState(false);
  const [bulkCsv, setBulkCsv] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);

  const handleClone = async () => {
    if (!cloneUrl) return;
    setCloneLoading(true);
    try {
      const product = await scrapeMarkazProduct(cloneUrl);
      if (product) {
        await addProduct({
          name: product.name || "", category: product.category || "Uncategorized",
          price: product.price || "Rs. 0", original_price: product.original_price || null,
          discount_percent: product.discount_percent || null,
          image: product.image || "",
          images: product.images || [], videos: [],
          description: product.description || "",
          is_new: true, markaz_url: product.markaz_url || cloneUrl,
          sizes: product.sizes || [], stock: null,
        });
        toast({ title: "Product imported!" });
        setCloneUrl("");
        await onRefresh();
      } else {
        toast({ title: "Import failed", variant: "destructive" });
      }
    } catch {
      toast({ title: "Import failed", variant: "destructive" });
    } finally {
      setCloneLoading(false);
    }
  };

  const handleBulkImport = async () => {
    if (!bulkCsv.trim()) return;
    setBulkLoading(true);
    try {
      const lines = bulkCsv.trim().split('\n');
      const header = lines[0].toLowerCase().split(',').map(h => h.trim());
      const nameIdx = header.findIndex(h => h.includes('name'));
      const catIdx = header.findIndex(h => h.includes('category'));
      const priceIdx = header.findIndex(h => h.includes('price'));
      const imgIdx = header.findIndex(h => h.includes('image'));
      const descIdx = header.findIndex(h => h.includes('desc'));

      if (nameIdx === -1) {
        toast({ title: "CSV Error", description: "Missing 'name' column.", variant: "destructive" });
        setBulkLoading(false);
        return;
      }

      const parsed: Omit<Product, 'id' | 'created_at' | 'updated_at'>[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = parseCSVLine(lines[i]);
        if (!cols[nameIdx]?.trim()) continue;
        parsed.push({
          name: cols[nameIdx]?.trim() || '',
          category: cols[catIdx]?.trim() || 'Uncategorized',
          price: cols[priceIdx]?.trim() || 'Rs. 0',
          original_price: null, discount_percent: null,
          image: cols[imgIdx]?.trim() || '',
          images: cols[imgIdx]?.trim() ? [cols[imgIdx].trim()] : [],
          videos: [],
          description: cols[descIdx]?.trim() || '',
          is_new: true, markaz_url: '',
          sizes: [], stock: null,
        });
      }

      if (parsed.length === 0) {
        toast({ title: "No products found", variant: "destructive" });
        setBulkLoading(false);
        return;
      }

      const count = await addProductsBatch(parsed);
      toast({ title: `${count} products imported!` });
      setBulkCsv("");
      await onRefresh();
    } catch (e) {
      toast({ title: "Import failed", variant: "destructive" });
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-semibold text-foreground">Import Products</h2>
        <p className="text-sm text-muted-foreground mt-1">Add products from external sources</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Clone from Markaz */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">Clone from Markaz</h3>
              <p className="text-xs text-muted-foreground">Auto-import product details from URL</p>
            </div>
          </div>
          <Input
            placeholder="https://www.markaz.app/shop/product/..."
            value={cloneUrl}
            onChange={(e) => setCloneUrl(e.target.value)}
          />
          <Button onClick={handleClone} className="w-full gap-2" disabled={!cloneUrl.includes('markaz.app') || cloneLoading}>
            {cloneLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</> : <><Link className="w-4 h-4" /> Import Product</>}
          </Button>
        </div>

        {/* CSV Import */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-gold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground">Bulk CSV Import</h3>
              <p className="text-xs text-muted-foreground">Import multiple products at once</p>
            </div>
          </div>
          <Textarea
            placeholder={'name,category,price,image,description\n"Product 1","Perfumes","Rs. 999","https://...","Description"'}
            value={bulkCsv}
            onChange={(e) => setBulkCsv(e.target.value)}
            className="min-h-[150px] font-mono text-xs"
          />
          <Button onClick={handleBulkImport} className="w-full gap-2" disabled={!bulkCsv.trim() || bulkLoading}>
            {bulkLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</> : <><Upload className="w-4 h-4" /> Import Products</>}
          </Button>
        </div>
      </div>

      {/* Template reference */}
      <div className="glass-card p-6">
        <h3 className="text-sm font-medium text-foreground mb-3">CSV Template</h3>
        <pre className="bg-muted/50 p-4 text-xs overflow-auto rounded-lg border border-border/50">
{`name,category,price,image,description
"Product Name","Women's Unstitched","Rs. 2,499","https://image.jpg","Description here"
"Another Product","Perfumes","Rs. 999","","No image product"`}
        </pre>
        <p className="text-xs text-muted-foreground mt-3">
          <strong>Available categories:</strong> {categories.join(', ')}
        </p>
      </div>
    </div>
  );
};

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current); current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

export default AdminImport;
