import { useState } from "react";
import { AuthContext } from "./AuthContext";

function AuthProvider({
  children,
}) {
  const [
    user,
    setUser,
  ] = useState(() => {
    const savedUser =
      localStorage.getItem(
        "greenbasket-user"
      );

    return savedUser
      ? JSON.parse(savedUser)
      : null;
  });

  const [
    token,
    setToken,
  ] = useState(() => {
    return localStorage.getItem(
      "greenbasket-token"
    );
  });

  // =====================================================
  // LOGIN
  // =====================================================

  const login = (
    userData,
    authToken
  ) => {
    localStorage.setItem(
      "greenbasket-user",
      JSON.stringify(
        userData
      )
    );

    localStorage.setItem(
      "greenbasket-token",
      authToken
    );

    setUser(userData);
    setToken(authToken);

    // Notify other contexts that auth state changed
    window.dispatchEvent(
      new Event(
        "greenbasket-auth-change"
      )
    );
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
    localStorage.removeItem(
      "greenbasket-user"
    );

    localStorage.removeItem(
      "greenbasket-token"
    );

    setUser(null);
    setToken(null);

    // Notify other contexts that auth state changed
    window.dispatchEvent(
      new Event(
        "greenbasket-auth-change"
      )
    );
  };

  // =====================================================
  // UPDATE USER
  // =====================================================

  const updateUser = (
    updatedUser
  ) => {
    localStorage.setItem(
      "greenbasket-user",
      JSON.stringify(
        updatedUser
      )
    );

    setUser(updatedUser);

    // Notify other contexts that user data changed
    window.dispatchEvent(
      new Event(
        "greenbasket-auth-change"
      )
    );
  };

  const authInfo = {
    user,
    token,
    login,
    logout,
    updateUser,

    isAuthenticated:
      Boolean(
        token && user
      ),
  };

  return (
    <AuthContext.Provider
      value={authInfo}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;