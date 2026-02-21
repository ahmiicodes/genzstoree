import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import Pagination from "./Pagination";
import catElectronics from "@/assets/cat-electronics.jpg";
import catFashion from "@/assets/cat-fashion.jpg";
import catBeauty from "@/assets/cat-beauty.jpg";
import catHome from "@/assets/cat-home.jpg";
import catMobile from "@/assets/cat-mobile.jpg";
import catKids from "@/assets/cat-kids.jpg";

interface Product {
  id: number;
  name: string;
  category: string;
  price: string;
  image: string;
  isNew?: boolean;
}

const products: Product[] = [
  { id: 1, name: "Wireless Earbuds Pro", category: "Electronics", price: "Rs. 2,499", image: catElectronics, isNew: true },
  { id: 2, name: "Embroidered Kurta Set", category: "Fashion", price: "Rs. 3,850", image: catFashion },
  { id: 3, name: "Vitamin C Serum", category: "Beauty", price: "Rs. 1,299", image: catBeauty, isNew: true },
  { id: 4, name: "Kitchen Blender Pro", category: "Home & Kitchen", price: "Rs. 4,500", image: catHome },
  { id: 5, name: "iPhone 15 Case", category: "Mobile Accessories", price: "Rs. 899", image: catMobile },
  { id: 6, name: "Baby Gift Set", category: "Kids & Baby", price: "Rs. 2,150", image: catKids },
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

const ProductGrid = () => {
  return (
    <section className="w-full px-6 mb-16">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map((product) => (
          <Link key={product.id} to={`/product/${product.id}`}>
            <Card className="border-none shadow-none bg-transparent group cursor-pointer">
              <CardContent className="p-0">
                <div className="aspect-square mb-3 overflow-hidden bg-muted/10 relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/[0.03]"></div>
                  {product.isNew && (
                    <div className="absolute top-2 left-2 px-2 py-1 text-xs font-medium text-white bg-foreground">
                      NEW
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-light text-foreground">
                    {product.category}
                  </p>
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium text-foreground">
                      {product.name}
                    </h3>
                    <p className="text-sm font-light text-foreground">
                      {product.price}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <Pagination />
    </section>
  );
};

export default ProductGrid;
