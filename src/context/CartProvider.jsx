import { useEffect, useState } from "react";
import { CartContext } from "./CartContext";
import { useAuth } from "../hooks/useAuth";

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  const cartStorageKey = user?.id
    ? `greenbasket-cart-${user.id}`
    : null;

  // =========================================
  // NORMALIZE CART ITEM
  // =========================================

  const normalizeCartItem = (item) => {
    if (!item) {
      return null;
    }

    return {
      ...item,

      // Keep the original product ID
      _id:
        item._id ||
        item.productId,

      // Keep product image
      image:
        item.image ||
        item.imageUrl ||
        null,

      // Keep product information
      name:
        item.name ||
        "Product",

      storeId:
        item.storeId ||
        null,

      storeName:
        item.storeName ||
        "GreenBasket Store",

      price:
        Number(item.price || 0),

      discountedPrice:
        Number(
          item.discountedPrice || 0
        ) || null,

      quantity:
        Math.max(
          1,
          Number(
            item.quantity || 1
          )
        ),
    };
  };

  // =========================================
  // INITIAL CART
  // =========================================

  const getInitialCart = () => {
    if (!cartStorageKey) {
      return [];
    }

    try {
      const savedCart =
        localStorage.getItem(
          cartStorageKey
        );

      if (!savedCart) {
        return [];
      }

      const parsedCart =
        JSON.parse(savedCart);

      if (!Array.isArray(parsedCart)) {
        return [];
      }

      return parsedCart
        .map(normalizeCartItem)
        .filter(
          (item) => item?._id
        );
    } catch (error) {
      console.error(
        "Failed to load cart:",
        error
      );

      return [];
    }
  };

  const [cartItems, setCartItems] =
    useState(getInitialCart);

  // =========================================
  // SAVE CART
  // =========================================

  useEffect(() => {
    if (!cartStorageKey) {
      return;
    }

    localStorage.setItem(
      cartStorageKey,
      JSON.stringify(cartItems)
    );
  }, [
    cartItems,
    cartStorageKey,
  ]);

  // =========================================
  // ADD TO CART
  // =========================================

  const addToCart = (product) => {
    if (!product?._id) {
      console.error(
        "Cannot add product without ID:",
        product
      );

      return;
    }

    const normalizedProduct =
      normalizeCartItem({
        ...product,

        image:
          product.image ||
          product.imageUrl ||
          null,

        quantity: 1,
      });

    setCartItems(
      (currentItems) => {
        const existingItem =
          currentItems.find(
            (item) =>
              item._id ===
              normalizedProduct._id
          );

        // =====================================
        // EXISTING PRODUCT
        // =====================================

        if (existingItem) {
          return currentItems.map(
            (item) =>
              item._id ===
              normalizedProduct._id
                ? {
                    ...item,

                    // Refresh product information
                    // including image
                    ...normalizedProduct,

                    quantity:
                      Number(
                        item.quantity || 0
                      ) + 1,
                  }
                : item
          );
        }

        // =====================================
        // NEW PRODUCT
        // =====================================

        return [
          ...currentItems,
          normalizedProduct,
        ];
      }
    );
  };

  // =========================================
  // REMOVE FROM CART
  // =========================================

  const removeFromCart = (
    productId
  ) => {
    setCartItems(
      (currentItems) =>
        currentItems.filter(
          (item) =>
            item._id !==
            productId
        )
    );
  };

  // =========================================
  // INCREASE QUANTITY
  // =========================================

  const increaseQuantity = (
    productId
  ) => {
    setCartItems(
      (currentItems) =>
        currentItems.map(
          (item) =>
            item._id === productId
              ? {
                  ...item,

                  quantity:
                    Number(
                      item.quantity || 0
                    ) + 1,
                }
              : item
        )
    );
  };

  // =========================================
  // DECREASE QUANTITY
  // =========================================

  const decreaseQuantity = (
    productId
  ) => {
    setCartItems(
      (currentItems) =>
        currentItems
          .map((item) =>
            item._id === productId
              ? {
                  ...item,

                  quantity:
                    Number(
                      item.quantity || 0
                    ) - 1,
                }
              : item
          )
          .filter(
            (item) =>
              Number(
                item.quantity || 0
              ) > 0
          )
    );
  };

  // =========================================
  // CLEAR CART
  // =========================================

  const clearCart = () => {
    setCartItems([]);
  };

  // =========================================
  // CART COUNT
  // =========================================

  const cartCount =
    cartItems.reduce(
      (total, item) =>
        total +
        Number(
          item.quantity || 0
        ),
      0
    );

  // =========================================
  // PROVIDER
  // =========================================

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};