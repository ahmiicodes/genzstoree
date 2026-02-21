import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { verifyPin } from "@/lib/productStore";

const AdminLogin = () => {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyPin(pin)) {
      sessionStorage.setItem("ahmiicart_admin", "true");
      navigate("/admin/dashboard");
    } else {
      setError("Incorrect PIN. Try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-light text-foreground">Ahmiicart Admin</h1>
          <p className="text-sm text-muted-foreground">Enter your PIN to continue</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            type="password"
            placeholder="Enter PIN"
            value={pin}
            onChange={(e) => { setPin(e.target.value); setError(""); }}
            className="text-center text-lg tracking-widest rounded-none"
            maxLength={10}
          />
          {error && <p className="text-sm text-destructive text-center">{error}</p>}
          <Button type="submit" className="w-full rounded-none h-11 font-light">
            Login
          </Button>
        </form>
        <p className="text-xs text-center text-muted-foreground">Default PIN: 1234</p>
      </div>
    </div>
  );
};

export default AdminLogin;
