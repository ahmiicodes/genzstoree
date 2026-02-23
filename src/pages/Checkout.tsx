import { useState } from "react";
import { Minus, Plus, Check } from "lucide-react";
import CheckoutHeader from "../components/header/CheckoutHeader";
import Footer from "../components/footer/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Checkout = () => {
  const [customerDetails, setCustomerDetails] = useState({
    fullName: "",
    phone: "",
    email: "",
  });
  const [shippingAddress, setShippingAddress] = useState({
    address: "",
    city: "",
    area: "",
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);

  const [cartItems, setCartItems] = useState([
    {
      id: 1,
      name: "Sample Product",
      price: "Rs. 2,450",
      quantity: 1,
      image: "",
    },
  ]);

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCartItems(items => items.filter(item => item.id !== id));
    } else {
      setCartItems(items =>
        items.map(item =>
          item.id === id ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const subtotal = cartItems.reduce((sum, item) => {
    const price = parseFloat(item.price.replace('Rs. ', '').replace(',', ''));
    return sum + (price * item.quantity);
  }, 0);

  const total = subtotal;

  const handleCustomerDetailsChange = (field: string, value: string) => {
    setCustomerDetails(prev => ({ ...prev, [field]: value }));
  };

  const handleShippingAddressChange = (field: string, value: string) => {
    setShippingAddress(prev => ({ ...prev, [field]: value }));
  };

  const handleCompleteOrder = async () => {
    setIsProcessing(true);

    const orderMessage = encodeURIComponent(
      `New Order from Gen Z Store!\n\n` +
      `Customer: ${customerDetails.fullName}\n` +
      `Phone: ${customerDetails.phone}\n` +
      `Address: ${shippingAddress.address}, ${shippingAddress.area}, ${shippingAddress.city}\n\n` +
      `Items:\n${cartItems.map(item => `- ${item.name} x${item.quantity} (${item.price})`).join('\n')}\n\n` +
      `Total: Rs. ${total.toLocaleString()}\n` +
      `Payment: Cash on Delivery`
    );

    window.open(`https://wa.me/923000000000?text=${orderMessage}`, '_blank');

    setIsProcessing(false);
    setOrderComplete(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <CheckoutHeader />

      <main className="pt-6 pb-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Order Summary */}
            <div className="lg:col-span-1 lg:order-2">
              <div className="bg-muted/20 p-8 rounded-none sticky top-6">
                <h2 className="text-lg font-light text-foreground mb-6">Order Summary</h2>

                <div className="space-y-6">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-20 h-20 bg-muted rounded-none overflow-hidden">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No Image</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-light text-foreground">{item.name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                          <Button variant="outline" size="sm" onClick={() => updateQuantity(item.id, item.quantity - 1)} className="h-8 w-8 p-0 rounded-none border-muted-foreground/20">
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="text-sm font-medium text-foreground min-w-[2ch] text-center">{item.quantity}</span>
                          <Button variant="outline" size="sm" onClick={() => updateQuantity(item.id, item.quantity + 1)} className="h-8 w-8 p-0 rounded-none border-muted-foreground/20">
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="text-foreground font-medium">{item.price}</div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-muted-foreground/20 mt-6 pt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">Rs. {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-foreground">Included</span>
                  </div>
                  <div className="flex justify-between text-lg font-medium border-t border-muted-foreground/20 pt-3 mt-3">
                    <span className="text-foreground">Total</span>
                    <span className="text-foreground">Rs. {total.toLocaleString()}</span>
                  </div>
                  <div className="mt-3 p-3 bg-gold/10 border border-gold/20 rounded">
                    <p className="text-xs text-gold font-medium">💳 Cash on Delivery</p>
                    <p className="text-xs text-muted-foreground mt-1">Pay when you receive your order</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Details */}
            <div className="lg:col-span-2 lg:order-1 space-y-8">
              {!orderComplete ? (
                <>
                  <div className="bg-muted/20 p-8 rounded-none">
                    <h2 className="text-lg font-light text-foreground mb-6">Customer Details</h2>

                    <div className="space-y-6">
                      <div>
                        <Label htmlFor="fullName" className="text-sm font-light text-foreground">Full Name *</Label>
                        <Input id="fullName" type="text" value={customerDetails.fullName} onChange={(e) => handleCustomerDetailsChange("fullName", e.target.value)} className="mt-2 rounded-none" placeholder="Enter your full name" />
                      </div>

                      <div>
                        <Label htmlFor="phone" className="text-sm font-light text-foreground">Phone Number (WhatsApp) *</Label>
                        <Input id="phone" type="tel" value={customerDetails.phone} onChange={(e) => handleCustomerDetailsChange("phone", e.target.value)} className="mt-2 rounded-none" placeholder="+92 3XX XXXXXXX" />
                      </div>

                      <div>
                        <Label htmlFor="email" className="text-sm font-light text-foreground">Email (Optional)</Label>
                        <Input id="email" type="email" value={customerDetails.email} onChange={(e) => handleCustomerDetailsChange("email", e.target.value)} className="mt-2 rounded-none" placeholder="Enter your email" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-muted/20 p-8 rounded-none">
                    <h2 className="text-lg font-light text-foreground mb-6">Delivery Address</h2>

                    <div className="space-y-6">
                      <div>
                        <Label htmlFor="address" className="text-sm font-light text-foreground">Full Address *</Label>
                        <Input id="address" type="text" value={shippingAddress.address} onChange={(e) => handleShippingAddressChange("address", e.target.value)} className="mt-2 rounded-none" placeholder="House #, Street, Sector/Block" />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="city" className="text-sm font-light text-foreground">City *</Label>
                          <Input id="city" type="text" value={shippingAddress.city} onChange={(e) => handleShippingAddressChange("city", e.target.value)} className="mt-2 rounded-none" placeholder="e.g. Lahore" />
                        </div>
                        <div>
                          <Label htmlFor="area" className="text-sm font-light text-foreground">Area / Town</Label>
                          <Input id="area" type="text" value={shippingAddress.area} onChange={(e) => handleShippingAddressChange("area", e.target.value)} className="mt-2 rounded-none" placeholder="e.g. Gulberg" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-muted/20 p-8 rounded-none">
                    <h2 className="text-lg font-light text-foreground mb-6">Payment Method</h2>
                    <div className="p-4 border border-gold/30 rounded bg-gold/5">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 bg-gold rounded-full" />
                        <span className="text-foreground font-light">Cash on Delivery (COD)</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-2 ml-6">Pay the delivery person in cash when you receive your order. Available across all of Pakistan.</p>
                    </div>

                    <Button
                      onClick={handleCompleteOrder}
                      disabled={isProcessing || !customerDetails.fullName || !customerDetails.phone || !shippingAddress.address || !shippingAddress.city}
                      className="w-full rounded-none h-12 text-base mt-6 bg-[hsl(142,70%,45%)] hover:bg-[hsl(142,70%,40%)] text-white"
                    >
                      {isProcessing ? "Processing..." : `Confirm Order via WhatsApp — Rs. ${total.toLocaleString()}`}
                    </Button>
                    <p className="text-xs text-center text-muted-foreground mt-3">Your order will be confirmed on WhatsApp</p>
                  </div>
                </>
              ) : (
                <div className="bg-muted/20 p-12 rounded-none text-center">
                  <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <Check className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-light text-foreground mb-2">Order Sent!</h3>
                  <p className="text-muted-foreground mb-4">Your order has been sent to our WhatsApp. We'll confirm it shortly and ship within 24 hours.</p>
                  <p className="text-sm text-muted-foreground">Payment: Cash on Delivery — Pay when you receive your parcel 🇵🇰</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
