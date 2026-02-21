export interface Product {
  id: number;
  name: string;
  category: string;
  price: string;
  image: string;
  description?: string;
  isNew?: boolean;
}

const defaultProducts: Product[] = [
  // Women's Unstitched Suits
  { id: 1, name: "3 Pcs Women's Unstitched Katan Silk Plain Suit", category: "Women's Unstitched", price: "Rs. 770", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1176-2-406047-product-2.jpg", description: "Premium Katan Silk plain suit, perfect for Eid festivities.", isNew: true },
  { id: 2, name: "3 Pcs Women's Unstitched Printed Suit", category: "Women's Unstitched", price: "Rs. 2,510", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/2191-2-695005-product-1.webp", description: "Beautiful printed 3-piece suit for all occasions." },
  { id: 3, name: "2 Pcs Women's Unstitched Embroidered Suit", category: "Women's Unstitched", price: "Rs. 2,160", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1094-3-702629-product-1.webp", description: "Elegant embroidered 2-piece unstitched suit.", isNew: true },
  { id: 4, name: "2 Pcs Women's Unstitched Printed Suit", category: "Women's Unstitched", price: "Rs. 885", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1049-3-697933-product-1.webp", description: "Stylish printed 2-piece suit at an affordable price." },
  { id: 5, name: "3 Pcs Women's Unstitched Printed Suit - Premium", category: "Women's Unstitched", price: "Rs. 3,435", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/671-2-708997-product-1.webp", description: "Premium quality printed 3-piece suit for Eid collection.", isNew: true },
  { id: 6, name: "3 Pcs Women's Unstitched Printed Suit - Festive", category: "Women's Unstitched", price: "Rs. 3,050", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/671-2-708879-product-1.webp", description: "Festive collection 3-piece unstitched suit." },

  // Perfumes & Attars
  { id: 7, name: "Janan & Zarar Perfume Set - 100ml", category: "Perfumes", price: "Rs. 940", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1725-281-707041-product-1.webp", description: "Classic Janan & Zarar fragrance combo, long-lasting.", isNew: true },
  { id: 8, name: "502 Wasim Akram Refreshing Perfume", category: "Perfumes", price: "Rs. 680", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/674-281-690585-product-1.webp", description: "Iconic 502 by Wasim Akram, refreshing all-day fragrance." },
  { id: 9, name: "Sultan 50ml Perfume", category: "Perfumes", price: "Rs. 870", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1731-281-708662-product-1.webp", description: "Royal Sultan perfume, 50ml luxury fragrance." },
  { id: 10, name: "Yara Attar With Free Tasbeeh - Eid Special", category: "Perfumes", price: "Rs. 399", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1347-233-709022-product-1.webp", description: "Alcohol-free Yara Attar with free Tasbeeh gift, perfect for Eid.", isNew: true },
  { id: 11, name: "Alcohol-Free Perfume Set", category: "Perfumes", price: "Rs. 828", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1731-281-651493-product-1.webp", description: "Premium alcohol-free perfume set for daily wear." },
  { id: 12, name: "Ameer Al Oud Perfume 100ml", category: "Perfumes", price: "Rs. 1,050", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/512-281-708948-product-1.webp", description: "Luxurious Oud fragrance, 100ml long-lasting perfume.", isNew: true },
  { id: 13, name: "Long Lasting Citrus Perfume - Pack of 2", category: "Perfumes", price: "Rs. 444", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1209-206-549040-product-1.jpg", description: "Refreshing citrus fragrance pack for men." },

  // Jewellery
  { id: 14, name: "Pack of 4 Pearl Necklace Deal - Eid Special", category: "Jewellery", price: "Rs. 1,499", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1080-78-462947-product-1.jpg", description: "Beautiful pearl necklace set, Eid special deal.", isNew: true },
  { id: 15, name: "Turkish Design Fashion Stone Rings - Pack of 3", category: "Jewellery", price: "Rs. 380", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1013-44-446645-product-1.jpg", description: "Trendy Turkish stone rings for men, set of 3." },
  { id: 16, name: "Silver Plated Couple's Ring", category: "Jewellery", price: "Rs. 760", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/70-44-611367-product-1.png", description: "Elegant silver plated couple's ring." },
  { id: 17, name: "Beautiful Stylish Bracelet", category: "Jewellery", price: "Rs. 270", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/239-43-386552-product-1.jpg", description: "Trendy stylish bracelet for everyday wear." },
  { id: 18, name: "Rings Set 10 Pcs Silver Plated Korean Style", category: "Jewellery", price: "Rs. 410", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/148-11276-71222-product-2.jpg", description: "Stylish 10-piece silver plated rings set." },
  { id: 19, name: "1 Pc Jewellery Box", category: "Jewellery", price: "Rs. 859", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/943-403-617256-product-1.jpeg", description: "Beautiful jewellery organizer box, perfect Eid gift." },

  // Beauty & Skincare
  { id: 20, name: "6 in 1 Skincare & Haircare Bundle", category: "Beauty", price: "Rs. 1,149", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1089-287-452820-product-1.jpg", description: "Complete skincare & haircare bundle for glowing Eid look.", isNew: true },
  { id: 21, name: "Glowing Rice Facial Kit", category: "Beauty", price: "Rs. 689", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1004-77-382301-product-2.jpg", description: "Rice facial kit for glowing, bright skin." },
  { id: 22, name: "4 in 1 Acne Control Kit", category: "Beauty", price: "Rs. 1,199", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1004-287-349301-product-1.jpg", description: "Complete acne control kit for clear skin." },
  { id: 23, name: "Glutathione Serum - Dark Spots Removal", category: "Beauty", price: "Rs. 489", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1004-256-610882-product-1.webp", description: "Glutathione serum for dark spots removal & brightening.", isNew: true },
  { id: 24, name: "Niacinamide Skin Brightening Serum 30ml", category: "Beauty", price: "Rs. 532", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/658-0-261504-product-1.jpeg", description: "Niacinamide serum for bright, even skin tone." },
  { id: 25, name: "Floral Perfume - 12 Hrs Sweat Resistance", category: "Beauty", price: "Rs. 929", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1004-205-498897-product-1.jpg", description: "Long-lasting floral perfume, sweat resistant formula." },

  // Men's Stitched
  { id: 26, name: "Men's Premium Printed Track Suit Set", category: "Men's Clothing", price: "Rs. 1,229", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/515-167-702260-product-1.webp", description: "Premium quality printed track suit for men.", isNew: true },
  { id: 27, name: "Men's Dri Fit Printed T-Shirt", category: "Men's Clothing", price: "Rs. 699", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1747-172-708504-product-1.webp", description: "Comfortable dri-fit printed t-shirt for summer." },
  { id: 28, name: "2 Pcs Men's Polyester Printed Track Suit", category: "Men's Clothing", price: "Rs. 920", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/2218-167-708489-product-1.webp", description: "Stylish polyester track suit, perfect for casual Eid wear." },
  { id: 29, name: "Men's Wings Dri Fit Printed Shirt", category: "Men's Clothing", price: "Rs. 499", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/349-172-708509-product-1.webp", description: "Trendy wings print dri-fit shirt for men." },
  { id: 30, name: "2 Pcs Men's Dri Fit Printed Track Suit", category: "Men's Clothing", price: "Rs. 849", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/349-167-708524-product-1.webp", description: "Comfortable dri-fit track suit for active wear.", isNew: true },

  // Home & Gifts
  { id: 31, name: "Whitening Cream - Brightening Essentials", category: "Home & Gifts", price: "Rs. 339", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1183-77-561305-product-1.webp", description: "Brightening & anti-aging whitening cream, great Eid gift." },
  { id: 32, name: "3 in 1 Skincare Bundle", category: "Home & Gifts", price: "Rs. 627", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1089-287-412485-product-1.jpg", description: "Perfect skincare gift bundle for loved ones." },
  { id: 33, name: "Mood Enhancing Perfume Pack of 2", category: "Home & Gifts", price: "Rs. 695", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1731-281-692640-product-1.webp", description: "Mood enhancing perfume duo, ideal Eid gift set." },
  { id: 34, name: "Anti-Hair Loss Hair Oil Pack of 2", category: "Home & Gifts", price: "Rs. 559", image: "https://content.public.markaz.app/markazimagevideo/public/thumbnails/products/1296-55-479181-product-1.jpg", description: "Natural anti-hair loss oil combo pack." },
];

const STORAGE_KEY = "ahmiicart_products";
const ADMIN_PIN_KEY = "ahmiicart_admin_pin";
const DEFAULT_PIN = "1234";

export function getProducts(): Product[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return defaultProducts;
}

export function saveProducts(products: Product[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

export function getProductById(id: number): Product | undefined {
  return getProducts().find((p) => p.id === id);
}

export function addProduct(product: Omit<Product, "id">): Product {
  const products = getProducts();
  const newId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
  const newProduct = { ...product, id: newId };
  products.push(newProduct);
  saveProducts(products);
  return newProduct;
}

export function updateProduct(id: number, updates: Partial<Product>) {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx !== -1) {
    products[idx] = { ...products[idx], ...updates, id };
    saveProducts(products);
  }
}

export function deleteProduct(id: number) {
  saveProducts(getProducts().filter((p) => p.id !== id));
}

export function verifyPin(pin: string): boolean {
  const stored = localStorage.getItem(ADMIN_PIN_KEY);
  return pin === (stored || DEFAULT_PIN);
}

export function setAdminPin(pin: string) {
  localStorage.setItem(ADMIN_PIN_KEY, pin);
}

export const categories = ["Women's Unstitched", "Perfumes", "Jewellery", "Beauty", "Men's Clothing", "Home & Gifts"];
