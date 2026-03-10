CREATE TABLE public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  excerpt text,
  content text NOT NULL,
  cover_image text,
  category text DEFAULT 'General',
  tags text[] DEFAULT '{}',
  meta_title text,
  meta_description text,
  meta_keywords text,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read published blog posts"
  ON public.blog_posts FOR SELECT
  USING (published = true);

CREATE POLICY "Admins can manage blog posts"
  ON public.blog_posts FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.blog_posts (slug, title, excerpt, content, category, tags, meta_title, meta_description, meta_keywords) VALUES
(
  'eid-collection-2026-fashion-trends-pakistan',
  'Eid Collection 2026: Top Fashion Trends in Pakistan You Need to Know',
  'Discover the hottest Eid fashion trends for 2026 in Pakistan. From elegant unstitched suits to trendy stitched dresses, find your perfect Eid outfit.',
  '## Eid Collection 2026: Top Fashion Trends in Pakistan

Eid is not just a celebration — it''s a fashion statement. Every year, Pakistani women and men look forward to refreshing their wardrobes with the latest Eid collection. At **Gen Z Store**, we bring you the trendiest Eid outfits at the best prices with Cash on Delivery across Pakistan.

### 1. Pastel Elegance — The Ruling Trend

Soft pastels like lavender, mint green, and blush pink are dominating the Eid 2026 collections. Whether you prefer unstitched lawn suits or ready-to-wear stitched dresses, pastels are a must-have this season.

### 2. Embroidered Luxury — Affordable Glamour

Heavy embroidery on organza, chiffon, and cotton is trending this Eid. You don''t need to spend a fortune — Gen Z Store offers premium embroidered suits starting from Rs. 2,500 with free delivery in Lahore, Karachi, and Islamabad.

### 3. Men''s Eid Fashion — Beyond Traditional

Gone are the days when men had limited choices. This Eid, explore trendy polo shirts, designer kurtas, and stylish track suits. Our men''s clothing collection has something for every style.

### 4. Accessories That Complete the Look

Pair your Eid outfit with stunning jewellery, branded perfumes, and elegant bags from our collection. From statement earrings to luxury fragrances, we have it all.

### Where to Buy Eid Clothes Online in Pakistan?

**Gen Z Store** is your one-stop destination for Eid shopping in Pakistan. We offer:
- Cash on Delivery across all cities
- Best prices guaranteed
- Fast delivery in Lahore, Karachi, Islamabad
- Easy WhatsApp ordering

Browse our Eid Collection and shop now!',
  'Fashion',
  ARRAY['eid collection 2026', 'eid dresses pakistan', 'eid fashion trends', 'buy eid clothes online', 'pakistan fashion'],
  'Eid Collection 2026: Top Fashion Trends in Pakistan | Gen Z Store Blog',
  'Discover Eid 2026 fashion trends in Pakistan. Shop trendy eid dresses, unstitched suits, stitched outfits and mens clothing online. Cash on Delivery across Pakistan.',
  'eid collection 2026, eid dresses Pakistan, eid fashion trends Pakistan, buy eid clothes online, unstitched suits Pakistan, stitched dresses Pakistan'
),
(
  'best-perfumes-for-men-women-pakistan-2026',
  'Best Perfumes for Men and Women in Pakistan 2026 — Affordable Luxury Fragrances',
  'Looking for the best perfumes in Pakistan? Explore our guide to top fragrances for men and women at affordable prices with Cash on Delivery.',
  '## Best Perfumes for Men and Women in Pakistan 2026

Finding the perfect fragrance should not break the bank. At **Gen Z Store**, we curate the finest perfumes for men and women in Pakistan at prices that surprise you.

### Top Perfumes for Men in Pakistan

1. **Bold and Woody Scents** — Perfect for office and formal occasions. Deep notes of oud, sandalwood, and cedar create a lasting impression.
2. **Fresh and Aquatic** — Ideal for summer and casual wear. Light, refreshing fragrances that keep you cool all day.
3. **Spicy and Oriental** — For those who love to stand out. Rich notes of cinnamon, vanilla, and amber.

### Top Perfumes for Women in Pakistan

1. **Floral Bouquets** — Timeless and feminine. Rose, jasmine, and peony blends are always in style.
2. **Fruity and Sweet** — Fun and youthful scents with notes of berries, citrus, and vanilla.
3. **Musky and Elegant** — Sophisticated evening fragrances that leave a lasting trail.

### Why Buy Perfumes from Gen Z Store?

- Cash on Delivery across Pakistan
- Best prices up to 50 percent off retail
- 100 percent authentic fragrances
- Secure packaging for safe delivery

Shop our Perfumes Collection today!',
  'Beauty',
  ARRAY['perfumes pakistan', 'best perfumes men', 'best perfumes women', 'buy perfumes online pakistan', 'affordable perfumes'],
  'Best Perfumes for Men and Women in Pakistan 2026 | Gen Z Store Blog',
  'Discover the best perfumes for men and women in Pakistan 2026. Buy affordable luxury fragrances online with Cash on Delivery. Gen Z Store.',
  'best perfumes Pakistan, perfumes for men Pakistan, perfumes for women Pakistan, buy perfumes online, affordable perfumes Pakistan'
),
(
  'online-shopping-guide-pakistan-beginners',
  'Complete Guide to Online Shopping in Pakistan — Tips, Safety and Best Stores',
  'New to online shopping in Pakistan? Learn how to shop safely, find the best deals, and choose trusted stores with Cash on Delivery.',
  '## Complete Guide to Online Shopping in Pakistan

Online shopping in Pakistan has grown exponentially in recent years. With stores like **Gen Z Store** offering Cash on Delivery across all cities, it has never been easier to shop from the comfort of your home.

### Why Online Shopping is Growing in Pakistan

- Convenience — Shop 24/7 from anywhere in Pakistan
- Better Prices — Online stores often offer 20 to 50 percent lower prices than physical shops
- Variety — Access thousands of products from fashion to electronics
- Cash on Delivery — Pay only when you receive your order

### How to Shop Safely Online

1. Choose Trusted Stores — Look for stores with real customer reviews and WhatsApp support
2. Check Return Policy — Always read the return and exchange policy before buying
3. Cash on Delivery — Prefer COD if you are shopping from a new store
4. Read Product Descriptions — Check sizes, materials, and specifications carefully

### Shop at Gen Z Store

We are one of Pakistan fastest-growing online stores with Cash on Delivery nationwide, WhatsApp ordering support, fast delivery in major cities, and 13 plus product categories.

Start shopping at Gen Z Store today!',
  'Shopping Guide',
  ARRAY['online shopping pakistan', 'how to shop online', 'best online stores pakistan', 'COD pakistan', 'safe online shopping'],
  'Complete Guide to Online Shopping in Pakistan | Gen Z Store Blog',
  'Learn how to shop online safely in Pakistan. Tips for finding best deals, trusted stores with Cash on Delivery. Complete beginners guide.',
  'online shopping Pakistan guide, how to shop online Pakistan, best online stores Pakistan, cash on delivery Pakistan, safe online shopping tips'
);