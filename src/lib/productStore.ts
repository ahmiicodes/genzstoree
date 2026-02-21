import catElectronics from "@/assets/cat-electronics.jpg";
import catFashion from "@/assets/cat-fashion.jpg";
import catBeauty from "@/assets/cat-beauty.jpg";
import catHome from "@/assets/cat-home.jpg";
import catMobile from "@/assets/cat-mobile.jpg";
import catKids from "@/assets/cat-kids.jpg";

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
  { id: 1, name: "Wireless Earbuds Pro", category: "Electronics", price: "Rs. 2,499", image: catElectronics, description: "High quality wireless earbuds with noise cancellation.", isNew: true },
  { id: 2, name: "Embroidered Kurta Set", category: "Fashion", price: "Rs. 3,850", image: catFashion, description: "Beautiful embroidered kurta set for all occasions." },
  { id: 3, name: "Vitamin C Serum", category: "Beauty", price: "Rs. 1,299", image: catBeauty, description: "Premium vitamin C serum for glowing skin.", isNew: true },
  { id: 4, name: "Kitchen Blender Pro", category: "Home & Kitchen", price: "Rs. 4,500", image: catHome, description: "Powerful kitchen blender for smoothies and more." },
  { id: 5, name: "iPhone 15 Case", category: "Mobile Accessories", price: "Rs. 899", image: catMobile, description: "Durable protective case for iPhone 15." },
  { id: 6, name: "Baby Gift Set", category: "Kids & Baby", price: "Rs. 2,150", image: catKids, description: "Adorable gift set for newborns." },
  { id: 7, name: "Smart Watch Band", category: "Electronics", price: "Rs. 3,200", image: catElectronics },
  { id: 8, name: "Lawn 3-Piece Suit", category: "Fashion", price: "Rs. 4,999", image: catFashion },
  { id: 9, name: "Face Wash Combo", category: "Beauty", price: "Rs. 750", image: catBeauty },
  { id: 10, name: "Air Fryer Mini", category: "Home & Kitchen", price: "Rs. 8,999", image: catHome },
  { id: 11, name: "Fast Charger 65W", category: "Mobile Accessories", price: "Rs. 1,499", image: catMobile },
  { id: 12, name: "Kids Learning Tablet", category: "Kids & Baby", price: "Rs. 5,500", image: catKids },
  { id: 13, name: "Bluetooth Speaker", category: "Electronics", price: "Rs. 1,850", image: catElectronics },
  { id: 14, name: "Cotton Dupatta", category: "Fashion", price: "Rs. 650", image: catFashion },
  { id: 15, name: "Sunscreen SPF 50", category: "Beauty", price: "Rs. 1,100", image: catBeauty },
  { id: 16, name: "Non-Stick Pan Set", category: "Home & Kitchen", price: "Rs. 3,200", image: catHome },
  { id: 17, name: "Wireless Mouse", category: "Mobile Accessories", price: "Rs. 999", image: catMobile },
  { id: 18, name: "Baby Stroller", category: "Kids & Baby", price: "Rs. 12,500", image: catKids },
  { id: 19, name: "Power Bank 20000mAh", category: "Electronics", price: "Rs. 2,999", image: catElectronics },
  { id: 20, name: "Silk Scarf", category: "Fashion", price: "Rs. 1,200", image: catFashion },
  { id: 21, name: "Hair Dryer Pro", category: "Beauty", price: "Rs. 3,500", image: catBeauty },
  { id: 22, name: "Water Bottle Steel", category: "Home & Kitchen", price: "Rs. 850", image: catHome },
  { id: 23, name: "USB-C Hub", category: "Mobile Accessories", price: "Rs. 2,200", image: catMobile },
  { id: 24, name: "Baby Monitor Cam", category: "Kids & Baby", price: "Rs. 6,999", image: catKids },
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

export const categories = ["Electronics", "Fashion", "Beauty", "Home & Kitchen", "Mobile Accessories", "Kids & Baby", "Health & Wellness"];
