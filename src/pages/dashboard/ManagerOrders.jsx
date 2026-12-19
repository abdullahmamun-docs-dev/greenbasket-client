import { useCallback, useEffect, useState } from "react";

import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Package,
  RefreshCw,
  Truck,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  getManagerOrders,
  updateManagerOrderStatus,
} from "../../services/orderService";

import { useAuth } from "../../hooks/useAuth";

function ManagerOrders() {
  const { token } = useAuth();

  const [orders, setOrders] =
    useState([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [updatingOrderId, setUpdatingOrderId] =
    useState(null);

  const loadOrders =
    useCallback(async () => {
      if (!token) {
        setOrders([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const data =
          await getManagerOrders(
            token
          );

        setOrders(
          Array.isArray(data)
            ? data
            : []
        );
      } catch (error) {
        console.error(
          "Load manager orders error:",
          error.response?.data ||
            error
        );

        toast.error(
          error.response?.data
            ?.message ||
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

        const data =
          await getManagerOrders(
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
          "Load manager orders error:",
          error.response?.data ||
            error
        );

        toast.error(
          error.response?.data
            ?.message ||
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
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    );
  };

  const formatAmount = (
    amount
  ) => {
    return Number(
      amount || 0
    ).toLocaleString(
      "en-BD"
    );
  };

  const getStatusInfo = (
    status
  ) => {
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
          label:
            status || "Unknown",
          className: "default",
          icon: AlertTriangle,
        };
    }
  };

  const getPaymentInfo = (
    paymentStatus
  ) => {
    if (
      paymentStatus === "paid"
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

  const handleStatusUpdate =
    async (
      orderId,
      nextStatus
    ) => {
      if (!token) {
        toast.error(
          "Authentication required."
        );

        return;
      }

      if (updatingOrderId) {
        return;
      }

      if (
        nextStatus ===
        "cancelled"
      ) {
        const confirmed =
          window.confirm(
            "Are you sure you want to cancel this order?"
          );

        if (!confirmed) {
          return;
        }
      }

      try {
        setUpdatingOrderId(
          orderId
        );

        await updateManagerOrderStatus(
          orderId,
          nextStatus,
          token
        );

        toast.success(
          nextStatus ===
            "cancelled"
            ? "Order cancelled successfully."
            : "Order status updated successfully."
        );

        await loadOrders();
      } catch (error) {
        console.error(
          "Update order status error:",
          error.response?.data ||
            error
        );

        toast.error(
          error.response?.data
            ?.message ||
            "Failed to update order status."
        );
      } finally {
        setUpdatingOrderId(
          null
        );
      }
    };

  const renderActionButtons =
    (order) => {
      const isUpdating =
        updatingOrderId ===
        order._id;

      if (order.status === "pending") {
        return (
          <>
            <button
              type="button"
              className="manager-order-action-confirm"
              onClick={() =>
                handleStatusUpdate(
                  order._id,
                  "confirm"
                )
              }
              disabled={
                Boolean(
                  updatingOrderId
                )
              }
            >
              <CheckCircle2
                size={13}
              />

              {isUpdating
                ? "Updating..."
                : "Confirm"}
            </button>

            <button
              type="button"
              className="manager-order-action-cancel"
              onClick={() =>
                handleStatusUpdate(
                  order._id,
                  "cancelled"
                )
              }
              disabled={
                Boolean(
                  updatingOrderId
                )
              }
            >
              <XCircle
                size={13}
              />

              Cancel
            </button>
          </>
        );
      }

      if (order.status === "confirm") {
        return (
          <button
            type="button"
            className="manager-order-action-primary"
            onClick={() =>
              handleStatusUpdate(
                order._id,
                "Ready for Delivery"
              )
            }
            disabled={
              Boolean(
                updatingOrderId
              )
            }
          >
            <Package
              size={13}
            />

            {isUpdating
              ? "Updating..."
              : "Ready for Delivery"}
          </button>
        );
      }

      if (
        order.status ===
        "Ready for Delivery"
      ) {
        return (
          <button
            type="button"
            className="manager-order-action-primary"
            onClick={() =>
              handleStatusUpdate(
                order._id,
                "Out for Delivery"
              )
            }
            disabled={
              Boolean(
                updatingOrderId
              )
            }
          >
            <Truck size={13} />

            {isUpdating
              ? "Updating..."
              : "Out for Delivery"}
          </button>
        );
      }

      if (
        order.status ===
        "Out for Delivery"
      ) {
        return (
          <button
            type="button"
            className="manager-order-action-primary"
            onClick={() =>
              handleStatusUpdate(
                order._id,
                "Delivered"
              )
            }
            disabled={
              Boolean(
                updatingOrderId
              )
            }
          >
            <CheckCircle2
              size={13}
            />

            {isUpdating
              ? "Updating..."
              : "Delivered"}
          </button>
        );
      }

      return (
        <span className="manager-order-no-action">
          No action
        </span>
      );
    };

  return (
    <div className="dashboard-page manager-orders-page">
      <div className="dashboard-page-header">

        <div>
          <span className="section-eyebrow">
            ORDER MANAGEMENT
          </span>

          <h1>
            Manage Orders
          </h1>

          <p>
            Review incoming orders
            and manage their delivery
            progress.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button"
          onClick={loadOrders}
          disabled={
            isLoading ||
            Boolean(
              updatingOrderId
            )
          }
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

      {!isLoading &&
        orders.length > 0 && (
          <div className="manager-orders-summary">

            <div className="manager-orders-summary-card">
              <div className="manager-orders-summary-icon total">
                <Package size={17} />
              </div>

              <div>
                <span>
                  Total Orders
                </span>

                <strong>
                  {orders.length}
                </strong>
              </div>
            </div>

            <div className="manager-orders-summary-card">
              <div className="manager-orders-summary-icon pending">
                <Clock3 size={17} />
              </div>

              <div>
                <span>
                  Pending
                </span>

                <strong>
                  {
                    orders.filter(
                      (order) =>
                        order.status ===
                        "pending"
                    ).length
                  }
                </strong>
              </div>
            </div>

            <div className="manager-orders-summary-card">
              <div className="manager-orders-summary-icon delivery">
                <Truck size={17} />
              </div>

              <div>
                <span>
                  Out for Delivery
                </span>

                <strong>
                  {
                    orders.filter(
                      (order) =>
                        order.status ===
                        "Out for Delivery"
                    ).length
                  }
                </strong>
              </div>
            </div>

            <div className="manager-orders-summary-card">
              <div className="manager-orders-summary-icon completed">
                <CheckCircle2
                  size={17}
                />
              </div>

              <div>
                <span>
                  Delivered
                </span>

                <strong>
                  {
                    orders.filter(
                      (order) =>
                        order.status ===
                        "Delivered"
                    ).length
                  }
                </strong>
              </div>
            </div>

          </div>
        )}

      {isLoading ? (
        <div className="manager-orders-loading">

          <div className="manager-orders-loading-icon">
            <Package size={23} />
          </div>

          <div>
            <strong>
              Loading orders...
            </strong>

            <span>
              Please wait while we
              fetch your store orders.
            </span>
          </div>

        </div>
      ) : orders.length === 0 ? (
        <div className="manager-orders-empty">

          <div className="manager-orders-empty-icon">
            <Package size={29} />
          </div>

          <h3>
            No incoming orders
          </h3>

          <p>
            New customer orders for
            your assigned store will
            appear here.
          </p>

          <button
            type="button"
            className="manager-orders-empty-refresh"
            onClick={
              loadOrders
            }
          >
            <RefreshCw
              size={14}
            />

            Refresh Orders
          </button>

        </div>
      ) : (
        <div className="manager-orders-table-wrapper">

          <table className="manager-orders-table">

            <thead>
              <tr>
                <th>
                  Order
                </th>

                <th>
                  Customer
                </th>

                <th>
                  Date
                </th>

                <th>
                  Items
                </th>

                <th>
                  Amount
                </th>

                <th>
                  Payment
                </th>

                <th>
                  Status
                </th>

                <th>
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>

              {orders.map(
                (order) => {
                  const itemCount =
                    order.items?.reduce(
                      (
                        total,
                        item
                      ) =>
                        total +
                        Number(
                          item.quantity ||
                            0
                        ),
                      0
                    ) || 0;

                  const statusInfo =
                    getStatusInfo(
                      order.status
                    );

                  const StatusIcon =
                    statusInfo.icon;

                  const paymentInfo =
                    getPaymentInfo(
                      order.paymentStatus
                    );

                  const customerName =
                    order
                      .deliveryAddress
                      ?.name ||
                    order.customerName ||
                    "Customer";

                  return (
                    <tr
                      key={
                        order._id
                      }
                    >

                      {/* ORDER */}

                      <td>
                        <div className="manager-order-id">
                          <div className="manager-order-id-icon">
                            <Package
                              size={14}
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
                        </div>
                      </td>

                      {/* CUSTOMER */}

                      <td>
                        <div className="manager-order-customer">
                          <strong>
                            {
                              customerName
                            }
                          </strong>

                          {order
                            .deliveryAddress
                            ?.phone && (
                            <span>
                              {
                                order
                                  .deliveryAddress
                                  .phone
                              }
                            </span>
                          )}
                        </div>
                      </td>

                      {/* DATE */}

                      <td>
                        <span className="manager-order-date">
                          {formatDate(
                            order.createdAt
                          )}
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
                          ৳
                          {formatAmount(
                            order.total
                          )}
                        </strong>
                      </td>

                      {/* PAYMENT */}

                      <td>
                        <span
                          className={`manager-payment-status ${paymentInfo.className}`}
                        >
                          <span />
                          {
                            paymentInfo.label
                          }
                        </span>
                      </td>

                      {/* STATUS */}

                      <td>
                        <span
                          className={`manager-order-status ${statusInfo.className}`}
                        >
                          <StatusIcon
                            size={11}
                          />

                          {
                            statusInfo.label
                          }
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td>
                        <div className="manager-order-actions">
                          {renderActionButtons(
                            order
                          )}
                        </div>
                      </td>

                    </tr>
                  );
                }
              )}

            </tbody>

          </table>

        </div>
      )}
    </div>
  );
}

export default ManagerOrders;