import { useEffect, useState } from "react";

import {
  AlertTriangle,
  Banknote,
  Boxes,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Package,
  ShoppingBag,
  Store,
  XCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import {
  getManagerOrders,
  getManagerStats,
} from "../../services/orderService";

function ManagerDashboard() {
  const { user, token } = useAuth();

  const navigate = useNavigate();

  const [orders, setOrders] =
    useState([]);

  const [stats, setStats] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [hasError, setHasError] =
    useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadDashboardData =
      async () => {
        if (!user?.id || !token) {
          return;
        }

        try {
          const [
            ordersData,
            statsData,
          ] = await Promise.all([
            getManagerOrders(token),
            getManagerStats(token),
          ]);

          if (cancelled) {
            return;
          }

          setOrders(
            Array.isArray(ordersData)
              ? ordersData
              : []
          );

          setStats(
            statsData || null
          );

          setHasError(false);
        } catch (error) {
          if (cancelled) {
            return;
          }

          console.error(
            "Failed to load manager dashboard:",
            error.response?.data ||
              error
          );

          setOrders([]);
          setStats(null);
          setHasError(true);

          toast.error(
            error.response?.data
              ?.message ||
              "Failed to load manager dashboard."
          );
        } finally {
          if (!cancelled) {
            setIsLoading(false);
          }
        }
      };

    loadDashboardData();

    return () => {
      cancelled = true;
    };
  }, [user?.id, token]);

  const getOrderStatusLabel =
    (status) => {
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

  const getOrderStatusClass =
    (status) => {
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

  const statCards = [
    {
      label: "Total Orders",
      value:
        stats?.totalOrders ?? 0,
      icon: ShoppingBag,
      className: "orders",
    },
    {
      label: "Pending Orders",
      value:
        stats?.pendingOrders ?? 0,
      icon: Clock3,
      className: "pending",
    },
    {
      label: "Total Products",
      value:
        stats?.totalProducts ?? 0,
      icon: Package,
      className: "products",
    },
    {
      label: "Completed Orders",
      value:
        stats?.completedOrders ?? 0,
      icon: CheckCircle2,
      className: "completed",
    },
    {
      label: "Available Products",
      value:
        stats?.availableProducts ?? 0,
      icon: Boxes,
      className: "available",
    },
    {
      label: "Low Stock",
      value:
        stats?.lowStockProducts ?? 0,
      icon: AlertTriangle,
      className: "low-stock",
    },
    {
      label: "Out of Stock",
      value:
        stats?.outOfStockProducts ?? 0,
      icon: XCircle,
      className: "out-stock",
    },
    {
      label: "Store Sales",
      value: `৳${Number(
        stats?.totalSales ?? 0
      ).toLocaleString()}`,
      icon: Banknote,
      className: "sales",
    },
  ];

  const recentOrders =
    orders.slice(0, 5);

  return (
    <div className="dashboard-page manager-dashboard-page">
      <div className="container">

        {/* HEADER */}

        <div className="manager-dashboard-header">

          <div>

            <div className="manager-dashboard-eyebrow">
              <Store size={14} />

              <span>
                STORE MANAGER DASHBOARD
              </span>
            </div>

            <h1 className="dashboard-title">
              Welcome back,{" "}
              {user?.name ||
                "Manager"}{" "}
              👋
            </h1>

            <p className="dashboard-description">
              Manage your store products,
              monitor incoming orders, and
              keep your deliveries moving.
            </p>

          </div>

          <div className="manager-dashboard-header-actions">

            <button
              type="button"
              className="manager-dashboard-action-button"
              onClick={() =>
                navigate(
                  "/dashboard/manager/products"
                )
              }
            >
              <Package size={15} />

              Products
            </button>

            <button
              type="button"
              className="manager-dashboard-action-button manager-dashboard-primary-action"
              onClick={() =>
                navigate(
                  "/dashboard/manager/orders"
                )
              }
            >
              <ShoppingBag size={15} />

              Orders
            </button>

          </div>

        </div>

        {/* ERROR */}

        {hasError && (
          <div className="manager-dashboard-error">

            <div>
              <AlertTriangle
                size={17}
              />
            </div>

            <div>
              <strong>
                Dashboard data could not
                be loaded
              </strong>

              <span>
                Please refresh the page or
                try again later.
              </span>
            </div>

          </div>
        )}

        {/* STATS */}

        <section className="manager-dashboard-stats">

          {statCards.map(
            (stat) => {
              const Icon =
                stat.icon;

              return (
                <div
                  className={`manager-stat-card manager-stat-${stat.className}`}
                  key={
                    stat.label
                  }
                >

                  <div className="manager-stat-icon">
                    <Icon size={19} />
                  </div>

                  <div className="manager-stat-content">

                    <span>
                      {stat.label}
                    </span>

                    <strong>
                      {isLoading
                        ? "—"
                        : stat.value}
                    </strong>

                  </div>

                </div>
              );
            }
          )}

        </section>

        {/* RECENT ORDERS */}

        <section className="manager-dashboard-orders-section">

          <div className="manager-dashboard-section-header">

            <div>

              <span className="section-eyebrow">
                ORDER ACTIVITY
              </span>

              <h2>
                Incoming Orders
              </h2>

              <p>
                Monitor your latest customer
                orders and delivery progress.
              </p>

            </div>

            <button
              type="button"
              className="manager-dashboard-view-all"
              onClick={() =>
                navigate(
                  "/dashboard/manager/orders"
                )
              }
            >
              View All Orders

              <ChevronRight
                size={15}
              />
            </button>

          </div>

          {isLoading ? (
            <div className="manager-dashboard-loading">

              <div className="manager-dashboard-loading-icon">
                <ShoppingBag
                  size={22}
                />
              </div>

              <div>
                <strong>
                  Loading orders...
                </strong>

                <span>
                  Please wait while we
                  fetch your latest store
                  orders.
                </span>
              </div>

            </div>
          ) : recentOrders.length ===
            0 ? (
            <div className="manager-dashboard-empty">

              <div className="manager-dashboard-empty-icon">
                <ShoppingBag
                  size={27}
                />
              </div>

              <h3>
                No orders yet
              </h3>

              <p>
                Customer orders for your
                store will appear here.
              </p>

              <button
                type="button"
                className="manager-dashboard-empty-button"
                onClick={() =>
                  navigate(
                    "/dashboard/manager/orders"
                  )
                }
              >
                Open Orders
              </button>

            </div>
          ) : (
            <div className="manager-dashboard-orders">

              {recentOrders.map(
                (order) => (
                  <div
                    className="manager-dashboard-order"
                    key={
                      order._id
                    }
                  >

                    <div className="manager-order-left">

                      <div className="manager-order-icon">
                        <ShoppingBag
                          size={17}
                        />
                      </div>

                      <div className="manager-order-info">

                        <strong>
                          Order #
                          {order._id.slice(
                            -8
                          )}
                        </strong>

                        <div>

                          <span>
                            {order.items
                              ?.length ||
                              0}{" "}
                            item
                            {order.items
                              ?.length ===
                            1
                              ? ""
                              : "s"}
                          </span>

                          <span className="manager-order-separator">
                            •
                          </span>

                          <span>
                            {formatDate(
                              order.createdAt
                            )}
                          </span>

                        </div>

                      </div>

                    </div>

                    <div className="manager-order-right">

                      <strong className="manager-order-total">
                        ৳
                        {Number(
                          order.total ||
                            0
                        ).toLocaleString()}
                      </strong>

                      <span
                        className={`manager-order-status manager-order-status-${getOrderStatusClass(
                          order.status
                        )}`}
                      >
                        <span className="manager-order-status-dot" />

                        {getOrderStatusLabel(
                          order.status
                        )}
                      </span>

                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </section>

      </div>
    </div>
  );
}

export default ManagerDashboard;