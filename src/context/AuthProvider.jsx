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
  };

  const authInfo = {
    user,
    token,
    login,
    logout,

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