import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { ProductCard } from "@/components/ProductCard";
import { CartDrawer } from "@/components/CartDrawer";
import { CheckoutModal } from "@/components/CheckoutModal";
import { ReceiptModal } from "@/components/ReceiptModal";
import { OrderHistoryModal } from "@/components/OrderHistoryModal";
import { LoginModal } from "@/components/LoginModal";
import { SignupModal } from "@/components/SignupModal";
import { mockProducts } from "@/data/mockProducts";
import { useCart } from "@/context/CartContext";
import { apiService, Product } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

const Index = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [orderHistoryOpen, setOrderHistoryOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [useBackendData, setUseBackendData] = useState(true);
  const [receiptData, setReceiptData] = useState<{
    customerData: { name: string; email: string } | null;
    items: Array<{ name: string; quantity: number; price: number }>;
    total: number;
    timestamp: string;
    orderId?: string;
  }>({
    customerData: null,
    items: [],
    total: 0,
    timestamp: "",
  });

  const { cartItems, totalPrice, clearCart, refreshCart } = useCart();

  // Load products from backend or fallback to mock data
  useEffect(() => {
    loadProducts();
  }, [useBackendData]);

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      if (useBackendData) {
        const response = await apiService.getProducts();
        if (response.success && response.data) {
          setProducts(response.data);
        } else {
          throw new Error('Failed to load products from backend');
        }
      } else {
        // Fallback to mock products
        setProducts(mockProducts);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
      toast({
        title: "Warning",
        description: "Using offline product data",
        variant: "default",
      });
      setProducts(mockProducts);
      setUseBackendData(false);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleCheckoutSuccess = async (customerData: { name: string; email: string }) => {
    try {
      // Process checkout through backend API
      const checkoutData = {
        cartItems: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        customerName: customerData.name,
        customerEmail: customerData.email
      };

      const response = await apiService.checkout(checkoutData);
      
      if (response.success && response.data) {
        setReceiptData({
          customerData,
          items: response.data.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
          total: response.data.total,
          timestamp: response.data.timestamp,
          orderId: response.data.orderId,
        });
        
        // Refresh cart to clear it
        await refreshCart();
        setReceiptOpen(true);
        
        toast({
          title: "Order Completed",
          description: `Order ${response.data.orderId} has been processed successfully!`,
        });
      }
    } catch (error) {
      console.error('Checkout failed:', error);
      toast({
        title: "Checkout Failed",
        description: "There was an error processing your order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSwitchToSignup = () => {
    setLoginOpen(false);
    setSignupOpen(true);
  };

  const handleSwitchToLogin = () => {
    setSignupOpen(false);
    setLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onCartClick={() => setCartOpen(true)} 
        onLoginClick={() => setLoginOpen(true)}
      />
      
      <main className="container py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold mb-2 text-foreground">Featured Products</h2>
            <p className="text-muted-foreground">
              {useBackendData ? 'Live products from MongoDB' : 'Offline product catalog'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setOrderHistoryOpen(true)}
              className="hidden sm:flex"
            >
              Order History
            </Button>
            <Button
              variant="outline"
              onClick={() => setUseBackendData(!useBackendData)}
              size="sm"
            >
              {useBackendData ? 'Use Offline' : 'Use Live Data'}
            </Button>
          </div>
        </div>
        
        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-80 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAuthRequired={() => setLoginOpen(true)}
              />
            ))}
          </div>
        )}
      </main>

      <CartDrawer 
        open={cartOpen} 
        onClose={() => setCartOpen(false)}
        onCheckout={() => setCheckoutOpen(true)}
        onAuthRequired={() => setLoginOpen(true)}
      />
      
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSuccess={handleCheckoutSuccess}
        onAuthRequired={() => setLoginOpen(true)}
      />
      
      <ReceiptModal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        customerData={receiptData.customerData}
        cartItems={receiptData.items}
        total={receiptData.total}
        timestamp={receiptData.timestamp}
        orderId={receiptData.orderId}
      />
      
      <OrderHistoryModal
        open={orderHistoryOpen}
        onClose={() => setOrderHistoryOpen(false)}
      />
      
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSwitchToSignup={handleSwitchToSignup}
      />
      
      <SignupModal
        open={signupOpen}
        onClose={() => setSignupOpen(false)}
        onSwitchToLogin={handleSwitchToLogin}
      />
    </div>
  );
};

export default Index;
