import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertTriangle,
  Banknote,
  Boxes,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import { getAdminOverview } from "../../services/adminService";

function AdminDashboard() {
  const { user, token } =
    useAuth();

  const [dashboardData, setDashboardData] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [hasError, setHasError] =
    useState(false);

  const loadDashboard =
    useCallback(async () => {
      if (!token) {
        setDashboardData(null);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const data =
          await getAdminOverview(
            token
          );

        setDashboardData(
          data || null
        );

        setHasError(false);
      } catch (error) {
        console.error(
          "Failed to load admin dashboard:",
          error.response?.data ||
            error
        );

        setDashboardData(null);
        setHasError(true);

        toast.error(
          error.response?.data
            ?.message ||
            "Failed to load admin dashboard."
        );
      } finally {
        setIsLoading(false);
      }
    }, [token]);

  useEffect(() => {
    let cancelled = false;

    const fetchDashboard =
      async () => {
        if (!token) {
          if (!cancelled) {
            setDashboardData(
              null
            );

            setIsLoading(false);
          }

          return;
        }

        try {
          setIsLoading(true);

          const data =
            await getAdminOverview(
              token
            );

          if (cancelled) {
            return;
          }

          setDashboardData(
            data || null
          );

          setHasError(false);
        } catch (error) {
          if (cancelled) {
            return;
          }

          console.error(
            "Failed to load admin dashboard:",
            error.response?.data ||
              error
          );

          setDashboardData(
            null
          );

          setHasError(true);

          toast.error(
            error.response?.data
              ?.message ||
              "Failed to load admin dashboard."
          );
        } finally {
          if (!cancelled) {
            setIsLoading(false);
          }
        }
      };

    fetchDashboard();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const stats =
    dashboardData?.stats || {};

  const recentOrders =
    Array.isArray(
      dashboardData?.recentOrders
    )
      ? dashboardData.recentOrders
      : [];

  const formatAmount = (
    amount
  ) => {
    return Number(
      amount || 0
    ).toLocaleString(
      "en-BD"
    );
  };

  const formatDate = (
    date
  ) => {
    if (!date) {
      return "N/A";
    }

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString(
      "en-BD",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const getStatusInfo = (
    status
  ) => {
    switch (status) {
      case "pending":
        return {
          label: "Pending",
          className:
            "pending",
        };

      case "confirm":
        return {
          label: "Confirmed",
          className:
            "confirmed",
        };

      case "Ready for Delivery":
        return {
          label:
            "Ready for Delivery",
          className: "ready",
        };

      case "Out for Delivery":
        return {
          label:
            "Out for Delivery",
          className:
            "delivery",
        };

      case "Delivered":
        return {
          label: "Delivered",
          className:
            "delivered",
        };

      case "cancel":
      case "cancelled":
        return {
          label: "Cancelled",
          className:
            "cancelled",
        };

      default:
        return {
          label:
            status || "Unknown",
          className:
            "default",
        };
    }
  };

  const statCards = [
    {
      label: "Total Users",
      value:
        stats.totalUsers ?? 0,
      icon: Users,
      className: "users",
    },
    {
      label: "Total Stores",
      value:
        stats.totalStores ?? 0,
      icon: Store,
      className: "stores",
    },
    {
      label: "Total Products",
      value:
        stats.totalProducts ?? 0,
      icon: Package,
      className: "products",
    },
    {
      label: "Total Orders",
      value:
        stats.totalOrders ?? 0,
      icon: ShoppingBag,
      className: "orders",
    },
    {
      label: "Pending Orders",
      value:
        stats.pendingOrders ?? 0,
      icon: Clock3,
      className: "pending",
    },
    {
      label: "Delivered Orders",
      value:
        stats.completedOrders ??
        0,
      icon: CheckCircle2,
      className:
        "completed",
    },
    {
      label: "Active Stores",
      value:
        stats.activeStores ?? 0,
      icon: Boxes,
      className:
        "active-stores",
    },
    {
      label: "Total Sales",
      value: `৳${formatAmount(
        stats.totalSales
      )}`,
      icon: Banknote,
      className: "sales",
    },
  ];

  return (
    <div className="dashboard-page admin-dashboard-page">
      <div className="container">

        {/* HEADER */}

        <div className="admin-dashboard-header">

          <div>
            <div className="admin-dashboard-eyebrow">
              <Store size={14} />

              <span>
                ADMINISTRATOR DASHBOARD
              </span>
            </div>

            <h1 className="dashboard-title">
              Welcome back,{" "}
              {user?.name ||
                "Administrator"}{" "}
              👋
            </h1>

            <p className="dashboard-description">
              Monitor GreenBasket activity,
              stores, users, orders, and
              platform sales from one place.
            </p>
          </div>

          <button
            type="button"
            className="admin-dashboard-refresh"
            onClick={
              loadDashboard
            }
            disabled={isLoading}
          >
            <RefreshCw
              size={15}
              className={
                isLoading
                  ? "spin"
                  : ""
              }
            />

            Refresh
          </button>

        </div>

        {/* ERROR */}

        {hasError && (
          <div className="admin-dashboard-error">

            <AlertTriangle
              size={18}
            />

            <div>
              <strong>
                Dashboard data could not
                be loaded
              </strong>

              <span>
                Please refresh the page
                and try again.
              </span>
            </div>

          </div>
        )}

        {/* STATS */}

        <section className="admin-dashboard-stats">

          {statCards.map(
            (stat) => {
              const Icon =
                stat.icon;

              return (
                <div
                  className={`admin-stat-card admin-stat-${stat.className}`}
                  key={
                    stat.label
                  }
                >

                  <div className="admin-stat-icon">
                    <Icon
                      size={19}
                    />
                  </div>

                  <div className="admin-stat-content">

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

        {/* LOWER CONTENT */}

        <section className="admin-dashboard-content">

          {/* RECENT ORDERS */}

          <div className="admin-dashboard-panel">

            <div className="admin-dashboard-panel-header">

              <div>
                <span className="section-eyebrow">
                  ORDER ACTIVITY
                </span>

                <h2>
                  Recent Orders
                </h2>

                <p>
                  Latest orders across
                  GreenBasket.
                </p>
              </div>

            </div>

            {isLoading ? (
              <div className="admin-dashboard-panel-loading">
                <ShoppingBag
                  size={22}
                />

                <span>
                  Loading recent
                  orders...
                </span>
              </div>
            ) : recentOrders.length ===
              0 ? (
              <div className="admin-dashboard-panel-empty">
                <ShoppingBag
                  size={25}
                />

                <strong>
                  No orders yet
                </strong>

                <span>
                  Recent customer
                  orders will appear
                  here.
                </span>
              </div>
            ) : (
              <div className="admin-recent-orders">

                {recentOrders.map(
                  (order) => {
                    const status =
                      getStatusInfo(
                        order.status
                      );

                    return (
                      <div
                        className="admin-recent-order"
                        key={
                          order._id
                        }
                      >

                        <div className="admin-recent-order-left">

                          <div className="admin-recent-order-icon">
                            <ShoppingBag
                              size={15}
                            />
                          </div>

                          <div>
                            <strong>
                              #
                              {order._id
                                ?.slice(
                                  -8
                                )
                                .toUpperCase()}
                            </strong>

                            <span>
                              {formatDate(
                                order.createdAt
                              )}
                            </span>
                          </div>

                        </div>

                        <div className="admin-recent-order-middle">

                          <strong>
                            {order
                              .deliveryAddress
                              ?.name ||
                              order.customerName ||
                              "Customer"}
                          </strong>

                          <span>
                            {order.items
                              ?.length ||
                              0}{" "}
                            product
                            {order.items
                              ?.length ===
                            1
                              ? ""
                              : "s"}
                          </span>

                        </div>

                        <div className="admin-recent-order-right">

                          <strong>
                            ৳
                            {formatAmount(
                              order.total
                            )}
                          </strong>

                          <span
                            className={`admin-order-status ${status.className}`}
                          >
                            {status.label}
                          </span>

                        </div>

                      </div>
                    );
                  }
                )}

              </div>
            )}

          </div>

          {/* PLATFORM OVERVIEW */}

          <div className="admin-dashboard-panel">

            <div className="admin-dashboard-panel-header">

              <div>
                <span className="section-eyebrow">
                  PLATFORM OVERVIEW
                </span>

                <h2>
                  Platform Health
                </h2>

                <p>
                  Current GreenBasket
                  platform activity.
                </p>
              </div>

            </div>

            <div className="admin-platform-overview">

              <div className="admin-platform-row">

                <div className="admin-platform-row-label">
                  <span>
                    Store Managers
                  </span>

                  <strong>
                    {isLoading
                      ? "—"
                      : stats.totalManagers ??
                        0}
                  </strong>
                </div>

                <div className="admin-progress">
                  <span
                    style={{
                      width: `${
                        stats.totalManagers
                          ? Math.min(
                              100,
                              (stats.activeManagers /
                                stats.totalManagers) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <small>
                  {stats.activeManagers ??
                    0}{" "}
                  active
                </small>

              </div>

              <div className="admin-platform-row">

                <div className="admin-platform-row-label">
                  <span>
                    Paid Orders
                  </span>

                  <strong>
                    {isLoading
                      ? "—"
                      : stats.paidOrders ??
                        0}
                  </strong>
                </div>

                <div className="admin-progress">
                  <span
                    style={{
                      width: `${
                        stats.totalOrders
                          ? Math.min(
                              100,
                              (stats.paidOrders /
                                stats.totalOrders) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>

                <small>
                  of total orders
                </small>

              </div>

              <div className="admin-platform-highlight">

                <div className="admin-platform-highlight-icon">
                  <Banknote
                    size={20}
                  />
                </div>

                <div>
                  <span>
                    Platform Sales
                  </span>

                  <strong>
                    ৳
                    {formatAmount(
                      stats.totalSales
                    )}
                  </strong>
                </div>

              </div>

            </div>

          </div>

        </section>

      </div>
    </div>
  );
}

export default AdminDashboard;