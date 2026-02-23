import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";
import { getProductById, type Product } from "@/lib/productStore";

const ProductInfo = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const whatsappNumber = "923000000000";
  const productName = product?.name || "Product";
  const productPrice = product?.price || "";
  const productCategory = product?.category || "Shop";
  const productDescription = product?.description || "High quality product available at Gen Z Store.";
  const message = encodeURIComponent(`Hi! I'd like to order:\n\nProduct: ${productName}\nPrice: ${productPrice}\n\nPlease share delivery details. I'll pay Cash on Delivery.`);

  return (
    <div className="space-y-6">
      {/* Breadcrumb - desktop only */}
      <div className="hidden lg:block">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={`/category/${productCategory.toLowerCase()}`}>{productCategory}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{productName}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Product title and price */}
      <div className="space-y-2">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm font-light text-muted-foreground mb-1">{productCategory}</p>
            <h1 className="text-2xl md:text-3xl font-light text-foreground">{productName}</h1>
          </div>
          <div className="text-right">
            <p className="text-xl font-light text-foreground">{productPrice}</p>
          </div>
        </div>
      </div>

      {/* Product details */}
      <div className="space-y-4 py-4 border-b border-border">
        <div className="space-y-2">
          <h3 className="text-sm font-light text-foreground">Description</h3>
          <p className="text-sm font-light text-muted-foreground">{productDescription}</p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-light text-foreground">Delivery</h3>
          <p className="text-sm font-light text-muted-foreground">Delivered within 3-5 business days across Pakistan. Major cities: 2-3 days.</p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-light text-foreground">Payment</h3>
          <p className="text-sm font-light text-muted-foreground">Cash on Delivery (COD) — pay in cash when you receive your order. No advance payment needed.</p>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-light text-foreground">Returns</h3>
          <p className="text-sm font-light text-muted-foreground">7-day return/exchange policy. Contact us on WhatsApp for returns.</p>
        </div>
      </div>

      {/* WhatsApp Order Button */}
      <div className="space-y-4">
        <a
          href={`https://wa.me/${whatsappNumber}?text=${message}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button
            className="w-full h-12 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-light rounded-none flex items-center justify-center gap-2"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Order on WhatsApp — Cash on Delivery
          </Button>
        </a>

        <p className="text-xs text-center text-muted-foreground">
          Click to chat with us on WhatsApp. Pay in cash when your order arrives 🇵🇰
        </p>
      </div>
    </div>
  );
};

export default ProductInfo;
