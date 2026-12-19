import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  Receipt,
  Truck,
} from "lucide-react";

import { useCart } from "../hooks/useCart";
import {
  Link,
  useNavigate,
} from "react-router-dom";

function Cart() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  const navigate = useNavigate();

  const subtotal = cartItems.reduce(
    (total, item) => {
      const price =
        item.discountedPrice &&
        item.discountedPrice <
          item.price
          ? item.discountedPrice
          : item.price;

      return (
        total +
        Number(price || 0) *
          Number(item.quantity || 0)
      );
    },
    0
  );

  const deliveryCharge =
    cartItems.length > 0 ? 60 : 0;

  const total =
    subtotal + deliveryCharge;

  const totalItems =
    cartItems.reduce(
      (total, item) =>
        total +
        Number(item.quantity || 0),
      0
    );

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="cart-empty-state">

            <div className="cart-empty-icon">
              <ShoppingBag size={38} />
            </div>

            <span className="section-eyebrow">
              YOUR BASKET
            </span>

            <h1>
              Your Cart is Empty
            </h1>

            <p>
              You haven't added any
              grocery items to your
              cart yet. Start shopping
              and add your favorites.
            </p>

            <Link
              to="/shop"
              className="cart-shop-button"
            >
              <ArrowLeft size={17} />

              Continue Shopping
            </Link>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">

        {/* HEADER */}

        <div className="cart-header">

          <div>
            <span className="section-eyebrow">
              YOUR BASKET
            </span>

            <h1 className="cart-title">
              Shopping Cart
            </h1>

            <p className="cart-description">
              Review your grocery items
              before proceeding to
              checkout.
            </p>
          </div>

          <Link
            to="/shop"
            className="cart-back-shop"
          >
            <ArrowLeft size={16} />

            Continue Shopping
          </Link>

        </div>

        {/* CART CONTENT */}

        <div className="cart-layout">

          {/* ITEMS */}

          <div className="cart-items-section">

            <div className="cart-items-header">

              <div>
                <h2>
                  Cart Items
                </h2>

                <span>
                  {totalItems}{" "}
                  item
                  {totalItems === 1
                    ? ""
                    : "s"}{" "}
                  selected
                </span>
              </div>

              <div className="cart-items-badge">
                <ShoppingBag size={14} />
                {cartItems.length} products
              </div>

            </div>

            <div className="cart-items">

              {cartItems.map(
                (item) => {
                  const price =
                    item.discountedPrice &&
                    item.discountedPrice <
                      item.price
                      ? item.discountedPrice
                      : item.price;

                  const originalPrice =
                    Number(
                      item.discountedPrice ||
                        0
                    ) <
                    Number(
                      item.price || 0
                    )
                      ? Number(
                          item.price
                        )
                      : null;

                  const itemTotal =
                    Number(price || 0) *
                    Number(
                      item.quantity || 0
                    );

                  return (
                    <div
                      key={item._id}
                      className="cart-item"
                    >

                      {/* IMAGE */}

                      <div className="cart-item-image-wrapper">

                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="cart-item-image"
                          />
                        ) : (
                          <div className="cart-item-image-placeholder">
                            <ShoppingBag
                              size={25}
                            />
                          </div>
                        )}

                      </div>

                      {/* INFO */}

                      <div className="cart-item-info">

                        <span className="cart-item-category">
                          {item.category}
                        </span>

                        <h2 className="cart-item-name">
                          {item.name}
                        </h2>

                        <p className="cart-item-store">
                          {item.storeName ||
                            "GreenBasket Store"}
                        </p>

                        <div className="cart-item-price-row">

                          <strong className="cart-item-price">
                            ৳
                            {Number(
                              price || 0
                            ).toLocaleString()}
                          </strong>

                          {originalPrice && (
                            <span className="cart-item-original-price">
                              ৳
                              {originalPrice.toLocaleString()}
                            </span>
                          )}

                          <span className="cart-item-unit">
                            /{" "}
                            {item.unit ||
                              "unit"}
                          </span>

                        </div>

                      </div>

                      {/* ACTIONS */}

                      <div className="cart-item-actions">

                        <div className="quantity-control">

                          <button
                            type="button"
                            onClick={() =>
                              decreaseQuantity(
                                item._id
                              )
                            }
                            aria-label={`Decrease ${item.name} quantity`}
                          >
                            <Minus size={15} />
                          </button>

                          <span>
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              increaseQuantity(
                                item._id
                              )
                            }
                            aria-label={`Increase ${item.name} quantity`}
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        <strong className="cart-item-total">
                          ৳
                          {itemTotal.toLocaleString()}
                        </strong>

                        <button
                          type="button"
                          className="cart-remove-button"
                          onClick={() =>
                            removeFromCart(
                              item._id
                            )
                          }
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </div>
                  );
                }
              )}

            </div>
          </div>

          {/* SUMMARY */}

          <aside className="cart-summary">

            <div className="cart-summary-header">

              <div className="cart-summary-icon">
                <Receipt size={18} />
              </div>

              <div>
                <h2>
                  Order Summary
                </h2>

                <span>
                  Review your purchase
                </span>
              </div>

            </div>

            <div className="cart-summary-content">

              <div className="summary-row">
                <span>
                  Subtotal
                </span>

                <strong>
                  ৳
                  {subtotal.toLocaleString()}
                </strong>
              </div>

              <div className="summary-row">
                <span>
                  Delivery
                </span>

                <strong>
                  ৳
                  {deliveryCharge.toLocaleString()}
                </strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>
                  Total
                </span>

                <strong>
                  ৳
                  {total.toLocaleString()}
                </strong>
              </div>

              <button
                type="button"
                className="checkout-button"
                onClick={() =>
                  navigate(
                    "/checkout"
                  )
                }
              >
                Proceed to Checkout

                <ArrowLeft
                  size={16}
                  className="checkout-arrow"
                />
              </button>

              <div className="cart-delivery-note">

                <Truck size={15} />

                <span>
                  Delivery charge is ৳60
                  for this order.
                </span>

              </div>

            </div>

          </aside>

        </div>

      </div>
    </div>
  );
}

export default Cart;