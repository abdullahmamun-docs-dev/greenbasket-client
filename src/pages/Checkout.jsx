import { useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Tag,
  X,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import { toast } from "sonner";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";

import { createOrder } from "../services/orderService";

import {
  createStripeCheckoutSession,
} from "../services/paymentService";

import { validateCoupon } from "../services/couponService";

function Checkout() {
  const {
    cartItems = [],
    clearCart,
  } = useCart();

  const {
    user,
    token,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const [
    selectedPaymentMethod,
    setSelectedPaymentMethod,
  ] = useState("cod");

  const [
    couponCode,
    setCouponCode,
  ] = useState("");

  const [
    appliedCoupon,
    setAppliedCoupon,
  ] = useState(null);

  const [
    isApplyingCoupon,
    setIsApplyingCoupon,
  ] = useState(false);

  // =========================================
  // PRICE
  // =========================================

  const getItemPrice = (item) => {
    const originalPrice =
      Number(item.price || 0);

    const discountedPrice =
      Number(item.discountedPrice || 0);

    if (
      discountedPrice > 0 &&
      discountedPrice < originalPrice
    ) {
      return discountedPrice;
    }

    return originalPrice;
  };

  // =========================================
  // TOTALS
  // =========================================

  const subtotal =
    cartItems.reduce(
      (total, item) =>
        total +
        getItemPrice(item) *
          Number(item.quantity || 0),
      0
    );

  const originalTotal =
    cartItems.reduce(
      (total, item) =>
        total +
        Number(item.price || 0) *
          Number(item.quantity || 0),
      0
    );

  const productDiscount =
    originalTotal - subtotal;

  const couponDiscount =
    Number(appliedCoupon?.discount || 0);

  const totalDiscount =
    productDiscount + couponDiscount;

  const deliveryCharge =
    cartItems.length > 0
      ? 60
      : 0;

  const total =
    Math.max(
      0,
      subtotal -
        couponDiscount +
        deliveryCharge
    );

  const totalItems =
    cartItems.reduce(
      (total, item) =>
        total +
        Number(item.quantity || 0),
      0
    );

  // =========================================
  // COUPON
  // =========================================

  const handleApplyCoupon = async () => {
    const code = couponCode.trim();

    if (!code) {
      toast.error(
        "Please enter a coupon code."
      );
      return;
    }

    const authToken =
      token ||
      localStorage.getItem(
        "greenbasket-token"
      );

    if (!authToken) {
      toast.error(
        "Please login before applying a coupon."
      );
      return;
    }

    try {
      setIsApplyingCoupon(true);

      const response =
        await validateCoupon(
          code,
          subtotal,
          authToken
        );

      if (!response?.valid) {
        throw new Error(
          response?.message ||
            "Invalid coupon."
        );
      }

      setAppliedCoupon({
        ...response.coupon,
      });

      toast.success(
        `${response.coupon.code} applied successfully.`
      );
    } catch (error) {
      console.error(
        "Coupon validation error:",
        error.response?.data || error
      );

      setAppliedCoupon(null);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to apply coupon."
      );
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");

    toast.info(
      "Coupon removed."
    );
  };

  // =========================================
  // PLACE ORDER
  // =========================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    const authToken =
      token ||
      localStorage.getItem(
        "greenbasket-token"
      );

    if (!user?.id) {
      toast.error(
        "Please login before placing your order."
      );

      navigate("/login", {
        state: {
          from: location,
        },
      });

      return;
    }

    if (!authToken) {
      toast.error(
        "Your session has expired. Please login again."
      );

      navigate("/login", {
        state: {
          from: location,
        },
      });

      return;
    }

    if (cartItems.length === 0) {
      toast.error(
        "Your cart is empty."
      );

      navigate("/cart");

      return;
    }

    const formData =
      new FormData(
        event.currentTarget
      );

    const name =
      formData
        .get("name")
        ?.trim();

    const phone =
      formData
        .get("phone")
        ?.trim();

    const address =
      formData
        .get("address")
        ?.trim();

    const paymentMethod =
      formData.get(
        "paymentMethod"
      );

    if (
      !name ||
      !phone ||
      !address
    ) {
      toast.error(
        "Please complete all delivery information."
      );

      return;
    }

    // =======================================
    // ORDER DATA
    // =======================================

    const orderData = {
      items: cartItems.map(
        (item) => ({
          productId:
            item._id,

          image:
            item.image ||
            item.imageUrl ||
            null,

          storeId:
            item.storeId,

          storeName:
            item.storeName ||
            "GreenBasket Store",

          name:
            item.name,

          quantity:
            Number(
              item.quantity
            ),

          price:
            getItemPrice(item),

          originalPrice:
            Number(
              item.price || 0
            ),

          discountedPrice:
            Number(
              item.discountedPrice ||
                0
            ) || null,
        })
      ),

      subtotal,

      discount:
        totalDiscount,

      productDiscount,

      couponDiscount,

      couponCode:
        appliedCoupon?.code ||
        null,

      deliveryCharge,

      total,

      deliveryAddress: {
        name,
        phone,
        address,
      },

      paymentMethod:
        paymentMethod ||
        "cod",
    };

    try {
      setIsSubmitting(true);

      // =======================================
      // CREATE ORDER
      // =======================================

      const response =
        await createOrder(
          orderData,
          authToken
        );

      // =======================================
      // COD
      // =======================================

      if (
        paymentMethod === "cod"
      ) {
        toast.success(
          response.message ||
            "Order placed successfully!"
        );

        clearCart();

        navigate(
          "/dashboard/orders"
        );

        return;
      }

      // =======================================
      // STRIPE
      // =======================================

      if (
        paymentMethod ===
        "stripe"
      ) {
        const orderId =
          response.orderId ||
          response._id ||
          response.order?._id;

        if (!orderId) {
          throw new Error(
            "Order was created but order ID was not returned."
          );
        }

        const stripeResponse =
          await createStripeCheckoutSession(
            {
              orderId,

              items:
                cartItems.map(
                  (item) => ({
                    name:
                      item.name,

                    price:
                      getItemPrice(
                        item
                      ),

                    quantity:
                      Number(
                        item.quantity
                      ),
                  })
                ),

              deliveryCharge,

              couponCode:
                appliedCoupon?.code ||
                null,

              couponDiscount,
            },
            authToken
          );

        if (
          !stripeResponse.checkoutUrl
        ) {
          throw new Error(
            "Stripe checkout URL was not returned."
          );
        }

        window.location.href =
          stripeResponse.checkoutUrl;

        return;
      }

      throw new Error(
        "Invalid payment method."
      );
    } catch (error) {
      console.error(
        "Checkout error:",
        error.response?.data ||
          error
      );

      toast.error(
        error.response?.data
          ?.message ||
          error.message ||
          "Failed to process your order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // =========================================
  // EMPTY CART
  // =========================================

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="checkout-empty">
            <div className="checkout-empty-icon">
              <ShoppingBag size={36} />
            </div>

            <span className="section-eyebrow">
              CHECKOUT
            </span>

            <h1>
              Your Cart is Empty
            </h1>

            <p>
              Add some grocery items
              to your cart before
              proceeding to checkout.
            </p>

            <button
              type="button"
              className="checkout-back-button"
              onClick={() =>
                navigate("/shop")
              }
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">

        {/* BACK LINK */}

        <button
          type="button"
          className="checkout-back-link"
          onClick={() =>
            navigate("/cart")
          }
        >
          <ArrowLeft size={16} />
          <span>
            Back to Cart
          </span>
        </button>

        {/* HEADER */}

        <div className="checkout-header">
          <div>
            <span className="section-eyebrow">
              CHECKOUT
            </span>

            <h1 className="checkout-title">
              Complete Your Order
            </h1>

            <p className="checkout-description">
              Enter your delivery
              information and review
              your order before placing
              it.
            </p>
          </div>

          <div className="checkout-items-count">
            <ShoppingBag size={15} />

            <span>
              {totalItems} item
              {totalItems === 1
                ? ""
                : "s"}
            </span>
          </div>
        </div>

        {/* CONTENT */}

        <div className="checkout-grid">

          {/* LEFT */}

          <section className="checkout-form-card">

            <div className="checkout-card-header">
              <div className="checkout-card-icon">
                <MapPin size={19} />
              </div>

              <div>
                <h2>
                  Delivery Information
                </h2>

                <span>
                  Where should we deliver
                  your order?
                </span>
              </div>
            </div>

            <form
              onSubmit={
                handleSubmit
              }
            >

              {/* NAME */}

              <div className="checkout-form-group">
                <label htmlFor="name">
                  Full Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  defaultValue={
                    user?.name || ""
                  }
                  placeholder="Enter your full name"
                  required
                />
              </div>

              {/* PHONE */}

              <div className="checkout-form-group">
                <label htmlFor="phone">
                  Phone Number
                </label>

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  required
                />
              </div>

              {/* ADDRESS */}

              <div className="checkout-form-group">
                <label htmlFor="address">
                  Delivery Address
                </label>

                <textarea
                  id="address"
                  name="address"
                  rows="4"
                  placeholder="Enter your complete delivery address"
                  required
                />
              </div>

              {/* PAYMENT */}

              <div className="checkout-payment-method">

                <div className="checkout-payment-header">
                  <div>
                    <h3>
                      Payment Method
                    </h3>

                    <span>
                      Choose how you want
                      to pay.
                    </span>
                  </div>

                  <CreditCard
                    size={19}
                  />
                </div>

                {/* COD */}

                <label
                  className={`checkout-payment-option ${
                    selectedPaymentMethod ===
                    "cod"
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={
                      selectedPaymentMethod ===
                      "cod"
                    }
                    onChange={(
                      event
                    ) =>
                      setSelectedPaymentMethod(
                        event.target
                          .value
                      )
                    }
                  />

                  <div className="checkout-payment-option-icon">
                    <Truck size={18} />
                  </div>

                  <span>
                    <strong>
                      Cash on Delivery
                    </strong>

                    <small>
                      Pay when your order
                      is delivered.
                    </small>
                  </span>

                  {selectedPaymentMethod ===
                    "cod" && (
                    <CheckCircle2
                      size={18}
                      className="checkout-selected-icon"
                    />
                  )}
                </label>

                {/* STRIPE */}

                <label
                  className={`checkout-payment-option ${
                    selectedPaymentMethod ===
                    "stripe"
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={
                      selectedPaymentMethod ===
                      "stripe"
                    }
                    onChange={(
                      event
                    ) =>
                      setSelectedPaymentMethod(
                        event.target
                          .value
                      )
                    }
                  />

                  <div className="checkout-payment-option-icon">
                    <CreditCard
                      size={18}
                    />
                  </div>

                  <span>
                    <strong>
                      Pay Online with Stripe
                    </strong>

                    <small>
                      Secure online payment
                      using Stripe.
                    </small>
                  </span>

                  {selectedPaymentMethod ===
                    "stripe" && (
                    <CheckCircle2
                      size={18}
                      className="checkout-selected-icon"
                    />
                  )}
                </label>
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="checkout-place-order-button"
                disabled={
                  isSubmitting
                }
              >
                {isSubmitting
                  ? "Processing..."
                  : selectedPaymentMethod ===
                      "stripe"
                    ? "Continue to Payment"
                    : "Place Order"}
              </button>

              <div className="checkout-secure-note">
                <ShieldCheck
                  size={15}
                />

                <span>
                  Your information is
                  securely processed and
                  protected.
                </span>
              </div>

            </form>
          </section>

          {/* RIGHT */}

          <aside className="checkout-summary-card">

            <div className="checkout-summary-header">
              <div className="checkout-summary-icon">
                <ShoppingBag size={18} />
              </div>

              <div>
                <h2>
                  Order Summary
                </h2>

                <span>
                  {totalItems} item
                  {totalItems === 1
                    ? ""
                    : "s"} in your cart
                </span>
              </div>
            </div>

            {/* ITEMS */}

            <div className="checkout-summary-items">
              {cartItems.map(
                (item) => {
                  const itemPrice =
                    getItemPrice(
                      item
                    );

                  const itemTotal =
                    itemPrice *
                    Number(
                      item.quantity
                    );

                  return (
                    <div
                      className="checkout-summary-item"
                      key={
                        item._id
                      }
                    >
                      <div className="checkout-summary-item-info">

                        <div className="checkout-summary-item-image">
                          {item.image ? (
                            <img
                              src={
                                item.image
                              }
                              alt={
                                item.name
                              }
                            />
                          ) : (
                            <ShoppingBag
                              size={15}
                            />
                          )}
                        </div>

                        <div>
                          <strong>
                            {item.name}
                          </strong>

                          <span>
                            ×{" "}
                            {
                              item.quantity
                            }
                          </span>
                        </div>
                      </div>

                      <strong>
                        ৳
                        {itemTotal.toLocaleString()}
                      </strong>
                    </div>
                  );
                }
              )}
            </div>

            {/* COUPON */}

            <div className="checkout-coupon-section">

              <div className="checkout-coupon-header">
                <div>
                  <Tag size={17} />
                  <strong>
                    Have a coupon?
                  </strong>
                </div>
              </div>

              {appliedCoupon ? (
                <div className="checkout-applied-coupon">
                  <div>
                    <strong>
                      {appliedCoupon.code}
                    </strong>

                    <span>
                      ৳
                      {couponDiscount.toLocaleString()}{" "}
                      discount applied
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={
                      handleRemoveCoupon
                    }
                    aria-label="Remove coupon"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="checkout-coupon-input-row">
                  <input
                    type="text"
                    value={
                      couponCode
                    }
                    onChange={(
                      event
                    ) =>
                      setCouponCode(
                        event.target
                          .value
                          .toUpperCase()
                      )
                    }
                    placeholder="Enter coupon code"
                    disabled={
                      isApplyingCoupon
                    }
                  />

                  <button
                    type="button"
                    onClick={
                      handleApplyCoupon
                    }
                    disabled={
                      isApplyingCoupon
                    }
                  >
                    {isApplyingCoupon
                      ? "Applying..."
                      : "Apply"}
                  </button>
                </div>
              )}
            </div>

            {/* TOTALS */}

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>
                Subtotal
              </span>

              <strong>
                ৳
                {subtotal.toLocaleString()}
              </strong>
            </div>

            {productDiscount > 0 && (
              <div className="checkout-summary-row">
                <span>
                  Product Discount
                </span>

                <strong className="checkout-discount">
                  -৳
                  {productDiscount.toLocaleString()}
                </strong>
              </div>
            )}

            {couponDiscount > 0 && (
              <div className="checkout-summary-row">
                <span>
                  Coupon Discount
                </span>

                <strong className="checkout-discount">
                  -৳
                  {couponDiscount.toLocaleString()}
                </strong>
              </div>
            )}

            <div className="checkout-summary-row">
              <span>
                Delivery
              </span>

              <strong>
                ৳
                {deliveryCharge.toLocaleString()}
              </strong>
            </div>

            <div className="checkout-summary-total">
              <span>
                Total
              </span>

              <strong>
                ৳
                {total.toLocaleString()}
              </strong>
            </div>

            <div className="checkout-delivery-note">
              <Truck size={15} />

              <span>
                Estimated delivery charge:
                ৳60
              </span>
            </div>

          </aside>
        </div>
      </div>
    </div>
  );
}

export default Checkout;