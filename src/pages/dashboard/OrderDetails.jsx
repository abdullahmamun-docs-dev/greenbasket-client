import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  CalendarDays,
  ShoppingBag,
  CircleDollarSign,
  Truck,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import {
  getOrdersByUser,
} from "../../services/orderService";

function OrderDetails() {
  const { orderId } = useParams();

  const {
    user,
    token,
  } = useAuth();

  const navigate = useNavigate();

  const [order, setOrder] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadOrder = async () => {
      if (!user?.id || !token) {
        if (!cancelled) {
          setIsLoading(false);
        }

        return;
      }

      try {
        const orders =
          await getOrdersByUser(
            user.id,
            token
          );

        if (cancelled) {
          return;
        }

        const selectedOrder =
          orders.find(
            (item) =>
              item._id === orderId
          );

        if (!selectedOrder) {
          toast.error(
            "Order not found."
          );

          navigate(
            "/dashboard/orders"
          );

          return;
        }

        setOrder(
          selectedOrder
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load order:",
          error.response?.data ||
            error
        );

        toast.error(
          error.response?.data
            ?.message ||
            "Failed to load order details."
        );

        navigate(
          "/dashboard/orders"
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadOrder();

    return () => {
      cancelled = true;
    };
  }, [
    user?.id,
    token,
    orderId,
    navigate,
  ]);

  if (isLoading) {
    return (
      <div className="dashboard-page">
        <div className="container">

          <div className="order-details-loading">

            <div className="order-details-loading-icon">
              <Package size={24} />
            </div>

            <div>
              <strong>
                Loading order details...
              </strong>

              <span>
                Please wait while we fetch
                your order information.
              </span>
            </div>

          </div>

        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const paymentMethod =
    order.paymentMethod === "cod"
      ? "Cash on Delivery"
      : order.paymentMethod === "stripe"
        ? "Stripe"
        : order.paymentMethod ||
          "Not specified";

  const paymentStatus =
    order.paymentStatus === "Paid"
      ? "Paid"
      : order.paymentStatus === "Pending"
        ? "Pending"
        : order.paymentStatus === "unpaid"
          ? "Unpaid"
          : order.paymentStatus ||
            "Unknown";

  const getOrderStatusLabel = (
    status
  ) => {
    switch (status) {
      case "pending":
        return "Pending";

      case "confirm":
        return "Confirmed";

      case "Ready for Delivery":
        return "Ready for Delivery";

      case "Out for Delivery":
        return "Out for Delivery";

      case "Delivered":
        return "Delivered";

      case "cancelled":
      case "cancel":
        return "Cancelled";

      default:
        return status || "Unknown";
    }
  };

  const getOrderStatusClass = (
    status
  ) => {
    switch (status) {
      case "pending":
        return "pending";

      case "confirm":
        return "confirmed";

      case "Ready for Delivery":
        return "ready";

      case "Out for Delivery":
        return "delivery";

      case "Delivered":
        return "delivered";

      case "cancelled":
      case "cancel":
        return "cancelled";

      default:
        return "default";
    }
  };

  const getPaymentStatusClass = (
    status
  ) => {
    switch (status) {
      case "Paid":
      case "paid":
        return "paid";

      case "Pending":
      case "pending":
        return "pending";

      case "unpaid":
      case "Unpaid":
        return "unpaid";

      default:
        return "unknown";
    }
  };

  const formatDate = (date) => {
    if (!date) {
      return "Date unavailable";
    }

    return new Date(
      date
    ).toLocaleDateString(
      "en-BD",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatPaidAt = (
    date
  ) => {
    if (!date) {
      return "Not available";
    }

    return new Date(
      date
    ).toLocaleString(
      "en-BD",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }
    );
  };

  return (
    <div className="dashboard-page">
      <div className="container">

        {/* BACK LINK */}

        <button
          type="button"
          className="order-details-back-link"
          onClick={() =>
            navigate(
              "/dashboard/orders"
            )
          }
        >
          <ArrowLeft size={15} />

          <span>
            My Orders
          </span>
        </button>

        {/* HEADER */}

        <div className="order-details-header">

          <div className="order-details-heading">

            <span className="section-eyebrow">
              ORDER DETAILS
            </span>

            <h1 className="dashboard-title">
              Order #
              {order._id.slice(-8)}
            </h1>

            <div className="order-details-date">

              <CalendarDays
                size={14}
              />

              <span>
                Placed on{" "}
                {formatDate(
                  order.createdAt
                )}
              </span>

              <span className="order-details-dot">
                •
              </span>

              <span>
                {order.items?.length || 0}{" "}
                item
                {order.items?.length === 1
                  ? ""
                  : "s"}
              </span>

            </div>

          </div>

          <span
            className={`order-details-status order-details-status-${getOrderStatusClass(
              order.status
            )}`}
          >
            <span className="order-details-status-dot" />

            {getOrderStatusLabel(
              order.status
            )}
          </span>

        </div>

        {/* MAIN GRID */}

        <div className="order-details-main-grid">

          {/* LEFT COLUMN */}

          <div className="order-details-main">

            {/* ORDER ITEMS */}

            <section className="order-details-card">

              <div className="order-details-card-header">

                <div className="order-details-card-icon">
                  <ShoppingBag
                    size={18}
                  />
                </div>

                <div>
                  <h2>
                    Order Items
                  </h2>

                  <span>
                    {order.items?.length || 0}{" "}
                    item
                    {order.items?.length === 1
                      ? ""
                      : "s"}{" "}
                    in this order
                  </span>
                </div>

              </div>

              <div className="order-details-items">

                {order.items?.map(
                  (
                    item,
                    index
                  ) => (
                    <div
                      className="order-details-item"
                      key={`${item.productId}-${index}`}
                    >

                      <div className="order-details-item-info">

                        <div className="order-details-item-image">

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
                            <Package
                              size={18}
                            />
                          )}

                        </div>

                        <div className="order-details-item-content">

                          <strong>
                            {item.name}
                          </strong>

                          <span>
                            {item.quantity} × ৳
                            {Number(
                              item.price ||
                                0
                            ).toLocaleString()}
                          </span>

                        </div>

                      </div>

                      <strong className="order-details-item-total">
                        ৳
                        {(
                          Number(
                            item.price ||
                              0
                          ) *
                          Number(
                            item.quantity ||
                              0
                          )
                        ).toLocaleString()}
                      </strong>

                    </div>
                  )
                )}

              </div>

            </section>

            {/* DELIVERY */}

            <section className="order-details-card">

              <div className="order-details-card-header">

                <div className="order-details-card-icon">
                  <MapPin
                    size={18}
                  />
                </div>

                <div>
                  <h2>
                    Delivery Information
                  </h2>

                  <span>
                    Your order will be delivered
                    to this address
                  </span>
                </div>

              </div>

              <div className="order-details-delivery">

                <div className="order-details-delivery-name">
                  <strong>
                    {
                      order
                        .deliveryAddress
                        ?.name ||
                      "Customer"
                    }
                  </strong>

                  <span>
                    {
                      order
                        .deliveryAddress
                        ?.phone ||
                      "Phone not available"
                    }
                  </span>
                </div>

                <div className="order-details-address-box">
                  <MapPin size={16} />

                  <p>
                    {
                      order
                        .deliveryAddress
                        ?.address ||
                      "Delivery address not available"
                    }
                  </p>
                </div>

              </div>

            </section>

            {/* DELIVERY STATUS */}

            <section className="order-details-card">

              <div className="order-details-card-header">

                <div className="order-details-card-icon">
                  <Truck
                    size={18}
                  />
                </div>

                <div>
                  <h2>
                    Delivery Status
                  </h2>

                  <span>
                    Current status of your order
                  </span>
                </div>

              </div>

              <div className="order-details-delivery-status">

                <div
                  className={`order-details-large-status order-details-large-status-${getOrderStatusClass(
                    order.status
                  )}`}
                >
                  <span className="order-details-status-dot" />

                  <div>
                    <strong>
                      {getOrderStatusLabel(
                        order.status
                      )}
                    </strong>

                    <span>
                      {order.status ===
                        "Delivered"
                        ? "Your order has been delivered successfully."
                        : order.status ===
                            "Out for Delivery"
                          ? "Your order is currently on the way."
                          : order.status ===
                              "Ready for Delivery"
                            ? "Your order is ready for delivery."
                            : order.status ===
                                "confirm"
                              ? "Your order has been confirmed by the store."
                              : order.status ===
                                  "cancelled" ||
                                order.status ===
                                  "cancel"
                                ? "This order has been cancelled."
                                : "Your order is waiting for store confirmation."}
                    </span>
                  </div>

                </div>

              </div>

            </section>

          </div>

          {/* RIGHT COLUMN */}

          <aside className="order-details-sidebar">

            {/* SUMMARY */}

            <section className="order-details-summary-card">

              <div className="order-details-summary-header">

                <div>
                  <h2>
                    Order Summary
                  </h2>

                  <span>
                    #{order._id.slice(-8)}
                  </span>
                </div>

              </div>

              <div className="order-details-summary-row">

                <span>
                  Subtotal
                </span>

                <strong>
                  ৳
                  {Number(
                    order.subtotal ||
                      0
                  ).toLocaleString()}
                </strong>

              </div>

              <div className="order-details-summary-row">

                <span>
                  Discount
                </span>

                <strong className="order-details-discount">
                  -৳
                  {Number(
                    order.discount ||
                      0
                  ).toLocaleString()}
                </strong>

              </div>

              <div className="order-details-summary-row">

                <span>
                  Delivery Charge
                </span>

                <strong>
                  ৳
                  {Number(
                    order.deliveryCharge ||
                      0
                  ).toLocaleString()}
                </strong>

              </div>

              <div className="order-details-summary-divider" />

              <div className="order-details-summary-total">

                <span>
                  Total
                </span>

                <strong>
                  ৳
                  {Number(
                    order.total ||
                      0
                  ).toLocaleString()}
                </strong>

              </div>

            </section>

            {/* PAYMENT */}

            <section className="order-details-info-card">

              <div className="order-details-card-header">

                <div className="order-details-card-icon">
                  <CreditCard
                    size={18}
                  />
                </div>

                <div>
                  <h2>
                    Payment Information
                  </h2>

                  <span>
                    Payment details for this order
                  </span>
                </div>

              </div>

              <div className="order-details-payment-content">

                <div className="order-details-info-row">

                  <span>
                    Payment Method
                  </span>

                  <strong>
                    {paymentMethod}
                  </strong>

                </div>

                <div className="order-details-info-row">

                  <span>
                    Payment Status
                  </span>

                  <span
                    className={`order-details-payment-status order-details-payment-status-${getPaymentStatusClass(
                      order.paymentStatus
                    )}`}
                  >
                    {paymentStatus}
                  </span>

                </div>

                {order.transactionId && (
                  <div className="order-details-info-row order-details-transaction-row">

                    <span>
                      Transaction ID
                    </span>

                    <strong
                      title={
                        order.transactionId
                      }
                    >
                      {order.transactionId}
                    </strong>

                  </div>
                )}

                {order.paidAt && (
                  <div className="order-details-info-row">

                    <span>
                      Paid At
                    </span>

                    <strong>
                      {formatPaidAt(
                        order.paidAt
                      )}
                    </strong>

                  </div>
                )}

              </div>

            </section>

            {/* PAID NOTE */}

            {order.paymentStatus ===
              "Paid" && (
              <div className="order-details-paid-note">

                <div className="order-details-paid-icon">
                  <CircleDollarSign
                    size={17}
                  />
                </div>

                <div>

                  <strong>
                    Payment completed
                  </strong>

                  <span>
                    Your payment has been
                    successfully verified.
                  </span>

                </div>

              </div>
            )}

          </aside>

        </div>

      </div>
    </div>
  );
}

export default OrderDetails;