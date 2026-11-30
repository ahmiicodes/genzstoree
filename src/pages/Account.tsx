import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LogOut, User as UserIcon } from "lucide-react";
import SEOHead from "@/components/SEOHead";

const schema = z.object({
  full_name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
});

const Account = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, loading, signOut } = useAuth();
  const [profile, setProfile] = useState({ full_name: "", phone: "", address: "", city: "" });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await (supabase.from("profiles") as any)
        .select("full_name, phone, address, city")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) setProfile({
        full_name: data.full_name || "",
        phone: data.phone || "",
        address: data.address || "",
        city: data.city || "",
      });
      setLoadingProfile(false);
    })();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const parsed = schema.safeParse(profile);
    if (!parsed.success) {
      toast({ title: "Invalid input", description: parsed.error.issues[0].message, variant: "destructive" });
      return;
    }
    setSaving(true);
    const { error } = await (supabase.from("profiles") as any)
      .upsert({ user_id: user.id, ...parsed.data }, { onConflict: "user_id" });
    setSaving(false);
    if (error) {
      toast({ title: "Could not save", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Profile saved" });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (loading || loadingProfile || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <SEOHead title="My Account | Gen Z Storee" description="Manage your Gen Z Storee account and orders." noindex />
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead title="My Account | Gen Z Storee" description="Manage your Gen Z Storee account and orders." noindex />
      <Header />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-light">My Account</h1>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut} className="rounded-none">
            <LogOut className="w-4 h-4 mr-2" /> Sign out
          </Button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 border border-border p-6">
          <h2 className="text-sm uppercase tracking-widest text-muted-foreground">Profile details</h2>
          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input id="full_name" value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} required className="rounded-none" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone <span className="text-xs text-muted-foreground">(for order updates)</span></Label>
            <Input id="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="03XX XXXXXXX" className="rounded-none" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input id="city" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="rounded-none" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea id="address" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} rows={3} className="rounded-none" />
          </div>
          <Button type="submit" className="rounded-none font-light" disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save changes"}
          </Button>
        </form>
      </main>
      <Footer />
    </div>
  );
};

export default Account;
