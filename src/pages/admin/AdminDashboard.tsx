import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, LogOut, Search, Link, Loader2, X } from "lucide-react";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  scrapeMarkazProduct,
  checkIsAdmin,
  categories,
  type Product,
} from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const emptyForm = { name: "", category: "", price: "", image: "", images: [] as string[], description: "", is_new: false, markaz_url: "" };

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [cloneUrl, setCloneUrl] = useState("");
  const [cloneLoading, setCloneLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const isAdmin = await checkIsAdmin();
      if (!isAdmin) {
        navigate("/admin");
        return;
      }
      await refresh();
      setLoading(false);
    };
    init();
  }, [navigate]);

  const refresh = async () => {
    const data = await getProducts();
    setProducts(data);
  };

  const handleSave = async () => {
    if (!form.name || !form.category || !form.price) return;
    if (editingId) {
      await updateProduct(editingId, form);
      toast({ title: "Product updated" });
    } else {
      await addProduct(form);
      toast({ title: "Product added" });
    }
    await refresh();
    setDialogOpen(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      price: p.price,
      image: p.image || "",
      images: p.images || [],
      description: p.description || "",
      is_new: p.is_new || false,
      markaz_url: p.markaz_url || "",
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteProduct(id);
    toast({ title: "Product deleted" });
    await refresh();
    setDeleteConfirm(null);
  };

  const handleClone = async () => {
    if (!cloneUrl) return;
    setCloneLoading(true);
    try {
      const product = await scrapeMarkazProduct(cloneUrl);
      if (product) {
        setForm({
          name: product.name || "",
          category: product.category || "",
          price: product.price || "",
          image: product.image || "",
          images: product.images || [],
          description: product.description || "",
          is_new: true,
          markaz_url: product.markaz_url || cloneUrl,
        });
        setCloneDialogOpen(false);
        setCloneUrl("");
        setEditingId(null);
        setDialogOpen(true);
        toast({ title: "Product imported!", description: "Review and save the product details." });
      } else {
        toast({ title: "Import failed", description: "Could not extract product details.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Import failed", description: "Error scraping the product page.", variant: "destructive" });
    } finally {
      setCloneLoading(false);
    }
  };

  const addImageUrl = () => {
    setForm({ ...form, images: [...form.images, ""] });
  };

  const updateImageUrl = (index: number, value: string) => {
    const newImages = [...form.images];
    newImages[index] = value;
    setForm({ ...form, images: newImages, image: newImages[0] || form.image });
  };

  const removeImageUrl = (index: number) => {
    const newImages = form.images.filter((_, i) => i !== index);
    setForm({ ...form, images: newImages, image: newImages[0] || "" });
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border sticky top-0 bg-background z-50">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-lg font-light text-foreground">Ahmiicart Admin</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-xs font-light">
              View Store
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={async () => { await supabase.auth.signOut(); navigate("/admin"); }}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border border-border p-4">
            <p className="text-2xl font-light text-foreground">{products.length}</p>
            <p className="text-xs text-muted-foreground">Total Products</p>
          </div>
          <div className="border border-border p-4">
            <p className="text-2xl font-light text-foreground">{new Set(products.map(p => p.category)).size}</p>
            <p className="text-xs text-muted-foreground">Categories</p>
          </div>
          <div className="border border-border p-4">
            <p className="text-2xl font-light text-foreground">{products.filter(p => p.is_new).length}</p>
            <p className="text-xs text-muted-foreground">New Arrivals</p>
          </div>
          <div className="border border-border p-4">
            <p className="text-2xl font-light text-foreground">{products.filter(p => p.image).length}</p>
            <p className="text-xs text-muted-foreground">With Images</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-none"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => { setCloneUrl(""); setCloneDialogOpen(true); }}
              className="rounded-none font-light gap-2"
            >
              <Link className="w-4 h-4" /> Clone from Markaz
            </Button>
            <Button
              onClick={() => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); }}
              className="rounded-none font-light gap-2"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          </div>
        </div>

        {/* Product list */}
        <div className="border border-border divide-y divide-border">
          {filtered.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-sm">
              {products.length === 0 ? "No products yet. Add your first product or clone from Markaz!" : "No products found."}
            </div>
          )}
          {filtered.map((p) => (
            <div key={p.id} className="flex items-center gap-4 p-3 hover:bg-muted/30 transition-colors">
              <div className="w-14 h-14 bg-muted/20 flex-shrink-0 overflow-hidden">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No img</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                  {p.is_new && <span className="text-[10px] bg-foreground text-background px-1.5 py-0.5">NEW</span>}
                </div>
                <p className="text-xs text-muted-foreground">{p.category} · {p.price}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(p)} className="h-8 w-8">
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(p.id)} className="h-8 w-8 text-destructive hover:text-destructive">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clone from Markaz Dialog */}
      <Dialog open={cloneDialogOpen} onOpenChange={setCloneDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle className="font-light">Clone from Markaz</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Paste a Markaz.app product link to auto-import all details (name, price, images, description).
            </p>
            <Input
              placeholder="https://www.markaz.app/shop/product/..."
              value={cloneUrl}
              onChange={(e) => setCloneUrl(e.target.value)}
              className="rounded-none"
            />
            <Button
              onClick={handleClone}
              className="w-full rounded-none font-light gap-2"
              disabled={!cloneUrl.includes('markaz.app/shop/product/') || cloneLoading}
            >
              {cloneLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</> : <><Link className="w-4 h-4" /> Import Product</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg rounded-none max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-light">{editingId ? "Edit Product" : "Add Product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-none" />
            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
              <SelectTrigger className="rounded-none"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input placeholder="Price (e.g. Rs. 2,499)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-none" />
            
            {/* Main image */}
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Main Image URL</label>
              <Input placeholder="https://..." value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="rounded-none" />
              {form.image && (
                <img src={form.image} alt="Preview" className="w-20 h-20 object-cover border border-border" />
              )}
            </div>

            {/* Additional images */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm text-muted-foreground">Additional Images</label>
                <Button type="button" variant="outline" size="sm" onClick={addImageUrl} className="rounded-none text-xs h-7">
                  + Add Image
                </Button>
              </div>
              {form.images.map((img, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    placeholder={`Image URL ${i + 1}`}
                    value={img}
                    onChange={(e) => updateImageUrl(i, e.target.value)}
                    className="rounded-none flex-1"
                  />
                  {img && <img src={img} alt="" className="w-8 h-8 object-cover border border-border" />}
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeImageUrl(i)} className="h-8 w-8 text-destructive">
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-none min-h-[80px]" />
            
            <Input placeholder="Markaz URL (optional)" value={form.markaz_url} onChange={(e) => setForm({ ...form, markaz_url: e.target.value })} className="rounded-none" />

            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} className="rounded" />
              Mark as New Arrival
            </label>
            <Button onClick={handleSave} className="w-full rounded-none font-light" disabled={!form.name || !form.category || !form.price}>
              {editingId ? "Update" : "Add"} Product
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm rounded-none">
          <DialogHeader>
            <DialogTitle className="font-light">Delete Product?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)} className="rounded-none font-light">Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)} className="rounded-none font-light">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
