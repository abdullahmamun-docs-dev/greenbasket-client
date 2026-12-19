import { useEffect, useState } from "react";
import { CartContext } from "./CartContext";
import { useAuth } from "../hooks/useAuth";

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  const cartStorageKey = user?.id
    ? `greenbasket-cart-${user.id}`
    : null;

  const getInitialCart = () => {
    if (!cartStorageKey) {
      return [];
    }

    try {
      const savedCart =
        localStorage.getItem(cartStorageKey);

      return savedCart
        ? JSON.parse(savedCart)
        : [];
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

  useEffect(() => {
    if (!cartStorageKey) {
      return;
    }

    localStorage.setItem(
      cartStorageKey,
      JSON.stringify(cartItems)
    );
  }, [cartItems, cartStorageKey]);

  const addToCart = (product) => {
    setCartItems((currentItems) => {
      const existingItem =
        currentItems.find(
          (item) =>
            item._id === product._id
        );

      if (existingItem) {
        return currentItems.map(
          (item) =>
            item._id === product._id
              ? {
                  ...item,
                  quantity:
                    item.quantity + 1,
                }
              : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((currentItems) =>
      currentItems.filter(
        (item) =>
          item._id !== productId
      )
    );
  };

  const increaseQuantity = (productId) => {
    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item._id === productId
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (productId) => {
    setCartItems((currentItems) =>
      currentItems
        .map((item) =>
          item._id === productId
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) => item.quantity > 0
        )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce(
    (total, item) =>
      total +
      Number(item.quantity || 0),
    0
  );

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