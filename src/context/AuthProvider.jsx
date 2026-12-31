import { useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { authClient } from "../lib/auth-client";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // =====================================================
  // LOAD BETTER AUTH SESSION
  // =====================================================

  useEffect(() => {
    const loadSession = async () => {
      try {
        const result = await authClient.getSession();

        if (result?.data?.user) {
          setUser(result.data.user);
          setToken(result.data.session?.token || null);
        } else {
          setUser(null);
          setToken(null);
        }
      } catch (error) {
        console.error("Failed to load Better Auth session:", error);
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, []);

  // =====================================================
  // LOGIN
  // =====================================================

  const login = (userData, authToken = null) => {
    setUser(userData);
    setToken(authToken);
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = async () => {
    try {
      await authClient.signOut();
    } catch (error) {
      console.error("Logout error:", error);
    }

    setUser(null);
    setToken(null);
  };

  // =====================================================
  // UPDATE USER
  // =====================================================

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  const authInfo = {
    user,
    token,
    login,
    logout,
    updateUser,
    loading,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={authInfo}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;