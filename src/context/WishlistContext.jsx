import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { WishlistContext } from "./WishlistContextValue";
import { authClient } from "../lib/auth-client";

const getUserWishlistKey = (user) => {
  const userId =
    user?._id ||
    user?.id ||
    user?.email;

  if (!userId) {
    return null;
  }

  return `greenbasket-wishlist-${userId}`;
};

const loadWishlist = (user) => {
  try {
    const wishlistKey =
      getUserWishlistKey(user);

    if (!wishlistKey) {
      return [];
    }

    const savedWishlist =
      localStorage.getItem(wishlistKey);

    if (!savedWishlist) {
      return [];
    }

    const parsedWishlist =
      JSON.parse(savedWishlist);

    return Array.isArray(parsedWishlist)
      ? parsedWishlist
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
  const {
    data: session,
    isPending,
  } = authClient.useSession();

  const user = session?.user || null;

  /*
   * This state only stores wishlist changes
   * made during the current session.
   *
   * We do NOT call setState inside an effect.
   */
  const [wishlistState, setWishlistState] =
    useState({});

  const userWishlistKey =
    getUserWishlistKey(user);

  /*
   * If the current user has not changed anything
   * during this React session, read the existing
   * wishlist directly from localStorage.
   */
  const wishlist = useMemo(() => {
    if (isPending || !userWishlistKey) {
      return [];
    }

    if (
      Object.prototype.hasOwnProperty.call(
        wishlistState,
        userWishlistKey
      )
    ) {
      return wishlistState[userWishlistKey];
    }

    return loadWishlist(user);
  }, [
    isPending,
    user,
    userWishlistKey,
    wishlistState,
  ]);

  /*
   * Save wishlist changes to localStorage.
   *
   * This effect only synchronizes with an
   * external system. It does NOT call setState.
   */
  useEffect(() => {
    if (isPending || !userWishlistKey) {
      return;
    }

    localStorage.setItem(
      userWishlistKey,
      JSON.stringify(wishlist)
    );
  }, [
    isPending,
    userWishlistKey,
    wishlist,
  ]);

  // =====================================================
  // ADD TO WISHLIST
  // =====================================================

  const addToWishlist = (product) => {
    if (!user || !userWishlistKey) {
      return;
    }

    setWishlistState((previousState) => {
      const currentWishlist =
        previousState[userWishlistKey] ??
        loadWishlist(user);

      const alreadyAdded =
        currentWishlist.some(
          (item) =>
            String(item._id) ===
            String(product._id)
        );

      if (alreadyAdded) {
        return previousState;
      }

      return {
        ...previousState,
        [userWishlistKey]: [
          ...currentWishlist,
          product,
        ],
      };
    });
  };

  // =====================================================
  // REMOVE FROM WISHLIST
  // =====================================================

  const removeFromWishlist = (productId) => {
    if (!user || !userWishlistKey) {
      return;
    }

    setWishlistState((previousState) => {
      const currentWishlist =
        previousState[userWishlistKey] ??
        loadWishlist(user);

      const updatedWishlist =
        currentWishlist.filter(
          (item) =>
            String(item._id) !==
            String(productId)
        );

      return {
        ...previousState,
        [userWishlistKey]: updatedWishlist,
      };
    });
  };

  // =====================================================
  // TOGGLE WISHLIST
  // =====================================================

  const toggleWishlist = (product) => {
    if (!user || !userWishlistKey) {
      return;
    }

    setWishlistState((previousState) => {
      const currentWishlist =
        previousState[userWishlistKey] ??
        loadWishlist(user);

      const alreadyAdded =
        currentWishlist.some(
          (item) =>
            String(item._id) ===
            String(product._id)
        );

      const updatedWishlist = alreadyAdded
        ? currentWishlist.filter(
            (item) =>
              String(item._id) !==
              String(product._id)
          )
        : [
            ...currentWishlist,
            product,
          ];

      return {
        ...previousState,
        [userWishlistKey]:
          updatedWishlist,
      };
    });
  };

  // =====================================================
  // CHECK WISHLIST
  // =====================================================

  const isInWishlist = (productId) => {
    return wishlist.some(
      (item) =>
        String(item._id) ===
        String(productId)
    );
  };

  const value = {
    wishlist,
    wishlistCount: wishlist.length,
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