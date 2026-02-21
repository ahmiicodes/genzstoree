
-- Create storage bucket for product media
INSERT INTO storage.buckets (id, name, public) VALUES ('product-media', 'product-media', true);

-- Allow public read access
CREATE POLICY "Public read access" ON storage.objects FOR SELECT USING (bucket_id = 'product-media');

-- Allow admin uploads
CREATE POLICY "Admin upload access" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'product-media' AND public.has_role(auth.uid(), 'admin')
);

-- Allow admin updates
CREATE POLICY "Admin update access" ON storage.objects FOR UPDATE USING (
  bucket_id = 'product-media' AND public.has_role(auth.uid(), 'admin')
);

-- Allow admin deletes
CREATE POLICY "Admin delete access" ON storage.objects FOR DELETE USING (
  bucket_id = 'product-media' AND public.has_role(auth.uid(), 'admin')
);

-- Add videos column to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS videos text[] DEFAULT '{}'::text[];
