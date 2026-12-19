import { useEffect, useState } from "react";

import {
  ShoppingBag,
  Clock3,
  CheckCircle2,
  Truck,
  ChevronRight,
  CalendarDays,
  CreditCard,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

import {
  getOrdersByUser,
} from "../../services/orderService";

function CustomerDashboard() {
  const navigate = useNavigate();

  const { user, token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      if (!user?.id || !token) {
        if (!cancelled) {
          setIsLoading(false);
        }

        return;
      }

      try {
        const data =
          await getOrdersByUser(
            user.id,
            token
          );

        if (cancelled) {
          return;
        }

        setOrders(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Failed to load customer orders:",
          error.response?.data ||
            error
        );

        setOrders([]);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [user?.id, token]);

  /* =========================
     ORDER STATISTICS
  ========================= */

  const totalOrders =
    orders.length;

  const activeOrders =
    orders.filter(
      (order) =>
        order.status === "pending" ||
        order.status === "confirm" ||
        order.status ===
          "Ready for Delivery"
    ).length;

  const outForDeliveryOrders =
    orders.filter(
      (order) =>
        order.status ===
        "Out for Delivery"
    ).length;

  const deliveredOrders =
    orders.filter(
      (order) =>
        order.status ===
        "Delivered"
    ).length;

  /* =========================
     RECENT ORDERS
  ========================= */

  const recentOrders =
    orders.slice(0, 5);

  /* =========================
     STATUS LABEL
  ========================= */

  const getStatusLabel = (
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

  /* =========================
     STATUS CLASS
  ========================= */

  const getStatusClass = (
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

  /* =========================
     PAYMENT METHOD
  ========================= */

  const getPaymentMethodLabel =
    (paymentMethod) => {
      switch (paymentMethod) {
        case "stripe":
          return "Stripe";

        case "cod":
          return "Cash on Delivery";

        default:
          return paymentMethod ||
            "Not specified";
      }
    };

  /* =========================
     PAYMENT STATUS
  ========================= */

  const getPaymentStatusLabel =
    (paymentStatus) => {
      switch (paymentStatus) {
        case "Paid":
        case "paid":
          return "Paid";

        case "Pending":
          return "Pending";

        case "unpaid":
          return "Unpaid";

        default:
          return paymentStatus ||
            "Unknown";
      }
    };

  const getPaymentStatusClass =
    (paymentStatus) => {
      switch (paymentStatus) {
        case "Paid":
        case "paid":
          return "paid";

        case "Pending":
          return "pending";

        case "unpaid":
          return "unpaid";

        default:
          return "unknown";
      }
    };

  /* =========================
     DATE
  ========================= */

  const formatDate = (
    date
  ) => {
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

  return (
    <div className="dashboard-page">
      <div className="container">

        {/* =========================
            HEADER
        ========================= */}

        <div className="customer-dashboard-header">

          <div>
            <span className="section-eyebrow">
              CUSTOMER DASHBOARD
            </span>

            <h1 className="dashboard-title">
              Welcome back,{" "}
              {user?.name ||
                "Customer"}{" "}
              👋
            </h1>

            <p className="dashboard-description">
              Manage your orders,
              track deliveries,
              and keep your
              grocery shopping
              organized.
            </p>
          </div>

          {!isLoading &&
            orders.length > 0 && (
              <button
                type="button"
                className="customer-dashboard-orders-button"
                onClick={() =>
                  navigate(
                    "/dashboard/orders"
                  )
                }
              >
                View All Orders
                <ChevronRight
                  size={16}
                />
              </button>
            )}

        </div>

        {/* =========================
            STATISTICS
        ========================= */}

        <div className="customer-dashboard-stats">

          {/* Total */}

          <div className="customer-stat-card">

            <div className="customer-stat-icon">
              <ShoppingBag
                size={21}
              />
            </div>

            <div className="customer-stat-content">

              <span>
                Total Orders
              </span>

              <strong>
                {isLoading
                  ? "..."
                  : totalOrders}
              </strong>

              <small>
                All orders placed
              </small>

            </div>

          </div>

          {/* Active */}

          <div className="customer-stat-card">

            <div className="customer-stat-icon">
              <Clock3
                size={21}
              />
            </div>

            <div className="customer-stat-content">

              <span>
                Active Orders
              </span>

              <strong>
                {isLoading
                  ? "..."
                  : activeOrders}
              </strong>

              <small>
                Currently processing
              </small>

            </div>

          </div>

          {/* Delivery */}

          <div className="customer-stat-card">

            <div className="customer-stat-icon">
              <Truck
                size={21}
              />
            </div>

            <div className="customer-stat-content">

              <span>
                Out for Delivery
              </span>

              <strong>
                {isLoading
                  ? "..."
                  : outForDeliveryOrders}
              </strong>

              <small>
                On the way to you
              </small>

            </div>

          </div>

          {/* Delivered */}

          <div className="customer-stat-card">

            <div className="customer-stat-icon">
              <CheckCircle2
                size={21}
              />
            </div>

            <div className="customer-stat-content">

              <span>
                Delivered
              </span>

              <strong>
                {isLoading
                  ? "..."
                  : deliveredOrders}
              </strong>

              <small>
                Successfully completed
              </small>

            </div>

          </div>

        </div>

        {/* =========================
            RECENT ORDERS
        ========================= */}

        <section className="customer-recent-orders">

          <div className="customer-section-header">

            <div>
              <span className="section-eyebrow">
                ORDER ACTIVITY
              </span>

              <h2>
                Recent Orders
              </h2>

              <p>
                Keep track of your
                latest grocery
                purchases.
              </p>
            </div>

            {orders.length > 5 && (
              <button
                type="button"
                className="customer-section-link"
                onClick={() =>
                  navigate(
                    "/dashboard/orders"
                  )
                }
              >
                View All
                <ChevronRight
                  size={15}
                />
              </button>
            )}

          </div>

          {/* LOADING */}

          {isLoading ? (
            <div className="customer-dashboard-loading">

              <div className="customer-dashboard-loading-icon">
                <Clock3
                  size={23}
                />
              </div>

              <div>
                <strong>
                  Loading recent
                  orders...
                </strong>

                <span>
                  Please wait while
                  we fetch your
                  order activity.
                </span>
              </div>

            </div>
          ) : recentOrders.length ===
            0 ? (

            /* EMPTY */

            <div className="customer-dashboard-empty">

              <div className="customer-dashboard-empty-icon">
                <ShoppingBag
                  size={28}
                />
              </div>

              <h3>
                No orders yet
              </h3>

              <p>
                Once you place
                your first grocery
                order, you can
                track it from your
                dashboard.
              </p>

              <button
                type="button"
                className="customer-start-shopping-button"
                onClick={() =>
                  navigate("/shop")
                }
              >
                Start Shopping
              </button>

            </div>
          ) : (

            /* ORDERS */

            <div className="customer-orders-list">

              {recentOrders.map(
                (order) => (
                  <article
                    className="customer-order-card"
                    key={
                      order._id
                    }
                  >

                    {/* ORDER HEADER */}

                    <div className="customer-order-header">

                      <div className="customer-order-identity">

                        <div className="customer-order-icon">
                          <ShoppingBag
                            size={
                              19
                            }
                          />
                        </div>

                        <div>
                          <span>
                            ORDER ID
                          </span>

                          <strong>
                            #
                            {order._id?.slice(
                              -8
                            )}
                          </strong>

                          <div className="customer-order-date">
                            <CalendarDays
                              size={
                                13
                              }
                            />

                            <span>
                              {formatDate(
                                order.createdAt
                              )}
                            </span>

                            <span>
                              •
                            </span>

                            <span>
                              {order
                                .items
                                ?.length ||
                                0}{" "}
                              item
                              {order
                                .items
                                ?.length ===
                              1
                                ? ""
                                : "s"}
                            </span>
                          </div>
                        </div>

                      </div>

                      <div className="customer-order-total">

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

                    </div>

                    {/* ORDER DETAILS */}

                    <div className="customer-order-details">

                      {/* Status */}

                      <div className="customer-order-detail">

                        <span>
                          ORDER STATUS
                        </span>

                        <span
                          className={`customer-order-status customer-order-status-${getStatusClass(
                            order.status
                          )}`}
                        >
                          <span className="customer-order-status-dot" />

                          {getStatusLabel(
                            order.status
                          )}
                        </span>

                      </div>

                      {/* Payment */}

                      <div className="customer-order-detail">

                        <span>
                          PAYMENT
                        </span>

                        <div className="customer-order-payment">

                          <CreditCard
                            size={
                              14
                            }
                          />

                          <span>
                            {getPaymentMethodLabel(
                              order.paymentMethod
                            )}
                          </span>

                        </div>

                      </div>

                      {/* Payment Status */}

                      <div className="customer-order-detail">

                        <span>
                          PAYMENT STATUS
                        </span>

                        <span
                          className={`customer-order-payment-status customer-order-payment-status-${getPaymentStatusClass(
                            order.paymentStatus
                          )}`}
                        >
                          {getPaymentStatusLabel(
                            order.paymentStatus
                          )}
                        </span>

                      </div>

                    </div>

                    {/* FOOTER */}

                    <div className="customer-order-footer">

                      <span className="customer-order-footer-message">
                        {order.paymentStatus ===
                        "Paid"
                          ? "Payment completed successfully"
                          : order.status ===
                              "Delivered"
                            ? "Order delivered successfully"
                            : "Order is being processed"}
                      </span>

                      <button
                        type="button"
                        className="customer-order-view-button"
                        onClick={() =>
                          navigate(
                            `/dashboard/orders/${order._id}`
                          )
                        }
                      >
                        View Details

                        <ChevronRight
                          size={
                            15
                          }
                        />
                      </button>

                    </div>

                  </article>
                )
              )}

            </div>
          )}

        </section>

      </div>
    </div>
  );
}

export default CustomerDashboard;