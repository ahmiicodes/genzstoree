import { supabase } from "@/integrations/supabase/client";

export function formatPrice(price: string | null | undefined): string {
  if (!price) return "";
  const num = price.replace(/[^0-9.]/g, "");
  if (!num) return price;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(num));
}

export function formatUSD(price: string | null | undefined): string {
  if (!price) return "";
  const num = price.replace(/[^0-9.]/g, "");
  if (!num) return price;
  return `$${Number(num).toFixed(2)}`;
}

export interface SizeVariant {
  size: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: string;
  original_price: string | null;
  discount_percent: number | null;
  image: string;
  images: string[];
  videos: string[];
  description: string;
  is_new: boolean;
  markaz_url: string;
  sizes: SizeVariant[];
  stock: number | null;
  is_hidden?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductReviewStats {
  reviewCount: number;
  averageRating: number;
}

export const categories = [
  "Trending Now",
  "Fashion & Apparel",
  "Pet Food & Supplies",
  "Beauty & Skincare",
  "Home & Kitchen",
  "Electronics",
  "Tech Gadgets",
  "Fitness & Outdoors",
  "Health & Wellness",
  "Toys & Games",
  "Bags & Accessories",
  "Jewellery & Watches",
  "Digital Gifts",
];

const mapRow = (d: any): Product => ({
  ...d,
  videos: d.videos || [],
  original_price: d.original_price || null,
  discount_percent: d.discount_percent || null,
  sizes: d.sizes || [],
  stock: d.stock ?? null,
  is_hidden: d.is_hidden ?? false,
});

// Storefront-facing: hides products marked as hidden
export async function getProducts(): Promise<Product[]> {
  const { data, error } = await (supabase
    .from('products') as any)
    .select('*')
    .eq('is_hidden', false)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  return (data || []).map(mapRow);
}

// Admin-facing: returns ALL products including hidden ones
export async function getAllProductsAdmin(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all products:', error);
    return [];
  }
  return (data || []).map(mapRow);
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching product:', error);
    return null;
  }
  return mapRow(data);
}

export async function setProductHidden(id: string, hidden: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ is_hidden: hidden, updated_at: new Date().toISOString() } as any)
    .eq('id', id);
  if (error) {
    console.error('Error toggling hidden:', error);
    return false;
  }
  return true;
}

export async function setProductsHiddenBatch(ids: string[], hidden: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ is_hidden: hidden, updated_at: new Date().toISOString() } as any)
    .in('id', ids);
  if (error) {
    console.error('Error batch toggling hidden:', error);
    return false;
  }
  return true;
}

export async function getProductReviewStats(productId: string): Promise<ProductReviewStats | null> {
  const { data, error } = await supabase
    .from("reviews")
    .select("rating")
    .eq("product_id", productId);

  if (error) {
    console.error("Error fetching product review stats:", error);
    return null;
  }

  const ratings = (data ?? [])
    .map(({ rating }) => rating)
    .filter((rating): rating is number => typeof rating === "number");

  if (!ratings.length) {
    return {
      reviewCount: 0,
      averageRating: 0,
    };
  }

  const averageRating = Number(
    (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
  );

  return {
    reviewCount: ratings.length,
    averageRating,
  };
}

export async function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product | null> {
  const { videos, ...rest } = product;
  const insertData = { ...rest, videos: videos || [] };
  const { data, error } = await supabase
    .from('products')
    .insert(insertData as any)
    .select()
    .single();
  
  if (error) {
    console.error('Error adding product:', error);
    return null;
  }
  return data as unknown as Product;
}

export async function addProductsBatch(products: Omit<Product, 'id' | 'created_at' | 'updated_at'>[]): Promise<number> {
  let inserted = 0;
  const batchSize = 50;
  const mapped = products.map(p => ({ ...p, videos: p.videos || [] }));
  for (let i = 0; i < mapped.length; i += batchSize) {
    const batch = mapped.slice(i, i + batchSize);
    const { error } = await supabase.from('products').insert(batch as any);
    if (!error) inserted += batch.length;
    else console.error('Batch insert error:', error);
  }
  return inserted;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ ...updates, updated_at: new Date().toISOString() } as any)
    .eq('id', id);
  
  if (error) {
    console.error('Error updating product:', error);
    return false;
  }
  return true;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting product:', error);
    return false;
  }
  return true;
}

export async function deleteProductsBatch(ids: string[]): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .in('id', ids);
  
  if (error) {
    console.error('Error batch deleting:', error);
    return false;
  }
  return true;
}

export async function deleteAllProducts(): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');
  
  if (error) {
    console.error('Error deleting all:', error);
    return false;
  }
  return true;
}

export async function scrapeMarkazProduct(url: string) {
  const { data, error } = await supabase.functions.invoke('scrape-markaz', {
    body: { url },
  });

  if (error) {
    console.error('Scrape error:', error);
    return null;
  }
  return data?.product || null;
}

export async function checkIsAdmin(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .maybeSingle();

  return !!data;
}

export async function uploadProductMedia(file: File, folder: string = 'images'): Promise<string | null> {
  const ext = file.name.split('.').pop();
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  
  const { error } = await supabase.storage
    .from('product-media')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from('product-media')
    .getPublicUrl(fileName);

  return urlData.publicUrl;
}
