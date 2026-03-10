import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import ProductImageGallery from "../components/product/ProductImageGallery";
import ProductInfo from "../components/product/ProductInfo";
import ProductDescription from "../components/product/ProductDescription";
import ProductReviews from "../components/product/ProductReviews";
import ProductCarousel from "../components/content/ProductCarousel";
import WhatsAppButton from "../components/WhatsAppButton";
import MobileStickyBar from "../components/product/MobileStickyBar";
import SEOHead from "../components/SEOHead";
import { getProductById, formatPrice, type Product } from "@/lib/productStore";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";

const ProductDetail = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (productId) {
      getProductById(productId).then(setProduct);
    }
  }, [productId]);

  const productName = product?.name || "Product";
  const productPrice = formatPrice(product?.price) || "";
  const productCategory = product?.category || "Shop";
  const productImage = product?.image || "";

  const productJsonLd = product ? [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": product.name,
      "description": product.description || `Buy ${product.name} online in Pakistan at Gen Z Store. Cash on Delivery available.`,
      "image": product.image,
      "brand": { "@type": "Brand", "name": "Gen Z Store" },
      "offers": {
        "@type": "Offer",
        "price": product.price.replace(/[^0-9.]/g, ""),
        "priceCurrency": "PKR",
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "Gen Z Store" },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "PK" }
        }
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://genzstoree.lovable.app/" },
        { "@type": "ListItem", "position": 2, "name": productCategory, "item": `https://genzstoree.lovable.app/category/${productCategory.toLowerCase().replace(/\s+&\s+/g, "-").replace(/'/g, "")}` },
        { "@type": "ListItem", "position": 3, "name": product.name, "item": `https://genzstoree.lovable.app/product/${product.id}` }
      ]
    }
  ] : undefined;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={product ? `${productName} — Buy Online in Pakistan | Gen Z Store` : "Loading Product... | Gen Z Store"}
        description={product ? `Buy ${productName} at ${productPrice} online in Pakistan. ${product.description?.slice(0, 100) || `Shop ${productCategory} at Gen Z Store.`} Cash on Delivery across Pakistan.` : "Loading product details..."}
        keywords={product ? `buy ${productName} Pakistan, ${productName} price Pakistan, ${productCategory} online Pakistan, ${productName} Gen Z Store, COD Pakistan` : ""}
        canonical={`/product/${productId}`}
        ogType="product"
        ogImage={productImage || undefined}
        jsonLd={productJsonLd}
      />
      <Header />

      <main className="pt-6">
        <section className="w-full px-6">
          <div className="lg:hidden mb-6">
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
                    <Link to={`/category/${productCategory.toLowerCase().replace(/\s+&\s+/g, "-").replace(/'/g, "")}`}>{productCategory}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{productName}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <ProductImageGallery />
            <div className="lg:pl-12 mt-8 lg:mt-0 lg:sticky lg:top-6 lg:h-fit">
              <ProductInfo />
              <ProductDescription />
            </div>
          </div>
        </section>

        {productId && <ProductReviews productId={productId} />}

        <section className="w-full mt-16 lg:mt-24">
          <div className="mb-4 px-6">
            <h2 className="text-sm font-light text-foreground">You might also like</h2>
          </div>
          <ProductCarousel />
        </section>

        <section className="w-full">
          <div className="mb-4 px-6">
            <h2 className="text-sm font-light text-foreground">More trending products</h2>
          </div>
          <ProductCarousel />
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
      <MobileStickyBar />
    </div>
  );
};

export default ProductDetail;
