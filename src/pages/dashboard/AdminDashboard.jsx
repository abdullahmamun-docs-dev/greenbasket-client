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

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import {
  getAdminAnalytics,
  getAdminOverview,
} from "../../services/adminService";

function AdminDashboard() {
  const { user, token } = useAuth();

  const [dashboardData, setDashboardData] =
    useState(null);

  const [analyticsData, setAnalyticsData] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isAnalyticsLoading, setIsAnalyticsLoading] =
    useState(true);

  const [hasError, setHasError] =
    useState(false);

  const loadDashboard = useCallback(
    async () => {
      if (!token) {
        return;
      }

      try {
        setIsLoading(true);
        setIsAnalyticsLoading(true);
        setHasError(false);

        const [
          overviewResult,
          analyticsResult,
        ] = await Promise.allSettled([
          getAdminOverview(token),
          getAdminAnalytics(token),
        ]);

        // =========================================
        // ADMIN OVERVIEW
        // =========================================

        if (
          overviewResult.status ===
          "fulfilled"
        ) {
          setDashboardData(
            overviewResult.value || null
          );
        } else {
          console.error(
            "Failed to load admin overview:",
            overviewResult.reason
          );

          setDashboardData(null);
        }

        // =========================================
        // ADMIN ANALYTICS
        // =========================================

        if (
          analyticsResult.status ===
          "fulfilled"
        ) {
          setAnalyticsData(
            analyticsResult.value || null
          );
        } else {
          console.error(
            "Failed to load admin analytics:",
            analyticsResult.reason
          );

          setAnalyticsData(null);
        }

        // =========================================
        // ERROR STATE
        // =========================================

        const overviewFailed =
          overviewResult.status ===
          "rejected";

        const analyticsFailed =
          analyticsResult.status ===
          "rejected";

        if (
          overviewFailed &&
          analyticsFailed
        ) {
          setHasError(true);

          toast.error(
            "Failed to load admin dashboard."
          );
        } else if (
          overviewFailed
        ) {
          toast.error(
            "Failed to load dashboard overview."
          );
        } else if (
          analyticsFailed
        ) {
          toast.error(
            "Failed to load dashboard analytics."
          );
        }
      } catch (error) {
        console.error(
          "Failed to load admin dashboard:",
          error
        );

        setHasError(true);

        toast.error(
          error.response?.data
            ?.message ||
            "Failed to load admin dashboard."
        );
      } finally {
        setIsLoading(false);
        setIsAnalyticsLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    const timeoutId =
      setTimeout(() => {
        loadDashboard();
      }, 0);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [
    token,
    loadDashboard,
  ]);

  // =========================================
  // DATA
  // =========================================

  const stats =
    dashboardData?.stats || {};

  const recentOrders =
    Array.isArray(
      dashboardData?.recentOrders
    )
      ? dashboardData.recentOrders
      : [];

  const orderStatus =
    Array.isArray(
      analyticsData?.orderStatus
    )
      ? analyticsData.orderStatus
      : [];

  const paymentStatus =
    Array.isArray(
      analyticsData?.paymentStatus
    )
      ? analyticsData.paymentStatus
      : [];

  const storePerformance =
    Array.isArray(
      analyticsData?.storePerformance
    )
      ? analyticsData.storePerformance
      : [];

  // =========================================
  // FORMAT HELPERS
  // =========================================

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
          className:
            "ready",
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

  // =========================================
  // STAT CARDS
  // =========================================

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

  // =========================================
  // ORDER CHART
  // =========================================

  const orderChartData =
    orderStatus.map(
      (item) => ({
        name:
          item._id ||
          "Unknown",
        orders:
          Number(
            item.count
          ) || 0,
      })
    );

  // =========================================
  // PAYMENT CHART
  // =========================================

  const paymentChartData =
    paymentStatus.map(
      (item) => ({
        name:
          item._id ||
          "Unknown",
        value:
          Number(
            item.count
          ) || 0,
      })
    );

  // =========================================
  // STORE CHART
  // =========================================

  const storeChartData =
    storePerformance.map(
      (item) => ({
        name:
          item._id ||
          "Unknown Store",
        orders:
          Number(
            item.orders
          ) || 0,
        sales:
          Number(
            item.sales
          ) || 0,
      })
    );

  // =========================================
  // CHART HELPERS
  // =========================================

  const formatChartName = (
    value
  ) => {
    if (!value) {
      return "Unknown";
    }

    if (
      value.length <= 18
    ) {
      return value;
    }

    return `${value.slice(
      0,
      18
    )}...`;
  };

  const getPaymentColor =
    (status) => {
      const normalized =
        String(
          status || ""
        ).toLowerCase();

      if (
        normalized === "paid"
      ) {
        return "#16a34a";
      }

      if (
        normalized ===
        "pending"
      ) {
        return "#f59e0b";
      }

      if (
        normalized ===
          "unpaid" ||
        normalized ===
          "failed"
      ) {
        return "#ef4444";
      }

      return "#64748b";
    };

  return (
    <div className="dashboard-page admin-dashboard-page">
      <div className="container">

        {/* =========================================
            HEADER
        ========================================== */}

        <div className="admin-dashboard-header">

          <div>
            <div className="admin-dashboard-eyebrow">

              <Store
                size={14}
              />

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
              Monitor GreenBasket
              activity, stores,
              users, orders, and
              platform sales from
              one place.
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

        {/* =========================================
            ERROR
        ========================================== */}

        {hasError && (
          <div className="admin-dashboard-error">

            <AlertTriangle
              size={18}
            />

            <div>

              <strong>
                Dashboard data could
                not be loaded
              </strong>

              <span>
                Please refresh the
                page and try again.
              </span>

            </div>

          </div>
        )}

        {/* =========================================
            STAT CARDS
        ========================================== */}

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

        {/* =========================================
            ANALYTICS
        ========================================== */}

        <section className="admin-analytics-section">

          {/* ORDER STATUS */}

          <div className="admin-dashboard-panel admin-chart-panel">

            <div className="admin-dashboard-panel-header">

              <div>

                <span className="section-eyebrow">
                  ORDER ANALYTICS
                </span>

                <h2>
                  Order Status
                </h2>

                <p>
                  Current order
                  distribution across
                  GreenBasket.
                </p>

              </div>

            </div>

            {isAnalyticsLoading ? (
              <div className="admin-dashboard-panel-loading">

                <ShoppingBag
                  size={22}
                />

                <span>
                  Loading order
                  analytics...
                </span>

              </div>
            ) : orderChartData.length ===
              0 ? (
              <div className="admin-dashboard-panel-empty">

                <ShoppingBag
                  size={25}
                />

                <strong>
                  No order data
                </strong>

                <span>
                  Order analytics will
                  appear here.
                </span>

              </div>
            ) : (
              <div className="admin-chart-container">

                <ResponsiveContainer
                  width="100%"
                  height={300}
                >

                  <BarChart
                    data={
                      orderChartData
                    }
                    margin={{
                      top: 10,
                      right: 10,
                      left: -20,
                      bottom: 10,
                    }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="name"
                      tick={{
                        fontSize: 12,
                      }}
                    />

                    <YAxis
                      allowDecimals={
                        false
                      }
                      tick={{
                        fontSize: 12,
                      }}
                    />

                    <Tooltip />

                    <Bar
                      dataKey="orders"
                      name="Orders"
                      fill="#16a34a"
                      radius={[
                        6,
                        6,
                        0,
                        0,
                      ]}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>
            )}

          </div>

          {/* PAYMENT STATUS */}

          <div className="admin-dashboard-panel admin-chart-panel">

            <div className="admin-dashboard-panel-header">

              <div>

                <span className="section-eyebrow">
                  PAYMENT ANALYTICS
                </span>

                <h2>
                  Payment Status
                </h2>

                <p>
                  Payment distribution
                  across customer
                  orders.
                </p>

              </div>

            </div>

            {isAnalyticsLoading ? (
              <div className="admin-dashboard-panel-loading">

                <Banknote
                  size={22}
                />

                <span>
                  Loading payment
                  analytics...
                </span>

              </div>
            ) : paymentChartData.length ===
              0 ? (
              <div className="admin-dashboard-panel-empty">

                <Banknote
                  size={25}
                />

                <strong>
                  No payment data
                </strong>

                <span>
                  Payment analytics
                  will appear here.
                </span>

              </div>
            ) : (
              <div className="admin-chart-container admin-payment-chart">

                <ResponsiveContainer
                  width="100%"
                  height={300}
                >

                  <PieChart>

                    <Pie
                      data={
                        paymentChartData
                      }
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={58}
                      paddingAngle={3}
                      label
                    >

                      {paymentChartData.map(
                        (
                          item,
                          index
                        ) => (
                          <Cell
                            key={`payment-${index}`}
                            fill={getPaymentColor(
                              item.name
                            )}
                          />
                        )
                      )}

                    </Pie>

                    <Tooltip />

                    <Legend />

                  </PieChart>

                </ResponsiveContainer>

              </div>
            )}

          </div>

        </section>

        {/* =========================================
            STORE PERFORMANCE
        ========================================== */}

        <section className="admin-dashboard-panel admin-chart-panel admin-store-performance-panel">

          <div className="admin-dashboard-panel-header">

            <div>

              <span className="section-eyebrow">
                STORE PERFORMANCE
              </span>

              <h2>
                Store Activity
              </h2>

              <p>
                Order and sales
                activity generated
                across stores.
              </p>

            </div>

          </div>

          {isAnalyticsLoading ? (
            <div className="admin-dashboard-panel-loading">

              <Store
                size={22}
              />

              <span>
                Loading store
                performance...
              </span>

            </div>
          ) : storeChartData.length ===
            0 ? (
            <div className="admin-dashboard-panel-empty">

              <Store
                size={25}
              />

              <strong>
                No store activity
              </strong>

              <span>
                Store performance
                data will appear
                here.
              </span>

            </div>
          ) : (
            <div className="admin-chart-container">

              <ResponsiveContainer
                width="100%"
                height={340}
              >

                <BarChart
                  data={
                    storeChartData
                  }
                  margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 60,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    tick={{
                      fontSize: 11,
                    }}
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    tickFormatter={
                      formatChartName
                    }
                  />

                  <YAxis
                    yAxisId="orders"
                    allowDecimals={
                      false
                    }
                    tick={{
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    yAxisId="sales"
                    orientation="right"
                    tick={{
                      fontSize: 12,
                    }}
                    tickFormatter={(
                      value
                    ) =>
                      `৳${value}`
                    }
                  />

                  <Tooltip
                    formatter={(
                      value,
                      name
                    ) => {
                      if (
                        name ===
                        "Sales"
                      ) {
                        return [
                          `৳${formatAmount(
                            value
                          )}`,
                          name,
                        ];
                      }

                      return [
                        value,
                        name,
                      ];
                    }}
                  />

                  <Legend />

                  <Bar
                    yAxisId="orders"
                    dataKey="orders"
                    name="Orders"
                    fill="#16a34a"
                    radius={[
                      5,
                      5,
                      0,
                      0,
                    ]}
                  />

                  <Bar
                    yAxisId="sales"
                    dataKey="sales"
                    name="Sales"
                    fill="#f59e0b"
                    radius={[
                      5,
                      5,
                      0,
                      0,
                    ]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>
          )}

        </section>

        {/* =========================================
            RECENT ORDERS + PLATFORM HEALTH
        ========================================== */}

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
                            {
                              status.label
                            }
                          </span>

                        </div>

                      </div>
                    );
                  }
                )}

              </div>
            )}

          </div>

          {/* PLATFORM HEALTH */}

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

              {/* STORE MANAGERS */}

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

              {/* PAID ORDERS */}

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

              {/* PLATFORM SALES */}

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