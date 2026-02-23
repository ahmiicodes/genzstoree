import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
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
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Plus, Pencil, Trash2, LogOut, Search, Link, Loader2, X,
  Upload, Download, Package, Tag, AlertTriangle, CheckCircle2,
  Image as ImageIcon, LayoutGrid, List, Eye, Video, FileUp
} from "lucide-react";
import {
  getProducts,
  addProduct,
  addProductsBatch,
  updateProduct,
  deleteProduct,
  deleteProductsBatch,
  deleteAllProducts,
  scrapeMarkazProduct,
  checkIsAdmin,
  uploadProductMedia,
  categories,
  type Product,
} from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const emptyForm = {
  name: "", category: "", price: "", image: "", images: [] as string[],
  videos: [] as string[], description: "", is_new: false, markaz_url: "",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [cloneUrl, setCloneUrl] = useState("");
  const [cloneLoading, setCloneLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkCsv, setBulkCsv] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [deleteAllConfirmText, setDeleteAllConfirmText] = useState("");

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
    setSelectedIds(new Set());
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase()) ||
        p.price.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const stats = useMemo(() => {
    const cats = new Map<string, number>();
    products.forEach(p => cats.set(p.category, (cats.get(p.category) || 0) + 1));
    return {
      total: products.length,
      categories: cats.size,
      newArrivals: products.filter(p => p.is_new).length,
      withImages: products.filter(p => p.image && p.images?.length > 0).length,
      noImages: products.filter(p => !p.image && (!p.images || p.images.length === 0)).length,
      categoryBreakdown: cats,
    };
  }, [products]);

  // CRUD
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
      name: p.name, category: p.category, price: p.price,
      image: p.image || "", images: p.images || [],
      videos: (p as any).videos || [],
      description: p.description || "", is_new: p.is_new || false,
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

  // Bulk actions
  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(p => p.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    await deleteProductsBatch([...selectedIds]);
    toast({ title: `${selectedIds.size} products deleted` });
    await refresh();
  };

  const handleDeleteAll = async () => {
    if (deleteAllConfirmText !== "DELETE ALL") return;
    await deleteAllProducts();
    toast({ title: "All products deleted", description: "Your catalog is now empty." });
    setDeleteAllOpen(false);
    setDeleteAllConfirmText("");
    await refresh();
  };

  // Clone
  const handleClone = async () => {
    if (!cloneUrl) return;
    setCloneLoading(true);
    try {
      const product = await scrapeMarkazProduct(cloneUrl);
      if (product) {
        setForm({
          name: product.name || "", category: product.category || "",
          price: product.price || "", image: product.image || "",
          images: product.images || [], videos: [],
          description: product.description || "",
          is_new: true, markaz_url: product.markaz_url || cloneUrl,
        });
        setCloneDialogOpen(false);
        setCloneUrl("");
        setEditingId(null);
        setDialogOpen(true);
        toast({ title: "Product imported!", description: `${(product.images || []).length} images found.` });
      } else {
        toast({ title: "Import failed", description: "Could not extract product details.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Import failed", variant: "destructive" });
    } finally {
      setCloneLoading(false);
    }
  };

  // Bulk import CSV
  const handleBulkImport = async () => {
    if (!bulkCsv.trim()) return;
    setBulkLoading(true);
    try {
      const lines = bulkCsv.trim().split('\n');
      const header = lines[0].toLowerCase().split(',').map(h => h.trim());
      const nameIdx = header.findIndex(h => h.includes('name') || h.includes('title'));
      const catIdx = header.findIndex(h => h.includes('category') || h.includes('cat'));
      const priceIdx = header.findIndex(h => h.includes('price') || h.includes('cost'));
      const imgIdx = header.findIndex(h => h.includes('image') || h.includes('img') || h.includes('photo'));
      const descIdx = header.findIndex(h => h.includes('desc'));

      if (nameIdx === -1) {
        toast({ title: "CSV Error", description: "Could not find 'name' column in header.", variant: "destructive" });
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
          image: cols[imgIdx]?.trim() || '',
          images: cols[imgIdx]?.trim() ? [cols[imgIdx].trim()] : [],
          videos: [],
          description: cols[descIdx]?.trim() || '',
          is_new: true,
          markaz_url: '',
        });
      }

      if (parsed.length === 0) {
        toast({ title: "No products found", variant: "destructive" });
        setBulkLoading(false);
        return;
      }

      const count = await addProductsBatch(parsed);
      toast({ title: `${count} products imported!` });
      setBulkImportOpen(false);
      setBulkCsv("");
      await refresh();
    } catch (e) {
      toast({ title: "Import failed", description: String(e), variant: "destructive" });
    } finally {
      setBulkLoading(false);
    }
  };

  // CSV export
  const handleExport = () => {
    const header = "name,category,price,image,description,markaz_url";
    const rows = products.map(p =>
      `"${esc(p.name)}","${esc(p.category)}","${esc(p.price)}","${esc(p.image)}","${esc(p.description)}","${esc(p.markaz_url)}"`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genzstore-products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Image management
  const addImageUrl = () => setForm({ ...form, images: [...form.images, ""] });
  const updateImageUrl = (i: number, v: string) => {
    const imgs = [...form.images]; imgs[i] = v;
    setForm({ ...form, images: imgs, image: imgs[0] || form.image });
  };
  const removeImageUrl = (i: number) => {
    const imgs = form.images.filter((_, idx) => idx !== i);
    setForm({ ...form, images: imgs, image: imgs[0] || "" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border sticky top-0 bg-background z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-foreground tracking-tight">Gen Z Store Admin</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-xs">View Store</Button>
            <Button variant="ghost" size="icon" onClick={async () => { await supabase.auth.signOut(); navigate("/admin"); }}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: "Total Products", value: stats.total, icon: Package },
            { label: "Categories", value: stats.categories, icon: Tag },
            { label: "New Arrivals", value: stats.newArrivals, icon: CheckCircle2 },
            { label: "With Images", value: stats.withImages, icon: ImageIcon },
            { label: "Missing Images", value: stats.noImages, icon: AlertTriangle },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="border border-border p-3 flex items-center gap-3">
              <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xl font-semibold text-foreground">{value}</p>
                <p className="text-[11px] text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Category breakdown */}
        {stats.categoryBreakdown.size > 0 && (
          <div className="flex flex-wrap gap-2">
            {[...stats.categoryBreakdown.entries()].map(([cat, count]) => (
              <Badge
                key={cat}
                variant={categoryFilter === cat ? "default" : "outline"}
                className="cursor-pointer text-xs"
                onClick={() => setCategoryFilter(categoryFilter === cat ? "all" : cat)}
              >
                {cat} ({count})
              </Badge>
            ))}
            {categoryFilter !== "all" && (
              <Badge variant="secondary" className="cursor-pointer text-xs" onClick={() => setCategoryFilter("all")}>
                ✕ Clear filter
              </Badge>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-none" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === "list" ? "grid" : "list")} className="rounded-none gap-1.5">
                {viewMode === "list" ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                {viewMode === "list" ? "Grid" : "List"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleExport} className="rounded-none gap-1.5">
                <Download className="w-3.5 h-3.5" /> Export
              </Button>
              <Button variant="outline" size="sm" onClick={() => setBulkImportOpen(true)} className="rounded-none gap-1.5">
                <Upload className="w-3.5 h-3.5" /> Import CSV
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setCloneUrl(""); setCloneDialogOpen(true); }} className="rounded-none gap-1.5">
                <Link className="w-3.5 h-3.5" /> Clone Markaz
              </Button>
              <Button size="sm" onClick={() => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); }} className="rounded-none gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Add Product
              </Button>
            </div>
          </div>

          {/* Bulk actions bar */}
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-3 bg-muted/50 border border-border p-2 px-3">
              <span className="text-sm font-medium">{selectedIds.size} selected</span>
              <Button variant="destructive" size="sm" onClick={handleBulkDelete} className="rounded-none gap-1.5 h-7 text-xs">
                <Trash2 className="w-3 h-3" /> Delete Selected
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())} className="rounded-none h-7 text-xs">
                Clear
              </Button>
            </div>
          )}
        </div>

        {/* Danger zone */}
        <div className="border border-destructive/30 p-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-destructive">Danger Zone</p>
            <p className="text-xs text-muted-foreground">Delete all products permanently</p>
          </div>
          <Button variant="destructive" size="sm" onClick={() => setDeleteAllOpen(true)} className="rounded-none text-xs">
            Delete All Products
          </Button>
        </div>

        {/* Product list/grid */}
        {viewMode === "list" ? (
          <div className="border border-border divide-y divide-border">
            {/* Header */}
            <div className="flex items-center gap-4 p-2 bg-muted/30 text-xs text-muted-foreground font-medium">
              <div className="w-8 flex justify-center">
                <Checkbox checked={selectedIds.size === filtered.length && filtered.length > 0} onCheckedChange={toggleSelectAll} />
              </div>
              <div className="w-12">Image</div>
              <div className="flex-1">Product</div>
              <div className="w-28 hidden md:block">Category</div>
              <div className="w-24 hidden md:block">Price</div>
              <div className="w-16 hidden md:block">Images</div>
              <div className="w-20">Actions</div>
            </div>
            {filtered.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-sm">
                {products.length === 0 ? "No products yet. Add your first product or import from CSV!" : "No products match your filters."}
              </div>
            )}
            {filtered.map((p) => (
              <div key={p.id} className={`flex items-center gap-4 p-2 hover:bg-muted/20 transition-colors ${selectedIds.has(p.id) ? 'bg-primary/5' : ''}`}>
                <div className="w-8 flex justify-center">
                  <Checkbox checked={selectedIds.has(p.id)} onCheckedChange={() => toggleSelect(p.id)} />
                </div>
                <div className="w-12 h-12 bg-muted/20 flex-shrink-0 overflow-hidden border border-border">
                  {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-muted-foreground"><ImageIcon className="w-4 h-4" /></div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                    {p.is_new && <span className="text-[9px] bg-foreground text-background px-1 py-0.5 font-semibold">NEW</span>}
                  </div>
                  <p className="text-xs text-muted-foreground md:hidden">{p.category} · {p.price}</p>
                </div>
                <div className="w-28 hidden md:block"><Badge variant="outline" className="text-[10px] font-normal">{p.category}</Badge></div>
                <div className="w-24 hidden md:block text-sm text-foreground">{p.price}</div>
                <div className="w-16 hidden md:block text-xs text-muted-foreground">{p.images?.length || 0} imgs</div>
                <div className="w-20 flex items-center gap-0.5">
                  <Button variant="ghost" size="icon" onClick={() => setPreviewProduct(p)} className="h-7 w-7"><Eye className="w-3.5 h-3.5" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(p)} className="h-7 w-7"><Pencil className="w-3.5 h-3.5" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(p.id)} className="h-7 w-7 text-destructive hover:text-destructive"><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map((p) => (
              <div key={p.id} className={`border border-border group relative ${selectedIds.has(p.id) ? 'ring-2 ring-primary' : ''}`}>
                <div className="absolute top-2 left-2 z-10">
                  <Checkbox checked={selectedIds.has(p.id)} onCheckedChange={() => toggleSelect(p.id)} />
                </div>
                <div className="aspect-square bg-muted/20 overflow-hidden">
                  {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-muted-foreground"><ImageIcon className="w-8 h-8" /></div>}
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                  <p className="text-[10px] text-muted-foreground">{p.category}</p>
                  <p className="text-xs font-semibold text-foreground mt-1">{p.price}</p>
                </div>
                <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                  <Button variant="secondary" size="icon" onClick={() => handleEdit(p)} className="h-6 w-6"><Pencil className="w-3 h-3" /></Button>
                  <Button variant="destructive" size="icon" onClick={() => setDeleteConfirm(p.id)} className="h-6 w-6"><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Showing {filtered.length} of {products.length} products
        </p>
      </div>

      {/* Clone Dialog */}
      <Dialog open={cloneDialogOpen} onOpenChange={setCloneDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle>Clone from Markaz</DialogTitle>
            <DialogDescription>Paste a Markaz.app product link to auto-import all details including images.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input placeholder="https://www.markaz.app/shop/product/..." value={cloneUrl} onChange={(e) => setCloneUrl(e.target.value)} className="rounded-none" />
            <Button onClick={handleClone} className="w-full rounded-none gap-2" disabled={!cloneUrl.includes('markaz.app/shop/product/') || cloneLoading}>
              {cloneLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</> : <><Link className="w-4 h-4" /> Import Product</>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Import Dialog */}
      <Dialog open={bulkImportOpen} onOpenChange={setBulkImportOpen}>
        <DialogContent className="sm:max-w-lg rounded-none">
          <DialogHeader>
            <DialogTitle>Bulk Import Products</DialogTitle>
            <DialogDescription>Paste CSV data with headers: name, category, price, image, description</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="paste">
            <TabsList className="w-full rounded-none">
              <TabsTrigger value="paste" className="rounded-none flex-1">Paste CSV</TabsTrigger>
              <TabsTrigger value="template" className="rounded-none flex-1">Template</TabsTrigger>
            </TabsList>
            <TabsContent value="paste" className="space-y-3">
              <Textarea
                placeholder={'name,category,price,image,description\n"Product 1","Perfumes","Rs. 999","https://...","A great product"'}
                value={bulkCsv}
                onChange={(e) => setBulkCsv(e.target.value)}
                className="rounded-none min-h-[200px] font-mono text-xs"
              />
              <Button onClick={handleBulkImport} className="w-full rounded-none gap-2" disabled={!bulkCsv.trim() || bulkLoading}>
                {bulkLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</> : <><Upload className="w-4 h-4" /> Import Products</>}
              </Button>
            </TabsContent>
            <TabsContent value="template" className="space-y-3">
              <pre className="bg-muted p-3 text-xs overflow-auto rounded-none border border-border">
{`name,category,price,image,description
"Product Name","Women's Unstitched","Rs. 2,499","https://image-url.jpg","Product description here"
"Another Product","Perfumes","Rs. 999","","No image product"`}
              </pre>
              <p className="text-xs text-muted-foreground">Available categories: {categories.join(', ')}</p>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg rounded-none max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Product" : "Add Product"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <MediaUploadForm form={form} setForm={setForm} addImageUrl={addImageUrl} updateImageUrl={updateImageUrl} removeImageUrl={removeImageUrl} />
            <Button onClick={handleSave} className="w-full rounded-none" disabled={!form.name || !form.category || !form.price}>
              {editingId ? "Update" : "Add"} Product
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewProduct !== null} onOpenChange={() => setPreviewProduct(null)}>
        <DialogContent className="sm:max-w-lg rounded-none max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewProduct?.name}</DialogTitle>
          </DialogHeader>
          {previewProduct && (
            <div className="space-y-4">
              {previewProduct.images?.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {previewProduct.images.map((img, i) => (
                    <img key={i} src={img} alt="" className="w-full aspect-square object-cover border border-border" />
                  ))}
                </div>
              ) : previewProduct.image ? (
                <img src={previewProduct.image} alt="" className="w-full aspect-square object-cover border border-border" />
              ) : null}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Category</span><Badge variant="outline">{previewProduct.category}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-semibold">{previewProduct.price}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span>{previewProduct.is_new ? <Badge>New</Badge> : <Badge variant="secondary">Regular</Badge>}</div>
                <div className="flex justify-between"><span className="text-muted-foreground">Images</span><span>{previewProduct.images?.length || 0}</span></div>
                {previewProduct.markaz_url && (
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Source</span>
                    <a href={previewProduct.markaz_url} target="_blank" rel="noopener" className="text-xs text-primary underline">Markaz Link</a>
                  </div>
                )}
              </div>
              {previewProduct.description && <p className="text-sm text-muted-foreground border-t border-border pt-3">{previewProduct.description}</p>}
              <div className="flex gap-2">
                <Button onClick={() => { handleEdit(previewProduct); setPreviewProduct(null); }} className="flex-1 rounded-none gap-1.5">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button variant="destructive" onClick={() => { setDeleteConfirm(previewProduct.id); setPreviewProduct(null); }} className="rounded-none gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm rounded-none">
          <DialogHeader><DialogTitle>Delete Product?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)} className="rounded-none">Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)} className="rounded-none">Delete</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete All confirm */}
      <Dialog open={deleteAllOpen} onOpenChange={setDeleteAllOpen}>
        <DialogContent className="sm:max-w-sm rounded-none">
          <DialogHeader><DialogTitle className="text-destructive">Delete ALL Products?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This will permanently remove all {products.length} products. Type <strong>DELETE ALL</strong> to confirm.</p>
          <Input value={deleteAllConfirmText} onChange={(e) => setDeleteAllConfirmText(e.target.value)} placeholder="Type DELETE ALL" className="rounded-none" />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => { setDeleteAllOpen(false); setDeleteAllConfirmText(""); }} className="rounded-none">Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteAll} disabled={deleteAllConfirmText !== "DELETE ALL"} className="rounded-none">Delete All</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Media Upload Form Component
type FormType = typeof emptyForm;

const MediaUploadForm = ({
  form, setForm, addImageUrl, updateImageUrl, removeImageUrl
}: {
  form: FormType;
  setForm: (f: FormType) => void;
  addImageUrl: () => void;
  updateImageUrl: (i: number, v: string) => void;
  removeImageUrl: (i: number) => void;
}) => {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (files: FileList | null, type: 'images' | 'videos') => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const folder = type === 'images' ? 'images' : 'videos';
      const url = await uploadProductMedia(file, folder);
      if (url) urls.push(url);
    }
    if (type === 'images') {
      const newImages = [...form.images, ...urls];
      setForm({ ...form, images: newImages, image: newImages[0] || form.image });
    } else {
      setForm({ ...form, videos: [...form.videos, ...urls] });
    }
    setUploading(false);
  };

  const addVideoUrl = () => setForm({ ...form, videos: [...form.videos, ""] });
  const updateVideoUrl = (i: number, v: string) => {
    const vids = [...form.videos]; vids[i] = v;
    setForm({ ...form, videos: vids });
  };
  const removeVideoUrl = (i: number) => {
    setForm({ ...form, videos: form.videos.filter((_, idx) => idx !== i) });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Product Name *</label>
        <Input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-none" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Category *</label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger className="rounded-none"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Price *</label>
          <Input placeholder="Rs. 2,499" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-none" />
        </div>
      </div>

      {/* Images Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Product Images</label>
          <div className="flex gap-1">
            <Button type="button" variant="outline" size="sm" onClick={() => imageInputRef.current?.click()} className="rounded-none text-xs h-7 gap-1" disabled={uploading}>
              <FileUp className="w-3 h-3" /> Upload
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={addImageUrl} className="rounded-none text-xs h-7 gap-1">
              <Plus className="w-3 h-3" /> URL
            </Button>
          </div>
          <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFileUpload(e.target.files, 'images')} />
        </div>
        {/* Main image URL */}
        <div className="flex gap-2 items-center">
          <Input placeholder="Main image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="rounded-none flex-1" />
        </div>
        {/* Image previews */}
        {(form.images.length > 0 || form.image) && (
          <div className="flex gap-2 flex-wrap">
            {form.image && <img src={form.image} alt="Main" className="w-16 h-16 object-cover border-2 border-primary" />}
            {form.images.filter(img => img && img !== form.image).map((img, i) => (
              <img key={i} src={img} alt="" className="w-16 h-16 object-cover border border-border" />
            ))}
          </div>
        )}
        {/* Additional image URLs */}
        {form.images.map((img, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Input placeholder={`Image URL ${i + 1}`} value={img} onChange={(e) => updateImageUrl(i, e.target.value)} className="rounded-none flex-1 text-xs" />
            <Button type="button" variant="ghost" size="icon" onClick={() => removeImageUrl(i)} className="h-7 w-7 text-destructive"><X className="w-3 h-3" /></Button>
          </div>
        ))}
        {uploading && <p className="text-xs text-muted-foreground flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> Uploading...</p>}
      </div>

      {/* Videos Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground flex items-center gap-1"><Video className="w-3 h-3" /> Product Videos</label>
          <div className="flex gap-1">
            <Button type="button" variant="outline" size="sm" onClick={() => videoInputRef.current?.click()} className="rounded-none text-xs h-7 gap-1" disabled={uploading}>
              <FileUp className="w-3 h-3" /> Upload
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={addVideoUrl} className="rounded-none text-xs h-7 gap-1">
              <Plus className="w-3 h-3" /> URL
            </Button>
          </div>
          <input ref={videoInputRef} type="file" accept="video/*" multiple className="hidden" onChange={(e) => handleFileUpload(e.target.files, 'videos')} />
        </div>
        {/* Video previews */}
        {form.videos.filter(v => v).length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {form.videos.filter(v => v).map((vid, i) => (
              <div key={i} className="relative w-24 h-16 bg-muted border border-border overflow-hidden">
                <video src={vid} className="w-full h-full object-cover" muted />
                <div className="absolute inset-0 flex items-center justify-center bg-background/40">
                  <Video className="w-4 h-4 text-foreground" />
                </div>
              </div>
            ))}
          </div>
        )}
        {/* Video URLs */}
        {form.videos.map((vid, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Input placeholder={`Video URL ${i + 1}`} value={vid} onChange={(e) => updateVideoUrl(i, e.target.value)} className="rounded-none flex-1 text-xs" />
            <Button type="button" variant="ghost" size="icon" onClick={() => removeVideoUrl(i)} className="h-7 w-7 text-destructive"><X className="w-3 h-3" /></Button>
          </div>
        ))}
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Description</label>
        <Textarea placeholder="Product description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-none min-h-[80px]" />
      </div>
      <Input placeholder="Markaz URL (optional)" value={form.markaz_url} onChange={(e) => setForm({ ...form, markaz_url: e.target.value })} className="rounded-none text-xs" />

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <Checkbox checked={form.is_new} onCheckedChange={(v) => setForm({ ...form, is_new: !!v })} />
        Mark as New Arrival
      </label>
    </div>
  );
};

// Utility: parse CSV line handling quoted fields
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

function esc(s: string): string {
  return (s || '').replace(/"/g, '""');
}

export default AdminDashboard;
