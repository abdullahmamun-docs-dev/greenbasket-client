import { useState } from "react";
import { AuthContext } from "./AuthContext";
import { authClient } from "../lib/auth-client";

function AuthProvider({ children }) {
  const [localUser, setLocalUser] = useState(() => {
    const savedUser = localStorage.getItem("greenbasket-user");

    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [localToken, setLocalToken] = useState(() => {
    return localStorage.getItem("greenbasket-token");
  });

  // =====================================================
  // BETTER AUTH SESSION
  // =====================================================

  const {
    data: session,
    isPending: sessionLoading,
  } = authClient.useSession();

  // Better Auth user থাকলে সেটাই ব্যবহার হবে
  const user = session?.user || localUser;

  const token =
    session?.session?.token || localToken;

  // =====================================================
  // LOGIN
  // =====================================================

  const login = (userData, authToken = null) => {
    localStorage.setItem(
      "greenbasket-user",
      JSON.stringify(userData)
    );

    if (authToken) {
      localStorage.setItem(
        "greenbasket-token",
        authToken
      );
    }

    setLocalUser(userData);
    setLocalToken(authToken);

    window.dispatchEvent(
      new Event("greenbasket-auth-change")
    );
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = async () => {
    try {
      await authClient.signOut();
    } catch (error) {
      console.error(
        "Better Auth logout error:",
        error
      );
    }

    localStorage.removeItem("greenbasket-user");
    localStorage.removeItem("greenbasket-token");

    setLocalUser(null);
    setLocalToken(null);

    window.dispatchEvent(
      new Event("greenbasket-auth-change")
    );
  };

  // =====================================================
  // UPDATE USER
  // =====================================================

  const updateUser = (updatedUser) => {
    localStorage.setItem(
      "greenbasket-user",
      JSON.stringify(updatedUser)
    );

    setLocalUser(updatedUser);

    window.dispatchEvent(
      new Event("greenbasket-auth-change")
    );
  };

  const authInfo = {
    user,
    token,
    login,
    logout,
    updateUser,

    loading: sessionLoading,

    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={authInfo}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;