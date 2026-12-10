import { useState, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import ProductImageGallery from "../components/product/ProductImageGallery";
import ProductInfo from "../components/product/ProductInfo";
import ProductReviews from "../components/product/ProductReviews";
import ProductCarousel from "../components/content/ProductCarousel";
import MobileStickyBar from "../components/product/MobileStickyBar";
import SEOHead from "../components/SEOHead";
import DigitalGiftDetail from "./DigitalGiftDetail";
import NotFound from "./NotFound";
import { categorySlug } from "@/lib/categoryMap";
import {
  getProductBySlugOrId,
  getProductReviewStats,
  formatPKR,
  parsePriceToNumber,
  productSlug,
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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const ProductDetail = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviewStats, setReviewStats] = useState<ProductReviewStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Bundle tier is owned here so ProductInfo and MobileStickyBar add the
  // same tier to the cart.
  const [bundleTier, setBundleTier] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    let isActive = true;
    setIsLoading(true);
    setBundleTier(1);

    const loadProductPageData = async () => {
      if (!productId) {
        setProduct(null);
        setReviewStats(null);
        setIsLoading(false);
        return;
      }

      // Slug-or-UUID: old /product/<UUID> links keep working.
      const productData = await getProductBySlugOrId(productId);
      // Review stats are keyed by the product UUID, not the slug.
      const stats = productData ? await getProductReviewStats(productData.id) : null;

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

  // While the product is still loading, show a neutral loading state — never
  // the physical layout. (A digital gift used to flash the physical
  // "Order Now — Cash on Delivery" format for a second before swapping.)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  // A missing product is a real 404, not a fake generic page.
  if (!isLoading && !product) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Product Not Found | Gen Z Storee" description="This product is no longer available at Gen Z Storee. Browse our live catalogue instead." noindex />
        <Header />
        <main className="flex min-h-[60vh] items-center justify-center px-4">
          <div className="text-center space-y-4">
            <h1 className="text-6xl font-light text-foreground">404</h1>
            <p className="text-xl text-muted-foreground">This product doesn't exist</p>
            <p className="text-sm text-muted-foreground">It may have been removed or the link is wrong.</p>
            <Link to="/" className="inline-block mt-4 bg-gold text-primary-foreground px-6 py-3 text-sm font-medium tracking-wider uppercase hover:bg-gold-dark transition-all duration-500">
              Back to Gen Z Store
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Old /product/<UUID> links redirect to the canonical slug URL.
  if (product?.slug && productId && productId !== product.slug && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId)) {
    return <Navigate to={`/product/${product.slug}`} replace />;
  }

  const productName = product?.name || "Product";
  const productPrice = product ? formatPKR(product.price) : "";
  // Meta title/description: per-product SEO fields when set (Phase 2A,
  // seeded from the keyword map), otherwise the existing templates.
  const productTitle = product?.meta_title?.trim()
    ? product.meta_title.trim()
    : `${productName} — Buy Online in Pakistan | Gen Z Storee`;
  // Meta description: one line, under 155 characters so Google does not truncate it.
  const productDescription = product?.meta_description?.trim()
    ? product.meta_description.trim().slice(0, 155)
    : product
      ? `Buy ${productName} in Pakistan at ${productPrice}. Cash on Delivery, delivery in 3–5 days, 7-day returns.`.slice(0, 155)
      : "Shop online at Gen Z Storee. Cash on Delivery across Pakistan, delivery in 3–5 days, 7-day returns.";
  // FAQ pairs: only well-formed ones (mapRow normalises them already).
  const productFaq = product?.faq && product.faq.length > 0 ? product.faq : null;
  const productCategory = product?.category || "Shop";
  const productImage = product?.image || "";
  const productCategorySlug = categorySlug(productCategory);
  // Canonical slug URL; falls back to the UUID for legacy products.
  const productSlugValue = product ? (product.slug || productSlug(product.name) || product.id) : "";
  const canonicalPath = product ? `/product/${productSlugValue}` : `/product/${productId}`;

  const salePrice = product ? parsePriceToNumber(product.price) : 0;
  const allImages = product ? [product.image, ...(product.images || [])].filter(Boolean) : [];

  const offerJsonLd = {
    "@type": "Offer",
    "price": salePrice,
    "priceCurrency": "PKR",
    // Availability follows real stock, not a hardcoded InStock: a sold-out
    // product must not tell Google (or an AI answer engine) it is buyable.
    "availability": product && product.stock !== null && product.stock <= 0
      ? "https://schema.org/OutOfStock"
      : "https://schema.org/InStock",
    "priceValidUntil": new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
    "seller": { "@type": "Organization", "name": "Gen Z Storee" },
    "areaServed": { "@type": "Country", "name": "Pakistan" },
    "paymentMethod": "Cash on Delivery",
    "hasMerchantReturnPolicy": {
      "@type": "MerchantReturnPolicy",
      "applicableCountry": "PK",
      "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
      "merchantReturnDays": 7
    },
    "shippingDetails": {
      "@type": "OfferShippingDetails",
      // shippingRate 0 = built-in free delivery: delivery + COD charges are
      // included in the listed price, no separate charge at checkout.
      "shippingRate": { "@type": "MonetaryAmount", "value": "0", "currency": "PKR" },
      "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "PK" },
      "deliveryTime": {
        "@type": "ShippingDeliveryTime",
        "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY" },
        "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 3, "unitCode": "DAY" }
      }
    }
  };

  const productJsonLd = product ? [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `https://www.genzstoree.site${canonicalPath}#product`,
      "name": product.name,
      "description": product.description || `Buy ${product.name} in Pakistan at Gen Z Storee. Cash on Delivery, delivery in 3–5 days across Pakistan.`,
      "image": allImages.length > 0 ? allImages : product.image,
      "sku": product.markaz_serial || product.id,
      "brand": { "@type": "Brand", "name": "Gen Z Storee" },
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
      "offers": offerJsonLd,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.genzstoree.site/" },
        { "@type": "ListItem", "position": 2, "name": productCategory, "item": `https://www.genzstoree.site/category/${productCategorySlug}` },
        { "@type": "ListItem", "position": 3, "name": product.name, "item": `https://www.genzstoree.site${canonicalPath}` }
      ]
    },
    // FAQPage — only when the product has real FAQ pairs (Phase 2A). The
    // same questions are shown visibly on the page below, as Google requires
    // FAQ schema content to be visible to the user.
    ...(productFaq ? [{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `https://www.genzstoree.site${canonicalPath}#faq`,
      "mainEntity": productFaq.map((f) => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": { "@type": "Answer", "text": f.answer },
      })),
    }] : []),
    // HowTo — how to order this product. Same steps for every physical
    // product (add to cart, check out, pay cash on delivery); the wording
    // matches the store's own checkout copy, nothing is invented.
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "@id": `https://www.genzstoree.site${canonicalPath}#how-to-order`,
      "name": `How to order ${product.name} at Gen Z Storee`,
      "description": `Order ${product.name} online in Pakistan with Cash on Delivery. Delivery in 3–5 days, 7-day returns.`,
      "totalTime": "PT5M",
      "step": [
        { "@type": "HowToStep", "position": 1, "name": "Add to cart", "text": `Add ${product.name} to your cart on the Gen Z Storee website.` },
        { "@type": "HowToStep", "position": 2, "name": "Check out", "text": "Check out with your name, delivery address and phone number. No online payment is needed." },
        { "@type": "HowToStep", "position": 3, "name": "Pay on delivery", "text": "Pay in cash when your order arrives. Delivery takes 3–5 days across Pakistan." },
      ],
    },
  ] : undefined;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={product ? productTitle : "Gen Z Storee — Shop Online in Pakistan | Cash on Delivery"}
        description={productDescription}
        keywords={product ? `buy ${productName} in Pakistan, ${productName} price in Pakistan, ${productCategory} Pakistan, ${productName} Gen Z Storee, Cash on Delivery` : ""}
        canonical={canonicalPath}
        ogType="product"
        ogImage={productImage || undefined}
        ogImageAlt={product?.image_alt?.trim() || undefined}
        productPrice={product ? salePrice : undefined}
        productCurrency="PKR"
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
              <ProductInfo bundleTier={bundleTier} onBundleTierChange={setBundleTier} />
            </div>
          </div>
        </section>

        {/* Reviews */}
        {product?.id && (
          <section className="w-full mt-12 lg:mt-20 px-4 md:px-8 lg:px-12">
            <ProductReviews productId={product.id} />
          </section>
        )}

        {/* Product FAQ — shown only when the product has FAQ pairs (Phase 2A).
            The same questions feed the FAQPage JSON-LD above. */}
        {productFaq && (
          <section className="w-full mt-12 lg:mt-20 px-4 md:px-8 lg:px-12">
            <h2 className="text-lg font-bold text-foreground">Frequently asked questions</h2>
            <p className="text-sm text-muted-foreground mt-1">About the {productName}</p>
            <Accordion type="single" collapsible className="mt-4 max-w-3xl">
              {productFaq.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left text-sm font-medium">{f.question}</AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">{f.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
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
            excludeProductId={product?.id}
            viewAllLink={`/category/${productCategorySlug}`}
          />
        </section>

        <section className="w-full mt-8">
          <div className="mb-4 px-4 md:px-8 lg:px-12">
            <h2 className="text-lg font-bold text-foreground">Trending Now</h2>
            <p className="text-sm text-muted-foreground mt-1">Best selling products across Pakistan</p>
          </div>
          <ProductCarousel excludeProductId={product?.id} />
        </section>
      </main>

      <Footer />
      <MobileStickyBar bundleTier={bundleTier} />
    </div>
  );
};

export default ProductDetail;
