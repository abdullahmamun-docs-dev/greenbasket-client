import { AuthContext } from "./AuthContext";
import { authClient } from "../lib/auth-client";

function AuthProvider({ children }) {
  const {
    data: session,
    isPending,
    error,
  } = authClient.useSession();

  const user = session?.user || null;
  const token = session?.session?.token || null;

  // =====================================================
  // LOGIN
  // =====================================================

  const login = (userData, authToken = null) => {
    // Better Auth manages the real session.
    // This function is kept for compatibility with
    // existing components.
    console.log("Login session managed by Better Auth:", {
      userData,
      authToken,
    });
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
  };

  // =====================================================
  // UPDATE USER
  // =====================================================

  const updateUser = (updatedUser) => {
    // Better Auth session is the source of truth.
    // Existing components can still call this function
    // without breaking.
    console.log(
      "User update requested:",
      updatedUser
    );
  };

  // =====================================================
  // AUTH CONTEXT
  // =====================================================

  const authInfo = {
    user,
    token,
    login,
    logout,
    updateUser,
    loading: isPending,
    isAuthenticated: Boolean(user),
    error,
  };

  return (
    <AuthContext.Provider value={authInfo}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;