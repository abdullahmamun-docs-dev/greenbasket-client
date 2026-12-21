import { useCallback, useEffect, useMemo, useState } from "react";

import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Clock3,
  Eye,
  Filter,
  Package,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  getManagerOrders,
  updateManagerOrderStatus,
} from "../../services/orderService";

import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

function ManagerOrders() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const loadOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      const data = await getManagerOrders(token);

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(
        "Load manager orders error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to load manager orders."
      );

      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      if (!token) {
        if (!cancelled) {
          setOrders([]);
          setIsLoading(false);
        }

        return;
      }

      try {
        setIsLoading(true);

        const data = await getManagerOrders(token);

        if (cancelled) {
          return;
        }

        setOrders(Array.isArray(data) ? data : []);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Load manager orders error:",
          error.response?.data || error
        );

        toast.error(
          error.response?.data?.message ||
          "Failed to load manager orders."
        );

        setOrders([]);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-BD");
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case "pending":
        return {
          label: "Pending",
          className: "pending",
          icon: Clock3,
        };

      case "confirm":
        return {
          label: "Confirmed",
          className: "confirmed",
          icon: CheckCircle2,
        };

      case "Ready for Delivery":
        return {
          label: "Ready for Delivery",
          className: "ready",
          icon: Package,
        };

      case "Out for Delivery":
        return {
          label: "Out for Delivery",
          className: "delivery",
          icon: Truck,
        };

      case "Delivered":
        return {
          label: "Delivered",
          className: "delivered",
          icon: CheckCircle2,
        };

      case "cancel":
      case "cancelled":
        return {
          label: "Cancelled",
          className: "cancelled",
          icon: XCircle,
        };

      default:
        return {
          label: status || "Unknown",
          className: "default",
          icon: AlertTriangle,
        };
    }
  };

  const getPaymentInfo = (paymentStatus) => {
    if (
      String(paymentStatus || "").toLowerCase() === "paid"
    ) {
      return {
        label: "Paid",
        className: "paid",
      };
    }

    return {
      label: "Unpaid",
      className: "unpaid",
    };
  };

  const handleStatusUpdate = async (orderId, nextStatus) => {
    if (!token) {
      toast.error("Authentication required.");
      return;
    }

    if (updatingOrderId) {
      return;
    }

    if (nextStatus === "cancelled") {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this order?"
      );

      if (!confirmed) {
        return;
      }
    }

    try {
      setUpdatingOrderId(orderId);

      await updateManagerOrderStatus(
        orderId,
        nextStatus,
        token
      );

      toast.success(
        nextStatus === "cancelled"
          ? "Order cancelled successfully."
          : "Order status updated successfully."
      );

      await loadOrders();
    } catch (error) {
      console.error(
        "Update order status error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const renderActionButtons = (order) => {
    const isUpdating = updatingOrderId === order._id;

    return (
      <>
        <button
          type="button"
          className="manager-order-view-button"
          onClick={() =>
            navigate(`/dashboard/manager/orders/${order._id}`)
          }
        >
          <Eye size={13} />
          View
        </button>

        {order.status === "pending" && (
          <>
            <button
              type="button"
              className="manager-order-action-confirm"
              onClick={() =>
                handleStatusUpdate(order._id, "confirm")
              }
              disabled={Boolean(updatingOrderId)}
            >
              <CheckCircle2 size={13} />

              {isUpdating ? "Updating..." : "Confirm"}
            </button>

            <button
              type="button"
              className="manager-order-action-cancel"
              onClick={() =>
                handleStatusUpdate(order._id, "cancelled")
              }
              disabled={Boolean(updatingOrderId)}
            >
              <XCircle size={13} />
              Cancel
            </button>
          </>
        )}

        {order.status === "confirm" && (
          <button
            type="button"
            className="manager-order-action-primary"
            onClick={() =>
              handleStatusUpdate(
                order._id,
                "Ready for Delivery"
              )
            }
            disabled={Boolean(updatingOrderId)}
          >
            <Package size={13} />

            {isUpdating
              ? "Updating..."
              : "Ready for Delivery"}
          </button>
        )}

        {order.status === "Ready for Delivery" && (
          <button
            type="button"
            className="manager-order-action-primary"
            onClick={() =>
              handleStatusUpdate(
                order._id,
                "Out for Delivery"
              )
            }
            disabled={Boolean(updatingOrderId)}
          >
            <Truck size={13} />

            {isUpdating
              ? "Updating..."
              : "Out for Delivery"}
          </button>
        )}

        {order.status === "Out for Delivery" && (
          <button
            type="button"
            className="manager-order-action-primary"
            onClick={() =>
              handleStatusUpdate(
                order._id,
                "Delivered"
              )
            }
            disabled={Boolean(updatingOrderId)}
          >
            <CheckCircle2 size={13} />

            {isUpdating
              ? "Updating..."
              : "Delivered"}
          </button>
        )}

        {["Delivered", "cancelled", "cancel"].includes(
          order.status
        ) && (
            <span className="manager-order-no-action">
              No action
            </span>
          )}
      </>
    );
  };

  const filteredOrders = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const result = orders.filter((order) => {
      const customerName =
        order.deliveryAddress?.name ||
        order.customerName ||
        "Customer";

      const phone =
        order.deliveryAddress?.phone || "";

      const orderId =
        order._id?.slice(-8).toUpperCase() || "";

      const matchesSearch =
        !normalizedSearch ||
        customerName.toLowerCase().includes(normalizedSearch) ||
        phone.toLowerCase().includes(normalizedSearch) ||
        orderId.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        order.status === statusFilter;

      const normalizedPaymentStatus = String(
        order.paymentStatus || ""
      ).toLowerCase();

      const matchesPayment =
        paymentFilter === "all" ||
        (paymentFilter === "paid"
          ? normalizedPaymentStatus === "paid"
          : normalizedPaymentStatus !== "paid");

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment
      );
    });

    return [...result].sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
        );
      }

      if (sortBy === "amount-high") {
        return Number(b.total || 0) - Number(a.total || 0);
      }

      if (sortBy === "amount-low") {
        return Number(a.total || 0) - Number(b.total || 0);
      }

      return (
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    });
  }, [
    orders,
    searchTerm,
    statusFilter,
    paymentFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchTerm) ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    sortBy !== "newest";

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setSortBy("newest");
  };

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const outForDeliveryOrders = orders.filter(
    (order) => order.status === "Out for Delivery"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  return (
    <div className="dashboard-page manager-orders-page">

      {/* PAGE HEADER */}

      <div className="manager-orders-page-header">
        <div className="manager-orders-page-heading">

          <div className="manager-orders-title-row">
            <span className="section-eyebrow">
              ORDER MANAGEMENT
            </span>

            {!isLoading && orders.length > 0 && (
              <span className="manager-orders-count">
                {filteredOrders.length === orders.length
                  ? `${orders.length} Orders`
                  : `${filteredOrders.length} of ${orders.length}`}
              </span>
            )}
          </div>

          <h1>Manage Orders</h1>

          <p>
            Review incoming orders and manage
            their delivery progress.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button manager-orders-refresh"
          onClick={loadOrders}
          disabled={
            isLoading ||
            Boolean(updatingOrderId)
          }
        >
          <RefreshCw
            size={15}
            className={isLoading ? "spin" : ""}
          />

          Refresh
        </button>
      </div>

      {/* SUMMARY */}

      {!isLoading && orders.length > 0 && (
        <div className="manager-orders-summary">

          <div className="manager-orders-summary-card">
            <div className="manager-orders-summary-icon total">
              <Package size={17} />
            </div>

            <div>
              <span>Total Orders</span>
              <strong>{totalOrders}</strong>
            </div>
          </div>

          <div className="manager-orders-summary-card">
            <div className="manager-orders-summary-icon pending">
              <Clock3 size={17} />
            </div>

            <div>
              <span>Pending</span>
              <strong>{pendingOrders}</strong>
            </div>
          </div>

          <div className="manager-orders-summary-card">
            <div className="manager-orders-summary-icon delivery">
              <Truck size={17} />
            </div>

            <div>
              <span>Out for Delivery</span>
              <strong>{outForDeliveryOrders}</strong>
            </div>
          </div>

          <div className="manager-orders-summary-card">
            <div className="manager-orders-summary-icon completed">
              <CheckCircle2 size={17} />
            </div>

            <div>
              <span>Delivered</span>
              <strong>{deliveredOrders}</strong>
            </div>
          </div>

        </div>
      )}

      {/* LOADING */}

      {isLoading ? (
        <div className="manager-orders-loading">

          <div className="manager-orders-loading-icon">
            <Package size={23} />
          </div>

          <div>
            <strong>Loading orders...</strong>

            <span>
              Please wait while we fetch
              your store orders.
            </span>
          </div>

        </div>
      ) : orders.length === 0 ? (

        /* EMPTY */

        <div className="manager-orders-empty">

          <div className="manager-orders-empty-icon">
            <Package size={29} />
          </div>

          <h3>No incoming orders</h3>

          <p>
            New customer orders for your
            assigned store will appear here.
          </p>

          <button
            type="button"
            className="manager-orders-empty-refresh"
            onClick={loadOrders}
          >
            <RefreshCw size={14} />
            Refresh Orders
          </button>

        </div>

      ) : (

        /* ORDERS */

        <div className="manager-orders-section">

          {/* SECTION HEADER */}

          <div className="manager-orders-section-header">

            <div>
              <span className="section-eyebrow">
                ORDERS
              </span>

              <h2>Store Orders</h2>

              <p>
                Review, filter, and process
                customer orders.
              </p>
            </div>

          </div>

          {/* SEARCH / FILTER */}

          <div className="manager-orders-toolbar">

            <div className="manager-orders-search">

              <Search size={17} />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search by order, customer or phone..."
                aria-label="Search orders"
              />

              {searchTerm && (
                <button
                  type="button"
                  className="manager-orders-search-clear"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}

            </div>

            <div className="manager-orders-filter-group">

              <div className="manager-orders-filter-control">
                <Filter size={15} />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  aria-label="Filter by status"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirm">Confirmed</option>
                  <option value="Ready for Delivery">
                    Ready for Delivery
                  </option>
                  <option value="Out for Delivery">
                    Out for Delivery
                  </option>
                  <option value="Delivered">
                    Delivered
                  </option>
                  <option value="cancelled">
                    Cancelled
                  </option>
                </select>
              </div>

              <div className="manager-orders-filter-control">
                <Boxes size={15} />

                <select
                  value={paymentFilter}
                  onChange={(event) =>
                    setPaymentFilter(event.target.value)
                  }
                  aria-label="Filter by payment"
                >
                  <option value="all">All Payments</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>

              <div className="manager-orders-filter-control">
                <SlidersHorizontal size={15} />

                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value)
                  }
                  aria-label="Sort orders"
                >
                  <option value="newest">
                    Newest First
                  </option>
                  <option value="oldest">
                    Oldest First
                  </option>
                  <option value="amount-high">
                    Amount High-Low
                  </option>
                  <option value="amount-low">
                    Amount Low-High
                  </option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="manager-orders-clear-filter"
                  onClick={clearFilters}
                >
                  <X size={14} />
                  Clear
                </button>
              )}

            </div>

          </div>

          {/* RESULT COUNT */}

          <div className="manager-orders-result-bar">
            <span>
              Showing{" "}
              <strong>{filteredOrders.length}</strong>{" "}
              of{" "}
              <strong>{orders.length}</strong>{" "}
              orders
            </span>
          </div>

          {/* NO FILTER RESULT */}

          {filteredOrders.length === 0 ? (

            <div className="manager-orders-no-results">

              <div className="manager-orders-no-results-icon">
                <Search size={24} />
              </div>

              <h3>No orders found</h3>

              <p>
                Try changing your search or
                filter options.
              </p>

              <button
                type="button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>

          ) : (

            /* TABLE */

            <div className="manager-orders-table-wrapper">

              <table className="manager-orders-table">

                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredOrders.map((order) => {

                    const itemCount =
                      order.items?.reduce(
                        (total, item) =>
                          total +
                          Number(item.quantity || 0),
                        0
                      ) || 0;

                    const statusInfo =
                      getStatusInfo(order.status);

                    const StatusIcon =
                      statusInfo.icon;

                    const paymentInfo =
                      getPaymentInfo(
                        order.paymentStatus
                      );

                    const customerName =
                      order.deliveryAddress?.name ||
                      order.customerName ||
                      "Customer";

                    return (
                      <tr key={order._id}>

                        {/* ORDER */}

                        <td>
                          <div className="manager-order-id">

                            <div className="manager-order-id-icon">
                              <Package size={14} />
                            </div>

                            <div>
                              <strong>
                                #
                                {order._id
                                  ?.slice(-8)
                                  .toUpperCase()}
                              </strong>

                              <span>
                                {order.items?.length || 0}{" "}
                                product
                                {order.items?.length === 1
                                  ? ""
                                  : "s"}
                              </span>
                            </div>

                          </div>
                        </td>

                        {/* CUSTOMER */}

                        <td>
                          <div className="manager-order-customer">

                            <strong>
                              {customerName}
                            </strong>

                            {order.deliveryAddress?.phone && (
                              <span>
                                {
                                  order.deliveryAddress
                                    .phone
                                }
                              </span>
                            )}

                          </div>
                        </td>

                        {/* DATE */}

                        <td>
                          <span className="manager-order-date">
                            {formatDate(order.createdAt)}
                          </span>
                        </td>

                        {/* ITEMS */}

                        <td>
                          <span className="manager-order-item-count">
                            {itemCount}
                          </span>
                        </td>

                        {/* AMOUNT */}

                        <td>
                          <strong className="manager-order-amount">
                            ৳{formatAmount(order.total)}
                          </strong>
                        </td>

                        {/* PAYMENT */}

                        <td>
                          <span
                            className={`manager-payment-status ${paymentInfo.className}`}
                          >
                            <span />
                            {paymentInfo.label}
                          </span>
                        </td>

                        {/* STATUS */}

                        <td>
                          <span
                            className={`manager-order-status ${statusInfo.className}`}
                          >
                            <StatusIcon size={11} />
                            {statusInfo.label}
                          </span>
                        </td>

                        {/* ACTIONS */}

                        <td>
                          <div className="manager-order-actions">
                            {renderActionButtons(order)}
                          </div>
                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

          )}

        </div>
      )}

    </div>
  );
}

export default ManagerOrders;