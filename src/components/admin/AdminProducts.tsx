import { useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus, Pencil, Trash2, Search, Loader2, X,
  Upload, Download, Package, Image as ImageIcon, LayoutGrid,
  List, Eye, EyeOff, Video, FileUp, GripVertical, Star, RefreshCw
} from "lucide-react";
import {
  addProduct, addProductsBatch, updateProduct, deleteProduct,
  deleteProductsBatch, deleteAllProducts,
  uploadProductMedia, setProductHidden, setProductsHiddenBatch,
  categories, type Product,
  formatPKR, parsePriceToNumber, productSlug,
  unitProfitPkr, marginPct, bundleUnitPrice, bundleIsMarginSafe,
  bundleMarginPct, marginGuardViolations, MIN_MARGIN_PCT,
} from "@/lib/productStore";
import { stockLabel, isDeadListing } from "@/lib/adminWorkflow";
import { useToast } from "@/hooks/use-toast";
import { parseProductsCsv, downloadCsvTemplate, type ParseResult } from "@/lib/csvImport";

const emptyForm = {
  // Discount fields default BLANK: a strikethrough may only come from a real
  // original price the owner entered (no fake discounts, fixed 2026-12-15 —
  // this used to default to "40" and auto-invent the original price).
  name: "", category: "", price: "", original_price: "", discount_percent: "",
  image: "", images: [] as string[],
  videos: [] as string[], description: "", is_new: false, markaz_url: "",
  markaz_serial: "", markaz_cost_pkr: "", delivery_fee_pkr: "", cod_fee_pkr: "", bundle_2_discount_pct: "", bundle_3_discount_pct: "",
  returnable: true, return_window_days: "7",
  sizes: [] as { size: string; stock: number }[], stock: "",
  // Per-product SEO (Phase 2A). All optional — blank means "not set" and the
  // product page falls back to the templated title/meta. Values come from
  // the keyword map; never invent a title, description or FAQ here.
  meta_title: "", meta_description: "", image_alt: "",
  faq: [] as { question: string; answer: string }[],
};

interface AdminProductsProps {
  products: Product[];
  onRefresh: () => Promise<void>;
}

