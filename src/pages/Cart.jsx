import { Link } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";
import { useCart } from "../hooks/useCart";

function Cart() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  const subtotal = cartItems.reduce((total, item) => {
    const price =
      item.discountedPrice &&
      item.discountedPrice < item.price
        ? item.discountedPrice
        : item.price;

    return total + price * item.quantity;
  }, 0);

  const deliveryCharge = cartItems.length > 0 ? 60 : 0;
  const total = subtotal + deliveryCharge;

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container cart-empty-state">
          <div className="cart-empty-icon">
            <ShoppingBag size={42} />
          </div>

          <h1>Your Cart is Empty</h1>

          <p>
            You haven't added any grocery items to your cart yet.
          </p>

          <Link to="/shop" className="cart-shop-button">
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <div>
            <span className="section-eyebrow">YOUR BASKET</span>

            <h1 className="cart-title">
              Shopping Cart
            </h1>

            <p className="cart-description">
              Review your items before proceeding to checkout.
            </p>
          </div>

          <Link to="/shop" className="cart-back-shop">
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => {
              const price =
                item.discountedPrice &&
                item.discountedPrice < item.price
                  ? item.discountedPrice
                  : item.price;

              const itemTotal = price * item.quantity;

              return (
                <div
                  key={item._id}
                  className="cart-item"
                >
                  <div className="cart-item-image-wrapper">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cart-item-image"
                      />
                    ) : (
                      <div className="cart-item-image-placeholder">
                        🛒
                      </div>
                    )}
                  </div>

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

                    <div className="cart-item-price">
                      ৳{price}
                      <span>
                        / {item.unit || "unit"}
                      </span>
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button
                        type="button"
                        onClick={() =>
                          decreaseQuantity(item._id)
                        }
                        aria-label={`Decrease ${item.name} quantity`}
                      >
                        <Minus size={16} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() =>
                          increaseQuantity(item._id)
                        }
                        aria-label={`Increase ${item.name} quantity`}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <strong className="cart-item-total">
                      ৳{itemTotal}
                    </strong>

                    <button
                      type="button"
                      className="cart-remove-button"
                      onClick={() =>
                        removeFromCart(item._id)
                      }
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>৳{subtotal}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery</span>
              <strong>৳{deliveryCharge}</strong>
            </div>

            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total</span>
              <strong>৳{total}</strong>
            </div>

            <button
              type="button"
              className="checkout-button"
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Cart;