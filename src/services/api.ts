const API_BASE_URL = 'http://localhost:3001/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
}

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
}

export interface CartResponse {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export interface CheckoutRequest {
  cartItems: Array<{
    id: number;
    name: string;
    price: number;
    quantity: number;
  }>;
  customerName: string;
  customerEmail: string;
}

export interface CheckoutResponse {
  orderId: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }>;
  total: number;
  timestamp: string;
  status: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  items: Array<{
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }>;
  timestamp: string;
  status: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
}

class ApiService {
  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem('auth_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeaders(),
          ...options?.headers,
        },
        ...options,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Get all products
  async getProducts(): Promise<ApiResponse<Product[]>> {
    return this.request<Product[]>('/products');
  }

  // Get cart items
  async getCart(): Promise<ApiResponse<CartResponse>> {
    return this.request<CartResponse>('/cart');
  }

  // Add item to cart
  async addToCart(productId: number, quantity: number = 1): Promise<ApiResponse<any>> {
    return this.request('/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    });
  }

  // Remove item from cart
  async removeFromCart(cartItemId: string): Promise<ApiResponse<any>> {
    return this.request(`/cart/${cartItemId}`, {
      method: 'DELETE',
    });
  }

  // Process checkout
  async checkout(checkoutData: CheckoutRequest): Promise<ApiResponse<CheckoutResponse>> {
    return this.request<CheckoutResponse>('/checkout', {
      method: 'POST',
      body: JSON.stringify(checkoutData),
    });
  }

  // Get order history (bonus feature)
  async getOrders(): Promise<ApiResponse<Order[]>> {
    return this.request<Order[]>('/orders');
  }

  // Authentication methods
  async signup(signupData: SignupRequest): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(signupData),
    });
  }

  async login(loginData: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginData),
    });
  }

  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return this.request<{ user: User }>('/auth/me');
  }

  // Token management
  setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  removeAuthToken(): void {
    localStorage.removeItem('auth_token');
  }

  getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<any>> {
    return this.request('/health');
  }

  // Fake Store API integration (bonus)
  async getFakeStoreProducts(): Promise<any> {
    try {
      const response = await fetch('https://fakestoreapi.com/products?limit=10');
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch from Fake Store API:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();