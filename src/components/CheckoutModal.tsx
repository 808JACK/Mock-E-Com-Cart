import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { apiService } from "@/services/api";
import { toast } from "sonner";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (customerData: { name: string; email: string }) => void;
  onAuthRequired?: () => void;
}

export const CheckoutModal = ({ open, onClose, onSuccess, onAuthRequired }: CheckoutModalProps) => {
  const { totalPrice } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Pre-fill form with user data if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setName(user.username);
      setEmail(user.email);
    }
  }, [isAuthenticated, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check authentication first
    const token = apiService.getAuthToken();
    if (!token || !isAuthenticated) {
      toast.error("Please login to complete checkout");
      onAuthRequired?.();
      onClose();
      return;
    }
    
    if (!name || !email) {
      toast.error("Please fill in all fields");
      return;
    }
    
    if (!email.includes("@")) {
      toast.error("Please enter a valid email");
      return;
    }

    onSuccess({ name, email });
    setName("");
    setEmail("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Checkout</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="pt-4 space-y-2">
            <div className="flex justify-between text-lg font-bold">
              <span>Total Amount:</span>
              <span className="text-primary">${totalPrice.toFixed(2)}</span>
            </div>
          </div>
          
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
            Complete Purchase
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
