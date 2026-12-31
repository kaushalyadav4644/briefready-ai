import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing login session
  const checkSession = useCallback(async () => {
    try {
      const response = await api.get("/auth/me");

      setUser(response.data.user || null);

      return response.data.user;
    } catch (error) {
      setUser(null);

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // Login
  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password
      });

      setUser(response.data.user || null);

      return response.data;
    } catch (error) {
      setUser(null);
      throw error;
    }
  };

  // Register
  const register = async (name, email, password) => {
    try {
      const response = await api.post("/auth/register", {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password
      });

      setUser(response.data.user || null);

      return response.data;
    } catch (error) {
      throw error;
    }
  };

  // Update profile
  const updateProfile = async (profileData) => {
    const response = await api.put(
      "/auth/profile",
      profileData
    );

    setUser(response.data.user || null);

    return response.data;
  };

  // Change password
  const changePassword = async (passwordData) => {
    const response = await api.put(
      "/auth/change-password",
      passwordData
    );

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    checkSession
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
