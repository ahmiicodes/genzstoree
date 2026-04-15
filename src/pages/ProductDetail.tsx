import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import ProductImageGallery from "../components/product/ProductImageGallery";
import ProductInfo from "../components/product/ProductInfo";
import ProductReviews from "../components/product/ProductReviews";
import ProductCarousel from "../components/content/ProductCarousel";
import WhatsAppButton from "../components/WhatsAppButton";
import MobileStickyBar from "../components/product/MobileStickyBar";
import SEOHead from "../components/SEOHead";
import DigitalGiftDetail from "./DigitalGiftDetail";
import {
  getProductById,
  getProductReviewStats,
  formatPrice,
  type Product,
  type ProductReviewStats,
} from "@/lib/productStore";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@/components/ui/breadcrumb";

const categorySlugMap: Record<string, string> = {
  "Trending Collection": "trending-collection",
  "Women's Unstitched": "womens-unstitched",
  "Women's Stitched": "womens-stitched",
  "Men's Clothing": "mens-clothing",
  "Kids & Baby": "kids-baby",
  "Perfumes": "perfumes",
  "Jewellery": "jewellery",
  "Home & Gifts": "home-gifts",
  "Electronics": "electronics",
  "Beauty & Health": "beauty-health",
  "Mobile Accessories": "mobile-accessories",
  "Bags & Clutches": "bags-clutches",
  "Digital Gifts": "digital-gifts",
  "Shop": "shop",
};

const getCategorySlug = (category: string) =>
  categorySlugMap[category] ??
  category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const ProductDetail = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviewStats, setReviewStats] = useState<ProductReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);

    const loadProductPageData = async () => {
      if (!productId) {
        setProduct(null);
        setReviewStats(null);
        setIsLoading(false);
        return;
      }

      const [productData, stats] = await Promise.all([
        getProductById(productId),
        getProductReviewStats(productId),
      ]);

      if (!isActive) return;

      setProduct(productData);
      setReviewStats(stats);
      setIsLoading(false);
    };

    loadProductPageData();

    return () => {
      isActive = false;
    };
  }, [productId]);

  // If product is Digital Gifts, render the dedicated page
  if (!isLoading && product?.category === "Digital Gifts") {
    return <DigitalGiftDetail />;
  }

  const productName = product?.name || "Product";
  const productPrice = formatPrice(product?.price) || "";
  const productCategory = product?.category || "Shop";
  const productImage = product?.image || "";
  const productCategorySlug = getCategorySlug(productCategory);

  const salePrice = product?.price?.replace(/[^0-9]/g, "") || "";
  const originalPrice = product?.original_price?.replace(/[^0-9]/g, "") || "";
  const allImages = product ? [product.image, ...(product.images || [])].filter(Boolean) : [];

  const productJsonLd = product ? [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": product.name,
      "description": product.description || `Buy ${product.name} online in Pakistan at Gen Z Store. Cash on Delivery available.`,
      "image": allImages.length > 0 ? allImages : product.image,
      "sku": product.id,
      "brand": { "@type": "Brand", "name": "Gen Z Store" },
      "category": product.category,
      ...(reviewStats && reviewStats.reviewCount > 0 ? {
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": reviewStats.averageRating,
          "reviewCount": reviewStats.reviewCount,
          "bestRating": 5,
          "worstRating": 1,
        }
      } : {}),
      ...(product.discount_percent && originalPrice ? {
        "offers": {
          "@type": "Offer",
          "price": salePrice,
          "priceCurrency": "PKR",
          "availability": "https://schema.org/InStock",
          "priceValidUntil": new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
          "seller": { "@type": "Organization", "name": "Gen Z Store" },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "PK",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 7
          },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "PKR" },
            "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "PK" },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" },
              "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
            }
          }
        }
      } : {
        "offers": {
          "@type": "Offer",
          "price": salePrice,
          "priceCurrency": "PKR",
          "availability": "https://schema.org/InStock",
          "seller": { "@type": "Organization", "name": "Gen Z Store" },
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "PK",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 7
          },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "PKR" },
            "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "PK" },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" },
              "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
            }
          }
        }
      })
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.genzstoree.site/" },
        { "@type": "ListItem", "position": 2, "name": productCategory, "item": `https://www.genzstoree.site/category/${productCategorySlug}` },
        { "@type": "ListItem", "position": 3, "name": product.name, "item": `https://www.genzstoree.site/product/${product.id}` }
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

      <main className="pt-4 pb-24 lg:pb-12">
        {/* Breadcrumb - mobile */}
        <section className="w-full px-4 md:px-8 lg:px-12">
          <div className="lg:hidden mb-4">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/" className="text-muted-foreground hover:text-foreground">Home</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to={`/category/${productCategorySlug}`} className="text-muted-foreground hover:text-foreground">{productCategory}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-foreground font-medium">{productName}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Product layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12">
            {/* Image gallery */}
            <div className="w-full">
              <ProductImageGallery />
            </div>

            {/* Product info - sticky on desktop */}
            <div className="lg:sticky lg:top-6 lg:h-fit lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto lg:pr-2 scrollbar-hide">
              <ProductInfo />
            </div>
          </div>
        </section>

        {/* Reviews */}
        {productId && (
          <section className="w-full mt-12 lg:mt-20 px-4 md:px-8 lg:px-12">
            <ProductReviews productId={productId} />
          </section>
        )}

        {/* Related products from same category */}
        <section className="w-full mt-12 lg:mt-20">
          <div className="mb-4 px-4 md:px-8 lg:px-12">
            <h2 className="text-lg font-bold text-foreground">More in {productCategory}</h2>
            <p className="text-sm text-muted-foreground mt-1">Similar products you might love</p>
          </div>
          <ProductCarousel
            title={`More in ${productCategory}`}
            filterCategory={productCategory}
            excludeProductId={productId}
            viewAllLink={`/category/${productCategorySlug}`}
          />
        </section>

        <section className="w-full mt-8">
          <div className="mb-4 px-4 md:px-8 lg:px-12">
            <h2 className="text-lg font-bold text-foreground">Trending Now</h2>
            <p className="text-sm text-muted-foreground mt-1">Best selling products across Pakistan</p>
          </div>
          <ProductCarousel excludeProductId={productId} />
        </section>
      </main>

      <Footer />
      <WhatsAppButton />
      <MobileStickyBar />
    </div>
  );
};

export default ProductDetail;
