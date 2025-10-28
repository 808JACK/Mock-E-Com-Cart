import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface ReceiptModalProps {
  open: boolean;
  onClose: () => void;
  customerData: { name: string; email: string } | null;
  cartItems: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  timestamp: string;
  orderId?: string;
}

export const ReceiptModal = ({ 
  open, 
  onClose, 
  customerData, 
  cartItems, 
  total, 
  timestamp,
  orderId 
}: ReceiptModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-col items-center gap-2">
            <CheckCircle2 className="h-12 w-12 text-accent" />
            <DialogTitle>Order Confirmed!</DialogTitle>
          </div>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="text-center space-y-1">
            <div className="text-sm text-muted-foreground">{timestamp}</div>
            {orderId && (
              <div className="text-xs font-mono bg-muted px-2 py-1 rounded">
                Order ID: {orderId.slice(0, 8)}...
              </div>
            )}
          </div>
          
          <Separator />
          
          <div className="space-y-2">
            <h4 className="font-semibold">Customer Details</h4>
            <div className="text-sm space-y-1">
              <p><span className="text-muted-foreground">Name:</span> {customerData?.name}</p>
              <p><span className="text-muted-foreground">Email:</span> {customerData?.email}</p>
            </div>
          </div>
          
          <Separator />
          
          <div className="space-y-2">
            <h4 className="font-semibold">Order Items</h4>
            <div className="space-y-2">
              {cartItems.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity}</span>
                  <span className="text-muted-foreground">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
          
          <Separator />
          
          <div className="flex justify-between text-lg font-bold">
            <span>Total:</span>
            <span className="text-primary">${total.toFixed(2)}</span>
          </div>
          
          <Button onClick={onClose} className="w-full bg-primary hover:bg-primary/90">
            Continue Shopping
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
