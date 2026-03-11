ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS sizes jsonb DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS stock integer DEFAULT NULL;