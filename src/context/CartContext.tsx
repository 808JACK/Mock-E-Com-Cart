import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { CartItem, Product } from "@/types/product";
import { apiService, CartItem as ApiCartItem } from "@/services/api";
import { toast } from "@/hooks/use-toast";

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, onAuthRequired?: () => void) => Promise<void>;
  removeFromCart: (productId: number, onAuthRequired?: () => void) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Load cart from backend on mount
  useEffect(() => {
    refreshCart();
  }, []);

  const refreshCart = async () => {
    try {
      setLoading(true);
      const token = apiService.getAuthToken();
      if (!token) {
        // No token, clear cart
        setCartItems([]);
        return;
      }

      const response = await apiService.getCart();
      if (response.success && response.data) {
        // Convert API cart items to frontend format
        const frontendCartItems: CartItem[] = response.data.items.map((item: ApiCartItem) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          description: item.description,
          quantity: item.quantity,
          cartItemId: item.cartItemId
        }));
        setCartItems(frontendCartItems);
      }
    } catch (error: any) {
      console.error('Failed to load cart:', error);
      if (error.message?.includes('token') || error.message?.includes('401')) {
        // Authentication error, clear cart
        setCartItems([]);
      } else {
        toast({
          title: "Error",
          description: "Failed to load cart items",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product: Product, onAuthRequired?: () => void) => {
    try {
      const token = apiService.getAuthToken();
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to add items to your cart",
          variant: "destructive",
        });
        onAuthRequired?.();
        return;
      }

      setLoading(true);
      const response = await apiService.addToCart(product.id, 1);
      if (response.success) {
        await refreshCart(); // Refresh cart to get updated data
        toast({
          title: "Added to cart",
          description: `${product.name} has been added to your cart`,
        });
      }
    } catch (error: any) {
      console.error('Failed to add to cart:', error);
      if (error.message?.includes('token') || error.message?.includes('401')) {
        toast({
          title: "Login Required",
          description: "Please login to add items to your cart",
          variant: "destructive",
        });
        onAuthRequired?.();
      } else {
        toast({
          title: "Error",
          description: "Failed to add item to cart",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId: number, onAuthRequired?: () => void) => {
    try {
      const token = apiService.getAuthToken();
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please login to manage your cart",
          variant: "destructive",
        });
        onAuthRequired?.();
        return;
      }

      setLoading(true);
      // Find the cart item by product ID to get the cart item ID
      const cartItem = cartItems.find(item => item.id === productId);
      if (!cartItem || !cartItem.cartItemId) {
        throw new Error('Cart item not found');
      }

      const response = await apiService.removeFromCart(cartItem.cartItemId);
      if (response.success) {
        await refreshCart(); // Refresh cart to get updated data
        toast({
          title: "Removed from cart",
          description: "Item has been removed from your cart",
        });
      }
    } catch (error: any) {
      console.error('Failed to remove from cart:', error);
      if (error.message?.includes('token') || error.message?.includes('401')) {
        toast({
          title: "Login Required",
          description: "Please login to manage your cart",
          variant: "destructive",
        });
        onAuthRequired?.();
      } else {
        toast({
          title: "Error",
          description: "Failed to remove item from cart",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        loading,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};
