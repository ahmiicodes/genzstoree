import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import { getProductBySlugOrId, type Product } from "@/lib/productStore";

const ProductDescription = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(true);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false);

  useEffect(() => {
    if (productId) getProductBySlugOrId(productId).then(setProduct);
  }, [productId]);

  const AccordionItem = ({
    title,
    isOpen,
    onToggle,
    children,
  }: {
    title: string;
    isOpen: boolean;
    onToggle: () => void;
    children: React.ReactNode;
  }) => (
    <div className="border-b border-border/60">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-5 text-left group"
      >
        <span className="text-base font-bold text-foreground group-hover:text-primary transition-colors tracking-tight">
          {title}
        </span>
        <div className="p-1.5 rounded-full bg-muted/50 group-hover:bg-primary/10 transition-colors">
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          )}
        </div>
      </button>
      {isOpen && (
        <div className="pb-6">
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div className="mt-8 border-t border-border/60">
      <AccordionItem
        title="Description"
        isOpen={isDescriptionOpen}
        onToggle={() => setIsDescriptionOpen(!isDescriptionOpen)}
      >
        <p className="text-base text-foreground/90 leading-loose font-medium">
          {product?.description || "Premium quality product with excellent craftsmanship and design."}
        </p>
      </AccordionItem>

      <AccordionItem
        title="Product Details"
        isOpen={isDetailsOpen}
        onToggle={() => setIsDetailsOpen(!isDetailsOpen)}
      >
        <div className="space-y-4">
          <div className="flex justify-between items-center py-1">
            <span className="text-sm font-medium text-muted-foreground">Category</span>
            <span className="text-sm font-bold text-foreground">{product?.category || "—"}</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-sm font-medium text-muted-foreground">Condition</span>
            <span className="text-sm font-bold text-foreground">Brand New</span>
          </div>
          <div className="flex justify-between items-center py-1">
            <span className="text-sm font-medium text-muted-foreground">Availability</span>
            <span className="text-sm font-bold text-primary">In Stock ✓</span>
          </div>
        </div>
      </AccordionItem>

      <AccordionItem
        title="Delivery & Returns"
        isOpen={isDeliveryOpen}
        onToggle={() => setIsDeliveryOpen(!isDeliveryOpen)}
      >
        <div className="space-y-3.5">
          <p className="text-sm text-foreground/90 font-medium flex items-start gap-3">
            <span className="text-lg mt-0">🚚</span>
            Free delivery — delivery and COD charges included in the listed price. No separate delivery charge at checkout.
          </p>
          <p className="text-sm text-foreground/90 font-medium flex items-start gap-3">
            <span className="text-lg mt-0">🚚</span>
            Delivery within 3–5 business days across Pakistan
          </p>
          <p className="text-sm text-foreground/90 font-medium flex items-start gap-3">
            <span className="text-lg mt-0">💵</span>
            Cash on Delivery — pay in cash when your order arrives. No advance payment.
          </p>
          <p className="text-sm text-foreground/90 font-medium flex items-start gap-3">
            <span className="text-lg mt-0">🔄</span>
            Easy returns within 7 days
          </p>
          <p className="text-sm text-foreground/90 font-medium flex items-start gap-3">
            <span className="text-lg mt-0">📧</span>
            Order confirmation by phone/email after checkout. Delivery across Pakistan only.
          </p>
        </div>
      </AccordionItem>
    </div>
  );
};

export default ProductDescription;
