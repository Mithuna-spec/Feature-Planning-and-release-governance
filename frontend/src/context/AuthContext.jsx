import { createContext, useState, useEffect } from "react";
import authService from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize and check for existing session
  useEffect(() => {
    async function restoreSession() {
      const storedToken = localStorage.getItem("access_token");
      if (storedToken) {
        try {
          setToken(storedToken);
          const userData = await authService.getCurrentUser();
          setUser(userData);
        } catch (error) {
          console.error("Failed to restore authentication session:", error);
          // Token is invalid/expired, clear session
          authService.logout();
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    }
    restoreSession();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const loginData = await authService.login(email, password);
      setToken(loginData.access_token);
      
      const userData = await authService.getCurrentUser();
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      console.error("Login failed:", error);
      // Clear token/user on login failure
      authService.logout();
      setToken(null);
      setUser(null);
      
      const errorMsg = error.response?.data?.detail || "Invalid email or password";
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      const registerData = await authService.register(name, email, password, role);
      return registerData;
    } catch (error) {
      console.error("Registration failed:", error);
      const errorMsg = error.response?.data?.detail || "Registration failed. Email might already exist.";
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;
