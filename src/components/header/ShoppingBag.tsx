import { X, Minus, Plus, Trash2, ShoppingBag as BagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useCart, cartItemUnitPrice, cartItemKey } from "@/lib/cartStore";
import { formatPKR } from "@/lib/productStore";

const ShoppingBag = () => {
  const { items, updateQuantity, removeItem, subtotal, isOpen, setIsOpen } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 h-screen">
      <div className="absolute inset-0 bg-black/50 h-screen" onClick={() => setIsOpen(false)} />
      
      <div className="absolute right-0 top-0 h-screen w-full max-w-md bg-background border-l border-border animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <BagIcon size={18} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Shopping Bag</h2>
            <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-bold">
              {items.length}
            </span>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 text-foreground hover:text-muted-foreground transition-colors" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 flex flex-col">
          {items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 gap-4">
              <BagIcon size={48} className="text-muted-foreground/30" />
              <p className="text-muted-foreground text-sm text-center">
                Your bag is empty.<br />Start shopping to add items!
              </p>
              <Button asChild variant="outline" className="rounded-xl" onClick={() => setIsOpen(false)}>
                <Link to="/category/shop">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {items.map((item) => (
                  <div key={cartItemKey(item)} className="flex gap-3 p-3 rounded-xl bg-muted/30 border border-border/50">
                    <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-muted-foreground">No Image</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{item.category}</p>
                      <h3 className="text-sm font-medium text-foreground truncate">{item.name}</h3>
                      <p className="text-sm font-bold text-primary mt-1">{formatPKR(cartItemUnitPrice(item))} each</p>
                      {(item.bundle_tier ?? 1) > 1 && (
                        <p className="text-[10px] font-semibold text-primary">Buy {item.bundle_tier} bundle</p>
                      )}
                      {item.color && (
                        <p className="text-[10px] font-semibold text-foreground/70">Colour: {item.color}</p>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-border rounded-lg overflow-hidden">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1, item.bundle_tier, item.color)} className="p-1.5 hover:bg-muted/50 transition-colors" aria-label="Decrease">
                            <Minus size={12} />
                          </button>
                          <span className="px-3 text-xs font-semibold min-w-[28px] text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1, item.bundle_tier, item.color)} className="p-1.5 hover:bg-muted/50 transition-colors" aria-label="Increase">
                            <Plus size={12} />
                          </button>
                        </div>
                        <button onClick={() => removeItem(item.id, item.bundle_tier, item.color)} className="p-1.5 text-destructive/60 hover:text-destructive transition-colors" aria-label="Remove">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Footer */}
              <div className="border-t border-border p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="text-lg font-bold text-foreground">{formatPKR(subtotal)}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">💵 Cash on Delivery — Pay in cash when you receive. Delivery across Pakistan in 3–5 days.</p>
                
                <Button asChild className="w-full h-12 rounded-xl bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white font-bold text-sm shadow-[0_4px_20px_hsl(142_70%_45%/0.4)]" onClick={() => setIsOpen(false)}>
                  <Link to="/checkout">
                    Proceed to Checkout — {formatPKR(subtotal)}
                  </Link>
                </Button>
                
                <Button variant="outline" className="w-full rounded-xl" onClick={() => setIsOpen(false)} asChild>
                  <Link to="/category/shop">Continue Shopping</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShoppingBag;
