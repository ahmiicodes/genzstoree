import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Check, Sparkles, ArrowLeft, Send } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type Product, formatPrice } from "@/lib/productStore";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface OrderOptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
}

const OrderOptionDialog = ({ open, onOpenChange, product }: OrderOptionDialogProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<"choose" | "customize">("choose");
  const isFree = Number(product.price.replace(/[^0-9.]/g, "")) === 0;

  const [form, setForm] = useState({
    yourName: "",
    partnerName: "",
    song: "",
    letter: "",
    colorTheme: "",
    specialRequest: "",
    imageCount: "1",
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const goToOrderPage = () => {
    onOpenChange(false);
    navigate(`/order/digital?product=${product.id}`);
  };

  const handleNoCustomization = () => goToOrderPage();
  const handleCustomizeOrder = goToOrderPage;

  const handleBack = () => setStep("choose");

  const handleOpenChange = (val: boolean) => {
    if (!val) setStep("choose");
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 rounded-2xl border-border bg-card overflow-hidden max-h-[90vh] overflow-y-auto">
        {step === "choose" ? (
          <div className="p-6">
            <DialogTitle className="text-center text-xl font-black text-foreground mb-1">
              How would you like your website?
            </DialogTitle>
            <p className="text-center text-sm text-muted-foreground mb-6">
              Choose an option for <span className="font-bold text-foreground">{product.name}</span>
            </p>

            {/* No Customization */}
            <button
              onClick={handleNoCustomization}
              className="w-full text-left p-4 rounded-xl border-2 border-border hover:border-green-500/50 bg-card hover:bg-muted/30 transition-all duration-200 mb-3 group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/15 flex items-center justify-center flex-shrink-0 group-hover:bg-green-500/25 transition-colors">
                  <Check size={20} className="text-green-500" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">No Customization</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Get the exact same website as shown in the video — same design, colors, music & layout.
                  </p>
                </div>
              </div>
            </button>

            {/* With Customization */}
            <button
              onClick={() => setStep("customize")}
              className="w-full text-left p-4 rounded-xl border-2 border-border hover:border-primary/50 bg-card hover:bg-muted/30 transition-all duration-200 mb-6 group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/25 transition-colors">
                  <Sparkles size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">With Customization</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Personalize the website with your own names, photos, message, song, colors & more.
                  </p>
                </div>
              </div>
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <a
              href="mailto:Supportgenz@gmail.com"
              className="block text-center text-sm text-primary hover:underline font-medium"
            >
              Not sure? Email us at Supportgenz@gmail.com →
            </a>
          </div>
        ) : (
          <div className="p-6">
            <DialogTitle className="text-center text-lg font-black text-foreground mb-1">
              ✨ Customize Your Website
            </DialogTitle>
            <p className="text-center text-xs text-muted-foreground mb-5">
              Fill in what you need — cross out anything you don't want.
            </p>

            <div className="space-y-4">
              <div>
                <Label htmlFor="yourName" className="text-sm text-foreground/80">Your Name</Label>
                <Input id="yourName" value={form.yourName} onChange={e => handleChange("yourName", e.target.value)} placeholder="Enter your name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
              </div>
              <div>
                <Label htmlFor="partnerName" className="text-sm text-foreground/80">Partner Name</Label>
                <Input id="partnerName" value={form.partnerName} onChange={e => handleChange("partnerName", e.target.value)} placeholder="Enter partner's name" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
              </div>
              <div>
                <Label htmlFor="song" className="text-sm text-foreground/80">Song for the Background</Label>
                <Input id="song" value={form.song} onChange={e => handleChange("song", e.target.value)} placeholder="Song name or YouTube link" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
              </div>
              <div>
                <Label htmlFor="letter" className="text-sm text-foreground/80">Letter / Message in Your Wording</Label>
                <Textarea id="letter" value={form.letter} onChange={e => handleChange("letter", e.target.value)} placeholder="Write your personalized message or love letter..." className="mt-1.5 rounded-xl bg-muted/30 border-border/50 min-h-[80px]" />
              </div>
              <div>
                <Label htmlFor="colorTheme" className="text-sm text-foreground/80">Colour Theme</Label>
                <Input id="colorTheme" value={form.colorTheme} onChange={e => handleChange("colorTheme", e.target.value)} placeholder="e.g., Pink & Gold, Red & Black" className="mt-1.5 rounded-xl bg-muted/30 border-border/50 h-11" />
              </div>
              <div>
                <Label htmlFor="specialRequest" className="text-sm text-foreground/80">Special Request</Label>
                <Textarea id="specialRequest" value={form.specialRequest} onChange={e => handleChange("specialRequest", e.target.value)} placeholder="Any additional details or requests..." className="mt-1.5 rounded-xl bg-muted/30 border-border/50 min-h-[60px]" />
              </div>

              {/* Image Count */}
              <div>
                <Label className="text-sm text-foreground/80 flex items-center gap-2">
                  🖼️ Images <span className="text-xs text-muted-foreground">(send on WhatsApp)</span>
                </Label>
                <p className="text-xs text-muted-foreground mt-1 mb-2">Select how many images you'll send (max 8)</p>
                <div className="flex gap-2">
                  {["1","2","3","4","5","6","7","8"].map(n => (
                    <button
                      key={n}
                      onClick={() => handleChange("imageCount", n)}
                      className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors ${
                        form.imageCount === n
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted/50 text-foreground hover:bg-muted border border-border/50"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit */}
            <Button
              onClick={handleCustomizeOrder}
              className="w-full h-13 rounded-2xl font-black text-sm mt-6 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Send size={16} className="mr-2" />
              Continue to order
            </Button>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <a
              href="mailto:Supportgenz@gmail.com"
              className="block text-center text-sm text-primary hover:underline font-medium mb-2"
            >
              Too many options? Email Supportgenz@gmail.com →
            </a>

            <button
              onClick={handleBack}
              className="flex items-center justify-center gap-2 w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft size={14} />
              Back to options
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default OrderOptionDialog;