const AdminProducts = ({ products, onRefresh }: AdminProductsProps) => {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [visibilityFilter, setVisibilityFilter] = useState<"all" | "visible" | "hidden">("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkCsv, setBulkCsv] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [csvPreview, setCsvPreview] = useState<ParseResult | null>(null);
  const csvFileInputRef = useRef<HTMLInputElement | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [deleteAllConfirmText, setDeleteAllConfirmText] = useState("");
  // Markaz stock re-check: what the admin saw on the Markaz listing just now.
  const [recheckProduct, setRecheckProduct] = useState<Product | null>(null);
  const [recheckForm, setRecheckForm] = useState({ status: "in_stock", qty: "", hideIfDead: true });

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
      const matchesVisibility =
        visibilityFilter === "all" ||
        (visibilityFilter === "hidden" ? p.is_hidden : !p.is_hidden);
      return matchesSearch && matchesCategory && matchesVisibility;
    });
  }, [products, search, categoryFilter, visibilityFilter]);

  const hiddenCount = useMemo(() => products.filter(p => p.is_hidden).length, [products]);

  const handleToggleHidden = async (p: Product) => {
    const ok = await setProductHidden(p.id, !p.is_hidden);
    if (ok) {
      toast({ title: !p.is_hidden ? "Product hidden from store" : "Product is now visible" });
      await onRefresh();
    } else {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  // Markaz stock verification is a MANUAL check: open the Markaz listing,
  // see what is actually there, record it here. No automated Markaz calls.
  // A listing Markaz no longer has must not take orders — hide it.
  const deadListings = useMemo(
    () => products.filter((p) => isDeadListing(p.markaz_stock_status, p.stock) && !p.is_hidden),
    [products]
  );

  const openRecheck = (p: Product) => {
    setRecheckProduct(p);
    setRecheckForm({ status: p.markaz_stock_status && p.markaz_stock_status !== "unknown" ? p.markaz_stock_status : "in_stock", qty: p.markaz_stock_qty !== null && p.markaz_stock_qty !== undefined ? String(p.markaz_stock_qty) : "", hideIfDead: true });
  };

  const saveRecheck = async () => {
    if (!recheckProduct) return;
    const dead = recheckForm.status === "out_of_stock" || recheckForm.status === "unavailable";
    const ok = await updateProduct(recheckProduct.id, {
      markaz_stock_status: recheckForm.status,
      markaz_stock_checked_at: new Date().toISOString(),
      markaz_stock_qty: recheckForm.qty ? parseInt(recheckForm.qty) : null,
    } as Partial<Product>);
    if (!ok) { toast({ title: "Update failed", variant: "destructive" }); return; }
    if (dead && recheckForm.hideIfDead && !recheckProduct.is_hidden) {
      await setProductHidden(recheckProduct.id, true);
      toast({ title: `${stockLabel(recheckForm.status)} — product hidden from the store`, description: "It can no longer take orders until Markaz has it again." });
    } else {
      toast({ title: `Markaz stock recorded: ${stockLabel(recheckForm.status)}` });
    }
    setRecheckProduct(null);
    await onRefresh();
  };

  const handleBulkHide = async (hide: boolean) => {
    if (selectedIds.size === 0) return;
    const ok = await setProductsHiddenBatch([...selectedIds], hide);
    if (ok) {
      toast({ title: `${selectedIds.size} products ${hide ? "hidden" : "made visible"}` });
      setSelectedIds(new Set());
      await onRefresh();
    }
  };

  const handleHideCategory = async (cat: string, hide: boolean) => {
    const ids = products.filter(p => p.category === cat).map(p => p.id);
    if (ids.length === 0) {
      toast({ title: "No products in that category" });
      return;
    }
    const ok = await setProductsHiddenBatch(ids, hide);
    if (ok) {
      toast({
        title: `${cat}: ${ids.length} products ${hide ? "hidden from store" : "now visible"}`,
      });
      await onRefresh();
    } else {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const handleSave = async () => {
    if (!form.name || !form.category || !form.price) return;
    
    // Sync image: use first valid image from images array, or standalone image field
    const allImages = form.images.filter(img => img.trim());
    const primaryImage = allImages[0] || form.image.trim() || "";
    const finalImages = allImages.length > 0 ? allImages : (form.image.trim() ? [form.image.trim()] : []);
    
    // No fake discounts (2026-12-15): the original price is NEVER invented
    // from a percent. A discount is saved only when a real original price
    // above the selling price was entered; the percent is then computed
    // from the two prices. A percent typed without a real original price
    // is dropped, not turned into a strikethrough.
    const enteredOriginal = form.original_price ? form.original_price.replace(/[^0-9.]/g, '') || null : null;
    const priceNum = parseFloat(form.price.replace(/[^0-9.]/g, ''));
    const originalNum = enteredOriginal ? parseFloat(enteredOriginal) : 0;
    const hasRealDiscount = priceNum > 0 && originalNum > priceNum;
    const finalOriginalPrice = hasRealDiscount ? enteredOriginal : null;
    const discountVal = hasRealDiscount
      ? Math.round((1 - priceNum / originalNum) * 100)
      : null;

    // Markaz margin guard: never save a selling price at/below cost, and
    // never save a bundle tier whose per-unit price falls to or below cost.
    const costNum = form.markaz_cost_pkr ? parseInt(form.markaz_cost_pkr) : null;
    const deliveryNum = form.delivery_fee_pkr ? parseInt(form.delivery_fee_pkr) : null;
    const codNum = form.cod_fee_pkr ? parseInt(form.cod_fee_pkr) : null;
    const b2Num = form.bundle_2_discount_pct ? parseInt(form.bundle_2_discount_pct) : null;
    const b3Num = form.bundle_3_discount_pct ? parseInt(form.bundle_3_discount_pct) : null;
    const probe = {
      price: form.price, markaz_cost_pkr: costNum,
      delivery_fee_pkr: deliveryNum, cod_fee_pkr: codNum,
      bundle_2_discount_pct: b2Num, bundle_3_discount_pct: b3Num,
    } as Product;
    if (costNum !== null && !Number.isNaN(costNum)) {
      const profit = unitProfitPkr(probe);
      if (profit !== null && profit <= 0) {
        toast({ title: "Selling price must be above Markaz cost + delivery + COD", description: `Cost is ${formatPKR(costNum)} plus ~Rs 215 delivery/COD built into the price — raise the selling price or fix the cost.`, variant: "destructive" });
        return;
      }
      // 15% margin floor (Buy 1 + every bundle tier, explicit or default):
      // a price or discount that drops margin below 15% cannot be saved.
      const violations = marginGuardViolations(probe);
      if (violations.length > 0) {
        toast({ title: "Margin below 15% — cannot save", description: violations[0], variant: "destructive" });
        return;
      }
      if (form.bundle_2_discount_pct && !bundleIsMarginSafe(probe, 2)) {
        toast({ title: "Buy 2 bundle loses money", description: `At ${b2Num}% off, the per-unit price (${formatPKR(bundleUnitPrice(probe, 2))}) is at or below the Markaz cost (${formatPKR(costNum)}). Lower the discount.`, variant: "destructive" });
        return;
      }
      if (form.bundle_3_discount_pct && !bundleIsMarginSafe(probe, 3)) {
        toast({ title: "Buy 3 bundle loses money", description: `At ${b3Num}% off, the per-unit price (${formatPKR(bundleUnitPrice(probe, 3))}) is at or below the Markaz cost (${formatPKR(costNum)}). Lower the discount.`, variant: "destructive" });
        return;
      }
    }

    const payload = {
      name: form.name,
      // Slug is auto-generated on create only; renaming a product later must
      // not silently change its indexed /product/<slug> URL.
      ...(editingId ? {} : { slug: productSlug(form.name) }),
      category: form.category,
      price: form.price,
      original_price: finalOriginalPrice,
      discount_percent: discountVal,
      image: primaryImage,
      images: finalImages,
      videos: form.videos.filter(v => v.trim()),
      description: form.description,
      is_new: form.is_new,
      markaz_url: form.markaz_url,
      markaz_serial: form.markaz_serial.trim() || null,
      markaz_cost_pkr: costNum,
      delivery_fee_pkr: deliveryNum,
      cod_fee_pkr: codNum,
      bundle_2_discount_pct: b2Num,
      bundle_3_discount_pct: b3Num,
      returnable: form.returnable,
      return_window_days: form.return_window_days ? parseInt(form.return_window_days) : 7,
      sizes: form.sizes,
      stock: form.stock ? parseInt(form.stock) : null,
      // SEO: blank = not set (sanitizeProductWrite stores NULL, the page
      // falls back to the template). Empty FAQ pairs are dropped there too.
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      image_alt: form.image_alt.trim() || null,
      faq: form.faq.filter((f) => f.question.trim() && f.answer.trim()),
    };

    if (editingId) {
      const ok = await updateProduct(editingId, payload);
      if (!ok) {
        // Do not close the dialog: the form entries must not be lost.
        toast({ title: "Could not save product", description: "The product was not saved — the database rejected the save. See the browser console for the error.", variant: "destructive" });
        return;
      }
      toast({ title: "Product updated" });
    } else {
      const saved = await addProduct({ ...payload, colors: [] });
      if (!saved) {
        // Do not close the dialog: the form entries must not be lost.
        toast({ title: "Could not save product", description: "The product was not saved — the database rejected the save. See the browser console for the error.", variant: "destructive" });
        return;
      }
      toast({ title: "Product added" });
    }
    await onRefresh();
    setDialogOpen(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name, category: p.category, price: p.price,
      original_price: p.original_price || "", discount_percent: p.discount_percent ? String(p.discount_percent) : "",
      image: p.image || "", images: p.images || [],
      videos: (p as any).videos || [],
      description: p.description || "", is_new: p.is_new || false,
      markaz_url: p.markaz_url || "",
      markaz_serial: p.markaz_serial || "",
      markaz_cost_pkr: p.markaz_cost_pkr !== null && p.markaz_cost_pkr !== undefined ? String(p.markaz_cost_pkr) : "",
      delivery_fee_pkr: p.delivery_fee_pkr !== null && p.delivery_fee_pkr !== undefined ? String(p.delivery_fee_pkr) : "",
      cod_fee_pkr: p.cod_fee_pkr !== null && p.cod_fee_pkr !== undefined ? String(p.cod_fee_pkr) : "",
      bundle_2_discount_pct: p.bundle_2_discount_pct !== null && p.bundle_2_discount_pct !== undefined ? String(p.bundle_2_discount_pct) : "",
      bundle_3_discount_pct: p.bundle_3_discount_pct !== null && p.bundle_3_discount_pct !== undefined ? String(p.bundle_3_discount_pct) : "",
      returnable: p.returnable !== false,
      return_window_days: p.return_window_days !== null && p.return_window_days !== undefined ? String(p.return_window_days) : "7",
      sizes: p.sizes || [], stock: p.stock ? String(p.stock) : "",
      meta_title: p.meta_title || "",
      meta_description: p.meta_description || "",
      image_alt: p.image_alt || "",
      faq: (p.faq || []).map((f) => ({ question: f.question, answer: f.answer })),
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteProduct(id);
    toast({ title: "Product deleted" });
    await onRefresh();
    setDeleteConfirm(null);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map(p => p.id)));
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    await deleteProductsBatch([...selectedIds]);
    toast({ title: `${selectedIds.size} products deleted` });
    setSelectedIds(new Set());
    await onRefresh();
  };

  const handleDeleteAll = async () => {
    if (deleteAllConfirmText !== "DELETE ALL") return;
    await deleteAllProducts();
    toast({ title: "All products deleted" });
    setDeleteAllOpen(false);
    setDeleteAllConfirmText("");
    await onRefresh();
  };

  const handleBulkImport = async () => {
    if (!bulkCsv.trim()) return;
    setBulkLoading(true);
    try {
      const result = csvPreview ?? parseProductsCsv(bulkCsv);
      if (result.valid.length === 0) {
        toast({ title: "Nothing to import", description: "No valid rows found in CSV.", variant: "destructive" });
        setBulkLoading(false);
        return;
      }
      const count = await addProductsBatch(result.valid);
      if (count === 0) {
        toast({ title: "Nothing imported", description: "The database rejected every row — see the browser console for the error. Nothing was saved.", variant: "destructive" });
        setBulkLoading(false);
        return;
      }
      toast({ title: `${count} products imported!` });
      setBulkImportOpen(false);
      setBulkCsv("");
      setCsvPreview(null);
      await onRefresh();
    } catch (e) {
      toast({ title: "Import failed", description: String(e), variant: "destructive" });
    } finally {
      setBulkLoading(false);
    }
  };

  const handleCsvFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = String(e.target?.result || "");
      setBulkCsv(text);
      setCsvPreview(parseProductsCsv(text));
    };
    reader.readAsText(file);
  };

  const handleCsvTextChange = (text: string) => {
    setBulkCsv(text);
    if (text.trim()) {
      try { setCsvPreview(parseProductsCsv(text)); } catch { setCsvPreview(null); }
    } else {
      setCsvPreview(null);
    }
  };

  const handleExport = () => {
    const header = "name,category,price,image,description,markaz_url,slug,markaz_serial,markaz_cost_pkr,delivery_fee_pkr,cod_fee_pkr,bundle_2_discount_pct,bundle_3_discount_pct";
    const rows = products.map(p =>
      `"${esc(p.name)}","${esc(p.category)}","${esc(p.price)}","${esc(p.image)}","${esc(p.description)}","${esc(p.markaz_url)}","${esc(p.slug || "")}","${esc(p.markaz_serial || "")}","${p.markaz_cost_pkr ?? ""}","${p.delivery_fee_pkr ?? ""}","${p.cod_fee_pkr ?? ""}","${p.bundle_2_discount_pct ?? ""}","${p.bundle_3_discount_pct ?? ""}"`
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

  const addImageUrl = () => {
    if (form.images.length === 0 && form.image) {
      setForm({ ...form, images: [form.image, ""] });
    } else {
      setForm({ ...form, images: [...form.images, ""] });
    }
  };
  const updateImageUrl = (i: number, v: string) => {
    const imgs = [...form.images]; imgs[i] = v;
    setForm({ ...form, images: imgs, image: imgs.find(url => url) || "" });
  };
  const removeImageUrl = (i: number) => {
    const imgs = form.images.filter((_, idx) => idx !== i);
    setForm({ ...form, images: imgs, image: imgs.find(url => url) || "" });
  };

  const catCounts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach(p => m.set(p.category, (m.get(p.category) || 0) + 1));
    return m;
  }, [products]);

  const catHiddenCounts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach(p => {
      if (p.is_hidden) m.set(p.category, (m.get(p.category) || 0) + 1);
    });
    return m;
  }, [products]);

  const [showCategoryPanel, setShowCategoryPanel] = useState(false);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-semibold text-foreground">Products</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {products.length} total · {products.length - hiddenCount} visible · {hiddenCount} hidden
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setViewMode(viewMode === "list" ? "grid" : "list")} className="gap-1.5">
            {viewMode === "list" ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
          <Button variant="outline" size="sm" onClick={() => { setBulkCsv(""); setCsvPreview(null); setBulkImportOpen(true); }} className="gap-1.5">
            <FileUp className="w-3.5 h-3.5" /> Import CSV
          </Button>
          <Button size="sm" onClick={() => { setEditingId(null); setForm(emptyForm); setDialogOpen(true); }} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Add Product
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {[...catCounts.entries()].map(([cat, count]) => (
              <SelectItem key={cat} value={cat}>{cat} ({count})</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={visibilityFilter} onValueChange={(v: any) => setVisibilityFilter(v)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Visibility</SelectItem>
            <SelectItem value="visible">Visible only</SelectItem>
            <SelectItem value="hidden">Hidden only</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowCategoryPanel(v => !v)}
          className="gap-1.5"
        >
          <EyeOff className="w-3.5 h-3.5" /> Hide by Category
        </Button>
      </div>

      {/* Category visibility panel */}
      {showCategoryPanel && (
        <div className="glass-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">Hide / Show by Category</p>
              <p className="text-xs text-muted-foreground">
                Pause an entire category from the storefront in one click.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setShowCategoryPanel(false)} className="h-7 text-xs gap-1">
              <X className="w-3 h-3" /> Close
            </Button>
          </div>
          <div className="divide-y divide-border/50 max-h-72 overflow-y-auto">
            {[...catCounts.entries()]
              .sort((a, b) => a[0].localeCompare(b[0]))
              .map(([cat, total]) => {
                const hidden = catHiddenCounts.get(cat) || 0;
                const allHidden = hidden === total;
                const noneHidden = hidden === 0;
                return (
                  <div key={cat} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{cat}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {total} total · {total - hidden} visible · {hidden} hidden
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={allHidden}
                        onClick={() => handleHideCategory(cat, true)}
                        className="gap-1.5 h-7 text-xs"
                      >
                        <EyeOff className="w-3 h-3" /> Hide All
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={noneHidden}
                        onClick={() => handleHideCategory(cat, false)}
                        className="gap-1.5 h-7 text-xs"
                      >
                        <Eye className="w-3 h-3" /> Show All
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Bulk actions */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 glass-card p-3">
          <span className="text-sm font-medium mr-2">{selectedIds.size} selected</span>
          <Button variant="outline" size="sm" onClick={() => handleBulkHide(true)} className="gap-1.5 h-7 text-xs">
            <EyeOff className="w-3 h-3" /> Hide Selected
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleBulkHide(false)} className="gap-1.5 h-7 text-xs">
            <Eye className="w-3 h-3" /> Show Selected
          </Button>
          <Button variant="destructive" size="sm" onClick={handleBulkDelete} className="gap-1.5 h-7 text-xs">
            <Trash2 className="w-3 h-3" /> Delete Selected
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedIds(new Set())} className="h-7 text-xs">Clear</Button>
        </div>
      )}

      {/* Dead listings warning — products Markaz no longer has */}
      {deadListings.length > 0 && (
        <p className="text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
          {deadListings.length} visible product(s) {deadListings.length === 1 ? "is" : "are"} out of stock or gone on Markaz and can still take orders: {deadListings.map((p) => p.name).join(", ")}. Re-check them on Markaz and hide the dead ones.
        </p>
      )}

      {/* Product list */}
      {viewMode === "list" ? (
        <div className="glass-card divide-y divide-border/50 overflow-hidden">
          <div className="flex items-center gap-4 p-3 bg-muted/20 text-xs text-muted-foreground font-medium">
            <div className="w-8 flex justify-center">
              <Checkbox checked={selectedIds.size === filtered.length && filtered.length > 0} onCheckedChange={toggleSelectAll} />
            </div>
            <div className="w-12">Image</div>
            <div className="flex-1">Product</div>
            <div className="w-28 hidden md:block">Category</div>
            <div className="w-24 hidden md:block">Price</div>
            <div className="w-32 hidden lg:block">Markaz stock</div>
            <div className="w-28">Actions</div>
          </div>
          {filtered.length === 0 && (
            <div className="p-12 text-center text-muted-foreground text-sm">
              <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
              {products.length === 0 ? "No products yet. Add your first product!" : "No products match your filters."}
            </div>
          )}
          {filtered.map((p) => (
            <div key={p.id} className={`flex items-center gap-4 p-3 hover:bg-muted/10 transition-colors ${selectedIds.has(p.id) ? 'bg-gold/5' : ''} ${p.is_hidden ? 'opacity-60' : ''}`}>
              <div className="w-8 flex justify-center">
                <Checkbox checked={selectedIds.has(p.id)} onCheckedChange={() => toggleSelect(p.id)} />
              </div>
              <div className="w-12 h-12 bg-muted/20 flex-shrink-0 overflow-hidden rounded-lg border border-border/50 relative">
                {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-muted-foreground"><ImageIcon className="w-4 h-4" /></div>}
                {p.is_hidden && (
                  <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                    <EyeOff className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                  {p.is_new && <Badge variant="outline" className="text-[9px] border-gold/30 text-gold">NEW</Badge>}
                  {p.is_hidden && <Badge variant="secondary" className="text-[9px]">HIDDEN</Badge>}
                </div>
                <p className="text-xs text-muted-foreground md:hidden">{p.category} · {formatPKR(p.price)}</p>
              </div>
              <div className="w-28 hidden md:block"><Badge variant="outline" className="text-[10px] font-normal">{p.category}</Badge></div>
              <div className="w-24 hidden md:block text-sm text-foreground">{formatPKR(p.price)}</div>
              <div className="w-32 hidden lg:block">
                <span className={`text-[10px] px-2 py-1 rounded-full font-medium ${p.markaz_stock_status === "in_stock" ? "bg-green-400/10 text-green-400" : p.markaz_stock_status === "low" ? "bg-amber-400/10 text-amber-400" : p.markaz_stock_status === "out_of_stock" || p.markaz_stock_status === "unavailable" ? "bg-red-400/10 text-red-400" : "bg-muted text-muted-foreground"}`}>
                  {stockLabel(p.markaz_stock_status)}
                </span>
                <p className="text-[9px] text-muted-foreground mt-0.5">
                  {p.markaz_stock_checked_at ? `Checked ${new Date(p.markaz_stock_checked_at).toLocaleDateString()}` : "Never checked"}
                  {p.markaz_stock_qty !== null && p.markaz_stock_qty !== undefined ? ` · ${p.markaz_stock_qty} left` : ""}
                </p>
              </div>
              <div className="w-28 flex items-center gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => openRecheck(p)}
                  className="h-7 w-7"
                  title="Re-check on Markaz — record what the listing shows right now"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleToggleHidden(p)}
                  className="h-7 w-7"
                  title={p.is_hidden ? "Show on store" : "Hide from store"}
                >
                  {p.is_hidden ? <EyeOff className="w-3.5 h-3.5 text-muted-foreground" /> : <Eye className="w-3.5 h-3.5" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setPreviewProduct(p)} className="h-7 w-7" title="Preview"><Search className="w-3.5 h-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => handleEdit(p)} className="h-7 w-7" title="Edit"><Pencil className="w-3.5 h-3.5" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(p.id)} className="h-7 w-7 text-destructive hover:text-destructive" title="Delete"><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filtered.map((p) => (
            <div key={p.id} className={`glass-card group relative ${selectedIds.has(p.id) ? 'ring-2 ring-gold' : ''} ${p.is_hidden ? 'opacity-60' : ''}`}>
              <div className="absolute top-2 left-2 z-10">
                <Checkbox checked={selectedIds.has(p.id)} onCheckedChange={() => toggleSelect(p.id)} />
              </div>
              {p.is_hidden && (
                <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10">
                  <Badge variant="secondary" className="text-[9px]">HIDDEN</Badge>
                </div>
              )}
              <div className="aspect-square bg-muted/20 overflow-hidden rounded-t-2xl">
                {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center text-muted-foreground"><ImageIcon className="w-8 h-8" /></div>}
              </div>
              <div className="p-3">
                <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                <p className="text-[10px] text-muted-foreground">{p.category}</p>
                <p className="text-xs font-semibold text-foreground mt-1">{formatPKR(p.price)}</p>
              </div>
              <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                <Button variant="secondary" size="icon" onClick={() => handleToggleHidden(p)} className="h-6 w-6" title={p.is_hidden ? "Show" : "Hide"}>
                  {p.is_hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                </Button>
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

      {/* Danger zone */}
      <div className="border border-destructive/30 rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-destructive">Danger Zone</p>
          <p className="text-xs text-muted-foreground">Delete all products permanently</p>
        </div>
        <Button variant="destructive" size="sm" onClick={() => setDeleteAllOpen(true)}>Delete All</Button>
      </div>

      {/* Bulk Import Dialog */}
      <Dialog open={bulkImportOpen} onOpenChange={(o) => { setBulkImportOpen(o); if (!o) { setBulkCsv(""); setCsvPreview(null); } }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Products from CSV</DialogTitle>
            <DialogDescription>
              Upload a CSV file or paste rows. Required columns: <span className="font-mono">name, category, price</span>, plus an <span className="font-mono">image</span> or <span className="font-mono">images</span>.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-wrap gap-2">
            <input
              ref={csvFileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleCsvFile(f);
                e.target.value = "";
              }}
            />
            <Button variant="outline" size="sm" onClick={() => csvFileInputRef.current?.click()} className="gap-1.5">
              <FileUp className="w-3.5 h-3.5" /> Upload CSV file
            </Button>
            <Button variant="outline" size="sm" onClick={downloadCsvTemplate} className="gap-1.5">
              <Download className="w-3.5 h-3.5" /> Download template
            </Button>
          </div>

          <Tabs defaultValue="paste" className="mt-2">
            <TabsList className="w-full">
              <TabsTrigger value="paste" className="flex-1">CSV Content</TabsTrigger>
              <TabsTrigger value="preview" className="flex-1">
                Preview {csvPreview ? `(${csvPreview.valid.length}/${csvPreview.rows.length})` : ""}
              </TabsTrigger>
              <TabsTrigger value="help" className="flex-1">Format</TabsTrigger>
            </TabsList>

            <TabsContent value="paste" className="space-y-3">
              <Textarea
                placeholder="Paste CSV here, or use Upload CSV file above"
                value={bulkCsv}
                onChange={(e) => handleCsvTextChange(e.target.value)}
                className="min-h-[200px] font-mono text-xs"
              />
            </TabsContent>

            <TabsContent value="preview" className="space-y-3">
              {!csvPreview ? (
                <p className="text-sm text-muted-foreground">Add CSV content to see a preview.</p>
              ) : (
                <>
                  <div className="flex gap-2 text-xs">
                    <Badge variant="secondary">{csvPreview.rows.length} rows</Badge>
                    <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white">{csvPreview.valid.length} valid</Badge>
                    {csvPreview.invalidCount > 0 && (
                      <Badge variant="destructive">{csvPreview.invalidCount} invalid</Badge>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto border border-border rounded-lg divide-y divide-border text-xs">
                    {csvPreview.rows.map((r) => (
                      <div key={r.rowNumber} className="p-2 flex items-start gap-2">
                        <span className="text-muted-foreground font-mono shrink-0 w-12">row {r.rowNumber}</span>
                        {r.errors.length === 0 ? (
                          <span className="text-foreground truncate">
                            <span className="font-medium">{r.product?.name}</span>
                            <span className="text-muted-foreground"> · {r.product?.category} · {r.product?.price}</span>
                          </span>
                        ) : (
                          <span className="text-destructive">{r.errors.join(", ")}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="help" className="space-y-3 text-xs">
              <p className="text-muted-foreground">
                Columns (header row required, order doesn't matter):
              </p>
              <pre className="bg-muted p-3 overflow-auto rounded-lg border border-border">
{`name (required)
category (required) — one of your store categories
price (required) — selling price in PKR, e.g. 2999
original_price — optional, for showing strikethrough
discount_percent — optional integer, e.g. 33
image — primary image URL
images — extra image URLs, pipe-separated: url1|url2|url3
videos — pipe-separated video URLs
description
is_new — true / false
sizes — shorthand "S:10|M:5|L:0" or JSON array
stock — integer
markaz_serial — Markaz serial / SKU used to place the matching order
markaz_cost_pkr — Markaz base cost in PKR (profit = selling price − cost − delivery − COD)\ndelivery_fee_pkr — Markaz delivery fee in PKR (blank = 165 provisional)\ncod_fee_pkr — Markaz COD fee in PKR (blank = 50 provisional)
bundle_2_discount_pct — Buy 2 % off (blank = store default 5%)
bundle_3_discount_pct — Buy 3 % off (blank = store default 10%)`}
              </pre>
              <p className="text-muted-foreground">Available categories: {categories.join(", ")}</p>
            </TabsContent>
          </Tabs>

          <Button
            onClick={handleBulkImport}
            className="w-full gap-2 mt-2"
            disabled={bulkLoading || !csvPreview || csvPreview.valid.length === 0}
          >
            {bulkLoading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Importing...</>
              : <><Upload className="w-4 h-4" /> Import {csvPreview ? `${csvPreview.valid.length} ` : ""}products</>}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Product" : "Add Product"}</DialogTitle>
          </DialogHeader>
          <MediaUploadForm form={form} setForm={setForm} addImageUrl={addImageUrl} updateImageUrl={updateImageUrl} removeImageUrl={removeImageUrl} />
          <Button onClick={handleSave} className="w-full" disabled={!form.name || !form.category || !form.price}>
            {editingId ? "Update" : "Add"} Product
          </Button>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewProduct !== null} onOpenChange={() => setPreviewProduct(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{previewProduct?.name}</DialogTitle></DialogHeader>
          {previewProduct && (
            <div className="space-y-4">
              {previewProduct.images?.length > 0 ? (
                <div className="grid grid-cols-3 gap-2">
                  {previewProduct.images.map((img, i) => (
                    <img key={i} src={img} alt="" className="w-full aspect-square object-cover rounded-lg border border-border" />
                  ))}
                </div>
              ) : previewProduct.image ? (
                <img src={previewProduct.image} alt="" className="w-full aspect-square object-cover rounded-lg border border-border" />
              ) : null}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Category</span><Badge variant="outline">{previewProduct.category}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-semibold">{formatPKR(previewProduct.price)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Markaz cost</span><span>{previewProduct.markaz_cost_pkr !== null && previewProduct.markaz_cost_pkr !== undefined ? formatPKR(previewProduct.markaz_cost_pkr) : "Not entered — profit unknown"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Profit / margin</span><span>{(() => { const pr = unitProfitPkr(previewProduct); const m = marginPct(previewProduct); return pr === null ? "Unknown" : `${formatPKR(pr)} (${m}%)`; })()}</span></div>
                {previewProduct.markaz_serial && <div className="flex justify-between"><span className="text-muted-foreground">Markaz serial</span><span className="font-mono text-xs">{previewProduct.markaz_serial}</span></div>}
                {previewProduct.slug && <div className="flex justify-between"><span className="text-muted-foreground">URL slug</span><span className="font-mono text-xs">/product/{previewProduct.slug}</span></div>}
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span>{previewProduct.is_new ? <Badge>New</Badge> : <Badge variant="secondary">Regular</Badge>}</div>
              </div>
              {previewProduct.description && <p className="text-sm text-muted-foreground border-t border-border pt-3">{previewProduct.description}</p>}
              <div className="flex gap-2">
                <Button onClick={() => { handleEdit(previewProduct); setPreviewProduct(null); }} className="flex-1 gap-1.5">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
                <Button variant="destructive" onClick={() => { setDeleteConfirm(previewProduct.id); setPreviewProduct(null); }} className="gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={deleteConfirm !== null} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Delete Product?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete All confirm */}
      <Dialog open={deleteAllOpen} onOpenChange={setDeleteAllOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle className="text-destructive">Delete ALL Products?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Type <strong>DELETE ALL</strong> to confirm.</p>
          <Input value={deleteAllConfirmText} onChange={(e) => setDeleteAllConfirmText(e.target.value)} placeholder="Type DELETE ALL" />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => { setDeleteAllOpen(false); setDeleteAllConfirmText(""); }}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteAll} disabled={deleteAllConfirmText !== "DELETE ALL"}>Delete All</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Markaz stock re-check (manual — open the Markaz listing first) */}
      <Dialog open={recheckProduct !== null} onOpenChange={() => setRecheckProduct(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Re-check on Markaz</DialogTitle>
            <DialogDescription>
              {recheckProduct?.name} — open its Markaz listing and record exactly what it shows right now. No automated check exists; this is the admin's own verification.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">What does Markaz show?</label>
              <Select value={recheckForm.status} onValueChange={(v) => setRecheckForm({ ...recheckForm, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_stock">In stock</SelectItem>
                  <SelectItem value="low">Low stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of stock</SelectItem>
                  <SelectItem value="unavailable">Listing gone / unavailable</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Stock quantity on Markaz (if shown)</label>
              <Input type="number" placeholder="e.g. 92" value={recheckForm.qty} onChange={(e) => setRecheckForm({ ...recheckForm, qty: e.target.value })} />
            </div>
            {(recheckForm.status === "out_of_stock" || recheckForm.status === "unavailable") && (
              <div className="flex items-center gap-2">
                <Checkbox checked={recheckForm.hideIfDead} onCheckedChange={(v) => setRecheckForm({ ...recheckForm, hideIfDead: v === true })} />
                <label className="text-xs text-foreground">Hide from the store so it can't take orders</label>
              </div>
            )}
            {recheckProduct?.markaz_url && (
              <a href={recheckProduct.markaz_url} target="_blank" rel="noreferrer" className="text-xs text-teal-400 hover:underline block">Open the Markaz listing →</a>
            )}
            <Button onClick={saveRecheck} className="w-full">Save check</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Media Upload Form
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
        <Input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Category *</label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Price *</label>
          <Input placeholder="Rs. 2,499" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </div>
      </div>

      {/* Images with drag-and-drop reordering */}
      <ImageManager
        images={form.images.length > 0 ? form.images : (form.image ? [form.image] : [])}
        onChange={(imgs) => setForm({ ...form, images: imgs, image: imgs[0] || "" })}
        onUpload={(files) => handleFileUpload(files, 'images')}
        uploading={uploading}
      />

      {/* Videos */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground flex items-center gap-1"><Video className="w-3 h-3" /> Videos</label>
          <div className="flex gap-1">
            <Button type="button" variant="outline" size="sm" onClick={() => videoInputRef.current?.click()} className="text-xs h-7 gap-1" disabled={uploading}>
              <FileUp className="w-3 h-3" /> Upload
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={addVideoUrl} className="text-xs h-7 gap-1">
              <Plus className="w-3 h-3" /> URL
            </Button>
          </div>
          <input ref={videoInputRef} type="file" accept="video/*" multiple className="hidden" onChange={(e) => handleFileUpload(e.target.files, 'videos')} />
        </div>
        {form.videos.map((vid, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Input placeholder={`Video URL ${i + 1}`} value={vid} onChange={(e) => updateVideoUrl(i, e.target.value)} className="flex-1 text-xs" />
            <Button type="button" variant="ghost" size="icon" onClick={() => removeVideoUrl(i)} className="h-7 w-7 text-destructive"><X className="w-3 h-3" /></Button>
          </div>
        ))}
      </div>

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Description</label>
        <Textarea placeholder="Product description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px]" />
      </div>

      {/* SEO (Phase 2A) — all optional. Blank = not set: the product page
          falls back to the templated title/meta. Values come from the
          keyword map; do not invent titles, descriptions or FAQs. */}
      <div className="rounded-lg border border-teal-400/20 bg-teal-400/5 p-3 space-y-3">
        <p className="text-xs font-semibold text-foreground">SEO <span className="font-normal text-muted-foreground">(optional — blank fields fall back to the page template)</span></p>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Meta title ({form.meta_title.length}/60)</label>
          <Input placeholder="e.g. Mini Hair Straightener Price in Pakistan — Rs 1,500 | Gen Z Storee" value={form.meta_title} onChange={(e) => setForm({ ...form, meta_title: e.target.value })} />
          <p className="text-[11px] text-muted-foreground mt-1">Shown in Google results. Keep under ~60 characters or Google truncates it.</p>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Meta description ({form.meta_description.length}/155)</label>
          <Textarea placeholder="e.g. Buy the Mini Hair Straightener in Pakistan at Rs 1,500. Cash on Delivery, delivery in 3–5 days, 7-day returns." value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} className="min-h-[60px]" />
          <p className="text-[11px] text-muted-foreground mt-1">Shown under the title in Google results. Keep under ~155 characters.</p>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Image alt text</label>
          <Input placeholder="e.g. Pink mini hair straightener with tourmaline ceramic plates" value={form.image_alt} onChange={(e) => setForm({ ...form, image_alt: e.target.value })} />
          <p className="text-[11px] text-muted-foreground mt-1">Describes the main product photo for Google Images and screen readers. Blank = product name.</p>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-muted-foreground">Product FAQs <span className="text-foreground/60">({form.faq.length})</span></label>
            <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, faq: [...form.faq, { question: "", answer: "" }] })} className="text-xs h-7 gap-1">
              <Plus className="w-3 h-3" /> Add FAQ
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">Answer the exact questions buyers ask (price, COD, delivery, how to use, who it is for). Shown on the product page and as FAQ schema for Google/AI answers. Only pairs with both a question and an answer are saved.</p>
          {form.faq.map((f, i) => (
            <div key={i} className="rounded-md border border-border/50 bg-background/60 p-2 space-y-2">
              <div className="flex gap-2 items-center">
                <Input placeholder={`Question ${i + 1} — e.g. Is Cash on Delivery available?`} value={f.question} onChange={(e) => {
                  const next = [...form.faq]; next[i] = { ...next[i], question: e.target.value };
                  setForm({ ...form, faq: next });
                }} className="flex-1 text-xs" />
                <Button type="button" variant="ghost" size="icon" onClick={() => setForm({ ...form, faq: form.faq.filter((_, idx) => idx !== i) })} className="h-7 w-7 text-destructive"><X className="w-3 h-3" /></Button>
              </div>
              <Textarea placeholder="Answer — keep it short and factual (price, COD, delivery, returns as they really are)." value={f.answer} onChange={(e) => {
                const next = [...form.faq]; next[i] = { ...next[i], answer: e.target.value };
                setForm({ ...form, faq: next });
              }} className="min-h-[48px] text-xs" />
            </div>
          ))}
        </div>
      </div>

      {/* Pricing */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Original Price (only if really discounted)</label>
          <Input placeholder="Leave blank — no fake discounts" value={form.original_price} onChange={(e) => setForm({ ...form, original_price: e.target.value })} />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Discount % (computed from prices)</label>
          <Input placeholder="Leave blank" type="number" value={form.discount_percent} onChange={(e) => setForm({ ...form, discount_percent: e.target.value })} />
        </div>
      </div>

      {/* Markaz & profit — live preview as the admin types */}
      <div className="rounded-lg border border-teal-400/20 bg-teal-400/5 p-3 space-y-3">
        <p className="text-xs font-semibold text-foreground">Markaz &amp; profit <span className="font-normal text-muted-foreground">(profit = selling price − Markaz cost − delivery − COD, built-in free delivery)</span></p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Markaz serial / SKU</label>
            <Input placeholder="e.g. MKZ-12345" value={form.markaz_serial} onChange={(e) => setForm({ ...form, markaz_serial: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Markaz cost (PKR)</label>
            <Input placeholder="e.g. 2000" type="number" value={form.markaz_cost_pkr} onChange={(e) => setForm({ ...form, markaz_cost_pkr: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Delivery fee (PKR, blank = 165)</label>
            <Input placeholder="165" type="number" value={form.delivery_fee_pkr} onChange={(e) => setForm({ ...form, delivery_fee_pkr: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">COD fee (PKR, blank = 50)</label>
            <Input placeholder="50" type="number" value={form.cod_fee_pkr} onChange={(e) => setForm({ ...form, cod_fee_pkr: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Buy 2 discount % (blank = 5%)</label>
            <Input placeholder="5" type="number" value={form.bundle_2_discount_pct} onChange={(e) => setForm({ ...form, bundle_2_discount_pct: e.target.value })} />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Buy 3 discount % (blank = 10%)</label>
            <Input placeholder="10" type="number" value={form.bundle_3_discount_pct} onChange={(e) => setForm({ ...form, bundle_3_discount_pct: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">URL slug (auto-generated)</label>
          <Input readOnly value={form.name ? `/product/${productSlug(form.name)}` : "— type a product name —"} className="font-mono text-xs bg-muted/30" />
        </div>
        {(() => {
          const cost = form.markaz_cost_pkr ? parseInt(form.markaz_cost_pkr) : null;
          if (!form.price && cost === null) return null;
          const probe = {
            price: form.price, markaz_cost_pkr: cost,
            delivery_fee_pkr: form.delivery_fee_pkr ? parseInt(form.delivery_fee_pkr) : null,
            cod_fee_pkr: form.cod_fee_pkr ? parseInt(form.cod_fee_pkr) : null,
            bundle_2_discount_pct: form.bundle_2_discount_pct ? parseInt(form.bundle_2_discount_pct) : null,
            bundle_3_discount_pct: form.bundle_3_discount_pct ? parseInt(form.bundle_3_discount_pct) : null,
          } as Product;
          const profit = unitProfitPkr(probe);
          const margin = marginPct(probe);
          const b2Safe = bundleIsMarginSafe(probe, 2);
          const b3Safe = bundleIsMarginSafe(probe, 3);
          const m2 = bundleMarginPct(probe, 2);
          const m3 = bundleMarginPct(probe, 3);
          const violations = marginGuardViolations(probe);
          return (
            <div className="text-xs space-y-1 rounded-md bg-background/60 border border-border/50 p-2.5">
              <div className="flex justify-between"><span className="text-muted-foreground">Selling price</span><span className="font-medium">{form.price ? formatPKR(parsePriceToNumber(form.price)) : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Markaz cost</span><span className="font-medium">{cost !== null ? formatPKR(cost) : "Not entered"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Delivery + COD (built in)</span><span className="font-medium">{formatPKR((form.delivery_fee_pkr ? parseInt(form.delivery_fee_pkr) : 165) + (form.cod_fee_pkr ? parseInt(form.cod_fee_pkr) : 50))}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Profit / margin (Buy 1)</span><span className={`font-semibold ${margin !== null && margin < MIN_MARGIN_PCT ? "text-destructive" : ""}`}>{profit === null ? "Unknown — enter the Markaz cost" : `${formatPKR(profit)} (${margin}%)`}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Buy 2 unit price / margin</span><span className={m2 !== null && m2 < MIN_MARGIN_PCT ? "text-destructive font-medium" : ""}>{form.price ? `${formatPKR(bundleUnitPrice(probe, 2))}${m2 !== null ? ` (${m2}%)` : ""}` : "—"}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Buy 3 unit price / margin</span><span className={m3 !== null && m3 < MIN_MARGIN_PCT ? "text-destructive font-medium" : ""}>{form.price ? `${formatPKR(bundleUnitPrice(probe, 3))}${m3 !== null ? ` (${m3}%)` : ""}` : "—"}</span></div>
              {cost !== null && profit !== null && profit <= 0 && (
                <p className="text-destructive font-medium">Selling price is at or below Markaz cost — saving will be blocked.</p>
              )}
              {violations.map((v) => (
                <p key={v} className="text-destructive font-medium">Margin guard: {v}</p>
              ))}
              {cost !== null && form.bundle_2_discount_pct && !b2Safe && (
                <p className="text-destructive font-medium">Buy 2 bundle loses money at this discount — saving will be blocked.</p>
              )}
              {cost !== null && form.bundle_3_discount_pct && !b3Safe && (
                <p className="text-destructive font-medium">Buy 3 bundle loses money at this discount — saving will be blocked.</p>
              )}
              {cost !== null && !form.bundle_2_discount_pct && !b2Safe && (
                <p className="text-amber-400">Warning: the default Buy 2 discount (5%) would sell at/below cost for this product.</p>
              )}
              {cost !== null && !form.bundle_3_discount_pct && !b3Safe && (
                <p className="text-amber-400">Warning: the default Buy 3 discount (10%) would sell at/below cost for this product.</p>
              )}
              {cost === null && (
                <p className="text-muted-foreground">Enter the Markaz cost to see live profit and the 15% margin guard.</p>
              )}
            </div>
          );
        })()}
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Markaz product URL</label>
          <Input placeholder="https://www.markaz.app/shop/product/..." value={form.markaz_url} onChange={(e) => setForm({ ...form, markaz_url: e.target.value })} />
        </div>
        <p className="text-[11px] text-muted-foreground">The serial is what identifies the product when placing the matching Markaz order; the URL is the reference link.</p>
        <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border/40">
          <div className="flex items-center gap-2 pt-4">
            <Checkbox checked={form.returnable} onCheckedChange={(v) => setForm({ ...form, returnable: v === true })} />
            <label className="text-xs text-foreground">Returnable (as the Markaz listing promises)</label>
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Return window (days from delivery)</label>
            <Input type="number" placeholder="7" value={form.return_window_days} onChange={(e) => setForm({ ...form, return_window_days: e.target.value })} />
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">Our site must promise exactly what the Markaz listing promises — 7 days on all live products. If a listing is non-returnable, uncheck this or do not list the product.</p>
      </div>

      {/* Stock */}
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Total Stock (optional)</label>
        <Input placeholder="e.g. 50" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
      </div>

      {/* Sizes */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground flex items-center gap-1">📏 Sizes & Stock</label>
          <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, sizes: [...form.sizes, { size: "", stock: 0 }] })} className="text-xs h-7 gap-1">
            <Plus className="w-3 h-3" /> Add Size
          </Button>
        </div>
        {form.sizes.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No sizes added — product will show as "One Size"</p>
        )}
        {form.sizes.map((s, i) => (
          <div key={i} className="flex gap-2 items-center">
            <Input placeholder="Size (S, M, L, XL, 38, 40...)" value={s.size} onChange={(e) => {
              const newSizes = [...form.sizes]; newSizes[i] = { ...newSizes[i], size: e.target.value };
              setForm({ ...form, sizes: newSizes });
            }} className="flex-1 text-xs" />
            <Input placeholder="Stock" type="number" value={s.stock || ""} onChange={(e) => {
              const newSizes = [...form.sizes]; newSizes[i] = { ...newSizes[i], stock: parseInt(e.target.value) || 0 };
              setForm({ ...form, sizes: newSizes });
            }} className="w-20 text-xs" />
            <Button type="button" variant="ghost" size="icon" onClick={() => {
              setForm({ ...form, sizes: form.sizes.filter((_, idx) => idx !== i) });
            }} className="h-7 w-7 text-destructive"><X className="w-3 h-3" /></Button>
          </div>
        ))}
        {/* Quick add common sizes */}
        <div className="flex gap-1 flex-wrap">
          {["XS", "S", "M", "L", "XL", "XXL", "Free Size"].map(sz => (
            <Button key={sz} type="button" variant="outline" size="sm" className="text-[10px] h-6 px-2"
              onClick={() => {
                if (!form.sizes.some(s => s.size === sz)) {
                  setForm({ ...form, sizes: [...form.sizes, { size: sz, stock: 10 }] });
                }
              }}
            >{sz}</Button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <Checkbox checked={form.is_new} onCheckedChange={(v) => setForm({ ...form, is_new: !!v })} />
        Mark as New Arrival
      </label>
    </div>
  );
};

const ImageManager = ({
  images, onChange, onUpload, uploading,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
  onUpload: (files: FileList | null) => void | Promise<void>;
  uploading: boolean;
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [isDropZoneActive, setIsDropZoneActive] = useState(false);
  const [newUrl, setNewUrl] = useState("");

  const list = images.filter(i => typeof i === "string");

  const move = (from: number, to: number) => {
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const remove = (i: number) => onChange(list.filter((_, idx) => idx !== i));
  const makePrimary = (i: number) => move(i, 0);

  const addUrl = () => {
    const v = newUrl.trim();
    if (!v) return;
    onChange([...list, v]);
    setNewUrl("");
  };

  const handleZoneDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDropZoneActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await onUpload(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-muted-foreground flex items-center gap-1">
          <ImageIcon className="w-3 h-3" /> Images {list.length > 0 && <span className="text-foreground/60">({list.length})</span>}
        </label>
        <div className="flex gap-1">
          <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="text-xs h-7 gap-1" disabled={uploading}>
            <FileUp className="w-3 h-3" /> Upload
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => onUpload(e.target.files)}
        />
      </div>

      {/* Drop zone (and tile grid) */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!draggingIdx && draggingIdx !== 0) setIsDropZoneActive(true); }}
        onDragLeave={(e) => { if (e.currentTarget === e.target) setIsDropZoneActive(false); }}
        onDrop={handleZoneDrop}
        className={`rounded-lg border-2 border-dashed transition-colors p-3 ${
          isDropZoneActive ? "border-gold bg-gold/5" : "border-border bg-muted/10"
        }`}
      >
        {list.length === 0 ? (
          <div className="text-center py-6 text-xs text-muted-foreground">
            Drop image files here or click <strong>Upload</strong>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {list.map((img, i) => (
              <div
                key={`${img}-${i}`}
                draggable
                onDragStart={(e) => {
                  setDraggingIdx(i);
                  e.dataTransfer.effectAllowed = "move";
                  // Required for Firefox to start drag
                  e.dataTransfer.setData("text/plain", String(i));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  setDragOverIdx(i);
                }}
                onDragLeave={() => setDragOverIdx(prev => (prev === i ? null : prev))}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (draggingIdx !== null) move(draggingIdx, i);
                  setDragOverIdx(null);
                  setDraggingIdx(null);
                }}
                onDragEnd={() => { setDraggingIdx(null); setDragOverIdx(null); }}
                className={`group relative aspect-square rounded-lg overflow-hidden bg-muted border-2 cursor-move transition-all ${
                  dragOverIdx === i ? "border-gold scale-105" : i === 0 ? "border-gold/60" : "border-border"
                } ${draggingIdx === i ? "opacity-40" : ""}`}
                title="Drag to reorder"
              >
                <img src={img} alt={`Image ${i + 1}`} className="w-full h-full object-cover pointer-events-none" />

                {/* Position badge */}
                <span className="absolute top-1 left-1 text-[10px] font-bold bg-background/80 backdrop-blur-sm rounded px-1.5 py-0.5">
                  {i + 1}
                </span>

                {/* Primary badge */}
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 flex items-center gap-1 text-[9px] font-bold bg-gold text-background rounded px-1.5 py-0.5">
                    <Star className="w-2.5 h-2.5 fill-current" /> MAIN
                  </span>
                )}

                {/* Drag handle hint */}
                <span className="absolute top-1 right-1 bg-background/70 backdrop-blur-sm rounded p-0.5 opacity-60 group-hover:opacity-100">
                  <GripVertical className="w-3 h-3" />
                </span>

                {/* Hover actions */}
                <div className="absolute inset-0 bg-background/70 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                  {i !== 0 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={(e) => { e.stopPropagation(); makePrimary(i); }}
                      className="h-6 text-[10px] gap-1 px-2"
                    >
                      <Star className="w-3 h-3" /> Set Main
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={(e) => { e.stopPropagation(); remove(i); }}
                    className="h-6 text-[10px] gap-1 px-2"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add by URL */}
      <div className="flex gap-2 items-center">
        <Input
          placeholder="Paste image URL and press Enter"
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
          className="flex-1 text-xs"
        />
        <Button type="button" variant="outline" size="sm" onClick={addUrl} disabled={!newUrl.trim()} className="text-xs h-9 gap-1">
          <Plus className="w-3 h-3" /> Add
        </Button>
      </div>

      {uploading && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Loader2 className="w-3 h-3 animate-spin" /> Uploading...
        </p>
      )}
      {list.length > 0 && (
        <p className="text-[10px] text-muted-foreground">
          Drag tiles to reorder. The first image is the main product photo.
        </p>
      )}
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

function esc(s: string): string {
  return (s || '').replace(/"/g, '""');
}

export default AdminProducts;
