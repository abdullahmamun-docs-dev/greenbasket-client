import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  Truck,
  UserRound,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";

import {
  getManagerOrders,
  markCodOrderAsPaid,
} from "../../services/orderService";

import { useAuth } from "../../hooks/useAuth";

function ManagerOrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingPaid, setIsMarkingPaid] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadOrder = async () => {
      if (!token || !orderId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const data = await getManagerOrders(token);

        if (cancelled) {
          return;
        }

        const orders = Array.isArray(data) ? data : [];

        const foundOrder = orders.find(
          (item) => item._id === orderId
        );

        if (!foundOrder) {
          toast.error("Order not found.");
          navigate("/dashboard/manager/orders");
          return;
        }

        setOrder(foundOrder);
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Load manager order details error:",
          error.response?.data || error
        );

        toast.error(
          error.response?.data?.message ||
          "Failed to load order details."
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
  }, [token, orderId, navigate]);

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
      month: "long",
      day: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) {
      return "N/A";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-BD");
  };

  const orderNumber = useMemo(() => {
    return order?._id
      ? `#${order._id.slice(-8).toUpperCase()}`
      : "";
  }, [order]);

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
          icon: Clock3,
        };
    }
  };

  const statusInfo = getStatusInfo(order?.status);
  const StatusIcon = statusInfo.icon;

  const deliverySteps = [
    {
      key: "pending",
      label: "Pending",
      icon: Clock3,
    },
    {
      key: "confirm",
      label: "Confirmed",
      icon: CheckCircle2,
    },
    {
      key: "Ready for Delivery",
      label: "Ready for Delivery",
      icon: Package,
    },
    {
      key: "Out for Delivery",
      label: "Out for Delivery",
      icon: Truck,
    },
    {
      key: "Delivered",
      label: "Delivered",
      icon: CheckCircle2,
    },
  ];

  const getStepState = (stepKey) => {
    if (!order) {
      return "";
    }

    if (
      order.status === "cancelled" ||
      order.status === "cancel"
    ) {
      return "";
    }

    const currentIndex = deliverySteps.findIndex(
      (step) => step.key === order.status
    );

    const stepIndex = deliverySteps.findIndex(
      (step) => step.key === stepKey
    );

    if (currentIndex === -1 || stepIndex === -1) {
      return "";
    }

    if (stepIndex < currentIndex) {
      return "completed";
    }

    if (stepIndex === currentIndex) {
      return "current";
    }

    return "";
  };

  if (isLoading) {
    return (
      <div className="dashboard-page manager-order-details-page">
        <div className="manager-order-details-loading">
          <div className="manager-order-details-loading-icon">
            <Package size={25} />
          </div>

          <strong>Loading order details...</strong>

          <span>
            Please wait while we fetch the order.
          </span>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const customerName =
    order.deliveryAddress?.name ||
    order.customerName ||
    "Customer";

  const customerPhone =
    order.deliveryAddress?.phone ||
    "Not provided";

  const customerAddress =
    order.deliveryAddress?.address ||
    order.deliveryAddress?.fullAddress ||
    "Address not provided";

  const subtotal = Number(
    order.subtotal ?? order.total ?? 0
  );

  const discount = Number(
    order.discount ?? 0
  );

  const deliveryCharge = Number(
    order.deliveryCharge ?? 0
  );

  const total = Number(
    order.total ?? 0
  );

  const normalizedPaymentMethod = String(
    order.paymentMethod || ""
  ).toLowerCase();

  const paymentMethod =
    normalizedPaymentMethod === "stripe"
      ? "Stripe"
      : "Cash on Delivery";

  const paymentStatus =
    String(order.paymentStatus || "").toLowerCase() === "paid"
      ? "Paid"
      : "Unpaid";

  const isCodOrder =
    normalizedPaymentMethod === "cod";

  const canMarkCodAsPaid =
    isCodOrder &&
    order.status === "Delivered" &&
    paymentStatus === "Unpaid";

  const handleMarkCodAsPaid = async () => {
    if (!order?._id || !token || !canMarkCodAsPaid) {
      return;
    }

    try {
      setIsMarkingPaid(true);

      const data = await markCodOrderAsPaid(
        order._id,
        token
      );

      setOrder((currentOrder) => ({
        ...currentOrder,
        paymentStatus:
          data.paymentStatus || "Paid",
        transactionId:
          data.transactionId ||
          currentOrder.transactionId,
        paidAt:
          data.paidAt || currentOrder.paidAt,
        updatedAt:
          data.paidAt || currentOrder.updatedAt,
      }));

      toast.success(
        "COD payment marked as paid successfully."
      );
    } catch (error) {
      console.error(
        "Mark COD payment error:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to mark COD payment as paid."
      );
    } finally {
      setIsMarkingPaid(false);
    }
  };

  return (
    <div className="dashboard-page manager-order-details-page">

      {/* HEADER */}

      <div className="manager-order-details-header">

        <button
          type="button"
          className="manager-order-details-back"
          onClick={() =>
            navigate("/dashboard/manager/orders")
          }
        >
          <ArrowLeft size={17} />
          Back to Orders
        </button>

        <div className="manager-order-details-title-row">

          <div>
            <span className="section-eyebrow">
              ORDER DETAILS
            </span>

            <div className="manager-order-details-title">

              <h1>{orderNumber}</h1>

              <span
                className={`manager-order-details-status ${statusInfo.className}`}
              >
                <StatusIcon size={13} />
                {statusInfo.label}
              </span>

            </div>

            <p>
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>

        </div>

      </div>


      {/* MAIN GRID */}

      <div className="manager-order-details-grid">

        {/* LEFT */}

        <div className="manager-order-details-main">

          {/* CUSTOMER */}

          <section className="manager-order-details-card">

            <div className="manager-order-details-card-header">

              <div className="manager-order-details-card-icon">
                <UserRound size={18} />
              </div>

              <div>
                <span>Customer</span>
                <h2>Customer Information</h2>
              </div>

            </div>

            <div className="manager-order-customer-details">

              <div className="manager-order-customer-detail">
                <strong>{customerName}</strong>
                <span>Customer Name</span>
              </div>

              <div className="manager-order-customer-detail">
                <strong>
                  <Phone size={14} />
                  {customerPhone}
                </strong>
                <span>Phone Number</span>
              </div>

            </div>

          </section>


          {/* DELIVERY ADDRESS */}

          <section className="manager-order-details-card">

            <div className="manager-order-details-card-header">

              <div className="manager-order-details-card-icon">
                <MapPin size={18} />
              </div>

              <div>
                <span>DELIVERY</span>
                <h2>Delivery Information</h2>
              </div>

            </div>

            <div className="manager-order-address">

              <div className="manager-order-address-icon">
                <MapPin size={17} />
              </div>

              <div>
                <strong>Delivery Address</strong>
                <p>{customerAddress}</p>
              </div>

            </div>

          </section>


          {/* ITEMS */}

          <section className="manager-order-details-card">

            <div className="manager-order-details-card-header">

              <div className="manager-order-details-card-icon">
                <ShoppingBag size={18} />
              </div>

              <div>
                <span>PRODUCTS</span>

                <h2>
                  Order Items
                  <small>
                    {order.items?.length || 0} products
                  </small>
                </h2>
              </div>

            </div>

            <div className="manager-order-items">

              {order.items?.map((item, index) => {

                const quantity = Number(
                  item.quantity || 1
                );

                const unitPrice = Number(
                  item.price ??
                  item.discountedPrice ??
                  0
                );

                const itemTotal =
                  unitPrice * quantity;

                const image =
                  item.image ||
                  item.imageUrl ||
                  null;

                return (
                  <div
                    className="manager-order-item"
                    key={
                      item.productId ||
                      item._id ||
                      index
                    }
                  >

                    <div className="manager-order-item-image">

                      {image ? (
                        <img
                          src={image}
                          alt={
                            item.name ||
                            "Product"
                          }
                        />
                      ) : (
                        <Package size={22} />
                      )}

                    </div>

                    <div className="manager-order-item-info">

                      <strong>
                        {item.name || "Product"}
                      </strong>

                      <span>
                        ৳{formatAmount(unitPrice)} ×{" "}
                        {quantity}
                      </span>

                    </div>

                    <strong className="manager-order-item-total">
                      ৳{formatAmount(itemTotal)}
                    </strong>

                  </div>
                );
              })}

            </div>

          </section>


          {/* DELIVERY PROGRESS */}

          <section className="manager-order-details-card">

            <div className="manager-order-details-card-header">

              <div className="manager-order-details-card-icon">
                <Truck size={18} />
              </div>

              <div>
                <span>ORDER TRACKING</span>
                <h2>Delivery Progress</h2>
              </div>

            </div>

            {order.status === "cancelled" ||
              order.status === "cancel" ? (

              <div className="manager-order-cancelled-state">

                <div>
                  <XCircle size={21} />
                </div>

                <div>
                  <strong>
                    Order Cancelled
                  </strong>

                  <span>
                    This order is no longer in the
                    delivery process.
                  </span>
                </div>

              </div>

            ) : (

              <div className="manager-order-timeline">

                {deliverySteps.map(
                  (step, index) => {

                    const StepIcon =
                      step.icon;

                    const state =
                      getStepState(step.key);

                    return (
                      <div
                        className={`manager-order-timeline-step ${state}`}
                        key={step.key}
                      >

                        <div className="manager-order-timeline-marker">
                          <StepIcon size={15} />
                        </div>

                        <div className="manager-order-timeline-content">

                          <strong>
                            {step.label}
                          </strong>

                          {state === "current" && (
                            <span>
                              Current status
                            </span>
                          )}

                          {state === "completed" && (
                            <span>
                              Completed
                            </span>
                          )}

                        </div>

                        {index <
                          deliverySteps.length - 1 && (
                            <div className="manager-order-timeline-line" />
                          )}

                      </div>
                    );
                  }
                )}

              </div>
            )}

          </section>

        </div>


        {/* RIGHT SIDEBAR */}

        <aside className="manager-order-details-sidebar">

          {/* SUMMARY */}

          <section className="manager-order-details-card">

            <div className="manager-order-details-card-header">

              <div className="manager-order-details-card-icon">
                <CreditCard size={18} />
              </div>

              <div>
                <span>PAYMENT</span>
                <h2>Order Summary</h2>
              </div>

            </div>

            <div className="manager-order-summary">

              <div>
                <span>Subtotal</span>

                <strong>
                  ৳{formatAmount(subtotal)}
                </strong>
              </div>

              <div>
                <span>Discount</span>

                <strong className="discount">
                  -৳{formatAmount(discount)}
                </strong>
              </div>

              <div>
                <span>Delivery Charge</span>

                <strong>
                  ৳{formatAmount(deliveryCharge)}
                </strong>
              </div>

              <div className="manager-order-summary-total">

                <span>Total</span>

                <strong>
                  ৳{formatAmount(total)}
                </strong>

              </div>

            </div>

          </section>


          {/* PAYMENT INFORMATION */}

          <section className="manager-order-details-card">

            <div className="manager-order-details-card-header">

              <div className="manager-order-details-card-icon">
                <CreditCard size={18} />
              </div>

              <div>
                <span>PAYMENT</span>
                <h2>Payment Information</h2>
              </div>

            </div>

            <div className="manager-order-payment-info">

              <div>
                <span>Payment Method</span>
                <strong>
                  {paymentMethod}
                </strong>
              </div>

              <div>
                <span>Payment Status</span>

                <strong
                  className={`manager-order-payment-badge ${paymentStatus === "Paid"
                    ? "paid"
                    : "unpaid"
                    }`}
                >
                  <span />
                  {paymentStatus}
                </strong>

              </div>

              {order.transactionId && (
                <div>
                  <span>Transaction ID</span>

                  <strong className="transaction-id">
                    {order.transactionId}
                  </strong>
                </div>
              )}

              {order.paidAt && (
                <div>
                  <span>Paid At</span>

                  <strong>
                    {formatDateTime(order.paidAt)}
                  </strong>
                </div>
              )}

            </div>

            {/* COD PAYMENT ACTION */}

            {canMarkCodAsPaid && (
              <div
                style={{
                  marginTop: "18px",
                  paddingTop: "18px",
                  borderTop:
                    "1px solid rgba(15, 23, 42, 0.08)",
                }}
              >

                <div className="manager-order-payment-action">
                  <button
                    type="button"
                    onClick={handleMarkCodAsPaid}
                    disabled={isMarkingPaid}
                    className="manager-order-mark-paid-button"
                  >
                    {isMarkingPaid ? "Marking as Paid..." : "✓ Mark as Paid"}
                  </button>

                  <p className="manager-order-payment-note">
                    Confirm that the customer has received the order and paid the
                    cash before marking this order as paid.
                  </p>
                </div>
              </div>
            )}

          </section>


          {/* ORDER META */}

          <section className="manager-order-meta-card">

            <div>
              <span>Order ID</span>
              <strong>
                {orderNumber}
              </strong>
            </div>

            <div>
              <span>Order Date</span>

              <strong>
                {formatDate(order.createdAt)}
              </strong>
            </div>

            <div>
              <span>Total Items</span>

              <strong>
                {order.items?.reduce(
                  (total, item) =>
                    total +
                    Number(
                      item.quantity || 0
                    ),
                  0
                ) || 0}
              </strong>
            </div>

          </section>

        </aside>

      </div>

    </div>
  );
}

export default ManagerOrderDetails;