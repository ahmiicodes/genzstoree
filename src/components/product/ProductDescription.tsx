import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getProductById, type Product } from "@/lib/productStore";

const ProductDescription = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);

  useEffect(() => {
    if (productId) getProductById(productId).then(setProduct);
  }, [productId]);

  return (
    <div className="space-y-0 mt-8 border-t border-border">
      {/* Description */}
      <div className="border-b border-border">
        <Button variant="ghost" onClick={() => setIsDescriptionOpen(!isDescriptionOpen)} className="w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none">
          <span>Description</span>
          {isDescriptionOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
        {isDescriptionOpen && (
          <div className="pb-6">
            <p className="text-sm font-light text-muted-foreground leading-relaxed">
              {product?.description || "Premium quality product with excellent craftsmanship and design."}
            </p>
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="border-b border-border">
        <Button variant="ghost" onClick={() => setIsDetailsOpen(!isDetailsOpen)} className="w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none">
          <span>Product Details</span>
          {isDetailsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
        {isDetailsOpen && (
          <div className="pb-6 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm font-light text-muted-foreground">Category</span>
              <span className="text-sm font-light text-foreground">{product?.category || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-light text-muted-foreground">Condition</span>
              <span className="text-sm font-light text-foreground">Brand New</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-light text-muted-foreground">Availability</span>
              <span className="text-sm font-light text-gold">In Stock</span>
            </div>
          </div>
        )}
      </div>

      {/* Delivery & Returns */}
      <div className="border-b border-border lg:mb-16">
        <Button variant="ghost" onClick={() => setIsDeliveryOpen(!isDeliveryOpen)} className="w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none">
          <span>Delivery & Returns</span>
          {isDeliveryOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
        {isDeliveryOpen && (
          <div className="pb-6 space-y-2">
            <p className="text-sm font-light text-muted-foreground">• Delivery within 3-5 business days across Pakistan</p>
            <p className="text-sm font-light text-muted-foreground">• Cash on Delivery (COD) available</p>
            <p className="text-sm font-light text-muted-foreground">• Easy returns within 7 days</p>
            <p className="text-sm font-light text-muted-foreground">• Order via WhatsApp for instant confirmation</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDescription;
