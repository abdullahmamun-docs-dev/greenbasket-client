import {
  useEffect,
  useState,
} from "react";

import { WishlistContext } from "./WishlistContextValue";

const getUserWishlistKey = () => {
  try {
    const savedUser =
      localStorage.getItem(
        "greenbasket-user"
      );

    if (!savedUser) {
      return null;
    }

    const user = JSON.parse(
      savedUser
    );

    const userId =
      user?._id ||
      user?.id ||
      user?.email;

    if (!userId) {
      return null;
    }

    return `greenbasket-wishlist-${userId}`;
  } catch (error) {
    console.error(
      "Failed to identify wishlist user:",
      error
    );

    return null;
  }
};

const loadWishlist = () => {
  try {
    const wishlistKey =
      getUserWishlistKey();

    if (!wishlistKey) {
      return [];
    }

    const savedWishlist =
      localStorage.getItem(
        wishlistKey
      );

    return savedWishlist
      ? JSON.parse(savedWishlist)
      : [];
  } catch (error) {
    console.error(
      "Failed to load wishlist:",
      error
    );

    return [];
  }
};

export function WishlistProvider({
  children,
}) {
  const [
    wishlist,
    setWishlist,
  ] = useState(loadWishlist);

  // =====================================================
  // SAVE CURRENT USER'S WISHLIST
  // =====================================================

  useEffect(() => {
    const wishlistKey =
      getUserWishlistKey();

    if (!wishlistKey) {
      return;
    }

    localStorage.setItem(
      wishlistKey,
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  // =====================================================
  // HANDLE LOGIN / LOGOUT / USER CHANGE
  // =====================================================

  useEffect(() => {
    const handleAuthChange = () => {
      setWishlist(
        loadWishlist()
      );
    };

    window.addEventListener(
      "greenbasket-auth-change",
      handleAuthChange
    );

    return () => {
      window.removeEventListener(
        "greenbasket-auth-change",
        handleAuthChange
      );
    };
  }, []);

  // =====================================================
  // ADD TO WISHLIST
  // =====================================================

  const addToWishlist = (
    product
  ) => {
    if (!getUserWishlistKey()) {
      return;
    }

    setWishlist(
      (currentWishlist) => {
        const alreadyAdded =
          currentWishlist.some(
            (item) =>
              item._id ===
              product._id
          );

        if (alreadyAdded) {
          return currentWishlist;
        }

        return [
          ...currentWishlist,
          product,
        ];
      }
    );
  };

  // =====================================================
  // REMOVE FROM WISHLIST
  // =====================================================

  const removeFromWishlist = (
    productId
  ) => {
    setWishlist(
      (currentWishlist) =>
        currentWishlist.filter(
          (item) =>
            item._id !== productId
        )
    );
  };

  // =====================================================
  // TOGGLE WISHLIST
  // =====================================================

  const toggleWishlist = (
    product
  ) => {
    if (!getUserWishlistKey()) {
      return;
    }

    setWishlist(
      (currentWishlist) => {
        const alreadyAdded =
          currentWishlist.some(
            (item) =>
              item._id ===
              product._id
          );

        if (alreadyAdded) {
          return currentWishlist.filter(
            (item) =>
              item._id !==
              product._id
          );
        }

        return [
          ...currentWishlist,
          product,
        ];
      }
    );
  };

  // =====================================================
  // CHECK WISHLIST
  // =====================================================

  const isInWishlist = (
    productId
  ) => {
    return wishlist.some(
      (item) =>
        item._id === productId
    );
  };

  const value = {
    wishlist,
    wishlistCount:
      wishlist.length,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
  };

  return (
    <WishlistContext.Provider
      value={value}
    >
      {children}
    </WishlistContext.Provider>
  );
}