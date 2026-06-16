import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    // Simulate subscription
    setTimeout(() => {
      toast({ title: "Subscribed! 🎉", description: "You'll receive our latest deals & offers." });
      setEmail("");
      setLoading(false);
    }, 800);
  };

  return (
    <section className="py-16 px-6">
      <div className="container mx-auto">
        <div
          className="relative rounded-3xl overflow-hidden p-8 md:p-12 text-center"
          style={{ background: `linear-gradient(135deg, hsl(var(--secondary)), hsl(var(--secondary)) 60%, hsl(var(--primary) / 0.3))` }}
        >
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative z-10 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-secondary-foreground mb-2">
              Get Exclusive Deals
            </h2>
            <p className="text-secondary-foreground/70 text-sm mb-6">
              Subscribe to get notified about new arrivals, flash sales & exclusive discounts.
            </p>
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm mx-auto">
              <Input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 rounded-xl bg-background/10 border-secondary-foreground/20 text-secondary-foreground placeholder:text-secondary-foreground/40"
              />
              <Button type="submit" disabled={loading} aria-label="Subscribe to newsletter" className="rounded-xl px-5">
                <Send size={16} />
              </Button>
            </form>
            <p className="text-[10px] text-secondary-foreground/40 mt-3">
              No spam, unsubscribe anytime. We respect your privacy.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
