import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiService, User, LoginRequest, SignupRequest } from "@/services/api";
import { toast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (loginData: LoginRequest) => Promise<boolean>;
  signup: (signupData: SignupRequest) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user;

  // Check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = apiService.getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await apiService.getCurrentUser();
      if (response.success && response.data) {
        setUser(response.data.user);
      } else {
        // Invalid token, remove it
        apiService.removeAuthToken();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      apiService.removeAuthToken();
    } finally {
      setLoading(false);
    }
  };

  const login = async (loginData: LoginRequest): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.login(loginData);
      
      if (response.success && response.data) {
        apiService.setAuthToken(response.data.token);
        setUser(response.data.user);
        
        toast({
          title: "Welcome back!",
          description: `Logged in as ${response.data.user.username}`,
        });
        
        return true;
      }
      
      return false;
    } catch (error: any) {
      console.error('Login failed:', error);
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (signupData: SignupRequest): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await apiService.signup(signupData);
      
      if (response.success && response.data) {
        apiService.setAuthToken(response.data.token);
        setUser(response.data.user);
        
        toast({
          title: "Account Created!",
          description: `Welcome to Vibe Commerce, ${response.data.user.username}!`,
        });
        
        return true;
      }
      
      return false;
    } catch (error: any) {
      console.error('Signup failed:', error);
      toast({
        title: "Signup Failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    apiService.removeAuthToken();
    setUser(null);
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        signup,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};