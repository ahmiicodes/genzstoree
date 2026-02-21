import { supabase } from "@/integrations/supabase/client";

export interface Product {
  id: string;
  name: string;
  category: string;
  price: string;
  image: string;
  images: string[];
  description: string;
  is_new: boolean;
  markaz_url: string;
  created_at: string;
  updated_at: string;
}

export const categories = [
  "Women's Unstitched",
  "Women's Stitched",
  "Men's Clothing",
  "Kids & Baby",
  "Perfumes",
  "Jewellery",
  "Beauty",
  "Bags & Accessories",
  "Home & Gifts",
  "Electronics",
  "Health & Wellness",
];

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }
  return (data || []) as Product[];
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
  return data as Product;
}

export async function addProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .insert(product)
    .select()
    .single();
  
  if (error) {
    console.error('Error adding product:', error);
    return null;
  }
  return data as Product;
}

export async function addProductsBatch(products: Omit<Product, 'id' | 'created_at' | 'updated_at'>[]): Promise<number> {
  let inserted = 0;
  const batchSize = 50;
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = products.slice(i, i + batchSize);
    const { error } = await supabase.from('products').insert(batch);
    if (!error) inserted += batch.length;
    else console.error('Batch insert error:', error);
  }
  return inserted;
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
  const { error } = await supabase
    .from('products')
    .update({ ...updates, updated_at: new Date().toISOString() })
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
