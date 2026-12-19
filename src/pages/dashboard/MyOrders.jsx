
import { useEffect, useState } from "react";

import {
    Package,
    Clock3,
    ChevronRight,
    CreditCard,
    CalendarDays,
    CircleDollarSign,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "../../hooks/useAuth";

import {
    getOrdersByUser,
    cancelOrder,
} from "../../services/orderService";

import { useNavigate } from "react-router-dom";

function MyOrders() {
    const navigate = useNavigate();

    const { user, token } = useAuth();

    const [orders, setOrders] =
        useState([]);

    const [isLoading, setIsLoading] =
        useState(true);

    useEffect(() => {
        let cancelled = false;

        const loadOrders = async () => {
            if (!user?.id || !token) {
                if (!cancelled) {
                    setOrders([]);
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
                    "Failed to load orders:",
                    error.response?.data ||
                    error
                );

                setOrders([]);

                toast.error(
                    error.response?.data
                        ?.message ||
                    "Failed to load your orders."
                );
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

    const handleCancelOrder =
        async (orderId) => {
            try {
                await cancelOrder(
                    orderId,
                    token
                );

                setOrders(
                    (currentOrders) =>
                        currentOrders.map(
                            (order) =>
                                order._id ===
                                    orderId
                                    ? {
                                        ...order,
                                        status:
                                            "cancelled",
                                    }
                                    : order
                        )
                );

                toast.success(
                    "Order cancelled successfully!"
                );
            } catch (error) {
                console.error(
                    "Cancel order error:",
                    error.response?.data ||
                    error
                );

                toast.error(
                    error.response?.data
                        ?.message ||
                    "Failed to cancel the order."
                );
            }
        };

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
                    return status ||
                        "Unknown";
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

    const totalOrders =
        orders.length;

    return (
        <div className="dashboard-page">
            <div className="container">

                {/* PAGE HEADER */}
                <button
                    type="button"
                    className="my-orders-back-link"
                    onClick={() => navigate("/dashboard")}
                >
                    <span className="my-orders-back-arrow">←</span>
                    <span>Dashboard</span>
                </button>

                <div className="my-orders-page-header">

                    <div>
                        <span className="section-eyebrow">
                            MY ORDERS
                        </span>

                        <h1 className="dashboard-title">
                            Your Orders
                        </h1>

                        <p className="dashboard-description">
                            Track your grocery
                            orders, payments,
                            and deliveries in
                            one place.
                        </p>
                    </div>



                    {!isLoading &&
                        totalOrders >
                        0 && (
                            <div className="my-orders-count">
                                <span>
                                    Total Orders
                                </span>

                                <strong>
                                    {totalOrders}
                                </strong>
                            </div>
                        )}

                </div>

                {/* LOADING */}

                {isLoading ? (
                    <div className="my-orders-loading">

                        <div className="my-orders-loading-icon">
                            <Clock3
                                size={24}
                            />
                        </div>

                        <div>
                            <strong>
                                Loading your
                                orders...
                            </strong>

                            <span>
                                Please wait while
                                we fetch your
                                order history.
                            </span>
                        </div>

                    </div>
                ) : orders.length ===
                    0 ? (

                    /* EMPTY STATE */

                    <div className="dashboard-empty-state">

                        <div className="dashboard-empty-icon">
                            <Package
                                size={28}
                            />
                        </div>

                        <h3>
                            No orders yet
                        </h3>

                        <p>
                            Your grocery
                            orders will
                            appear here
                            after you
                            place your
                            first order.
                        </p>

                        <button
                            type="button"
                            className="my-orders-shop-button"
                            onClick={() =>
                                navigate(
                                    "/shop"
                                )
                            }
                        >
                            Start Shopping
                        </button>

                    </div>
                ) : (

                    /* ORDER LIST */

                    <div className="my-orders-list">

                        {orders.map(
                            (order) => (
                                <article
                                    className="my-order-card"
                                    key={
                                        order._id
                                    }
                                >

                                    {/* TOP */}

                                    <div className="my-order-card-top">

                                        <div className="my-order-identity">

                                            <div className="my-order-icon">
                                                <Package
                                                    size={
                                                        20
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <span className="my-order-label">
                                                    ORDER
                                                    ID
                                                </span>

                                                <h2>
                                                    #
                                                    {order._id?.slice(
                                                        -8
                                                    )}
                                                </h2>

                                                <div className="my-order-date">
                                                    <CalendarDays
                                                        size={
                                                            14
                                                        }
                                                    />

                                                    <span>
                                                        {formatDate(
                                                            order.createdAt
                                                        )}
                                                    </span>

                                                    <span className="my-order-dot">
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

                                        <div className="my-order-total">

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

                                    {/* DETAILS */}

                                    <div className="my-order-card-details">

                                        {/* ORDER STATUS */}

                                        <div className="my-order-detail">

                                            <span className="my-order-detail-label">
                                                ORDER
                                                STATUS
                                            </span>

                                            <span
                                                className={`my-order-status my-order-status-${getOrderStatusClass(
                                                    order.status
                                                )}`}
                                            >
                                                <span className="my-order-status-dot" />

                                                {getOrderStatusLabel(
                                                    order.status
                                                )}
                                            </span>

                                        </div>

                                        {/* PAYMENT METHOD */}

                                        <div className="my-order-detail">

                                            <span className="my-order-detail-label">
                                                PAYMENT
                                                METHOD
                                            </span>

                                            <div className="my-order-payment-method">

                                                <CreditCard
                                                    size={
                                                        15
                                                    }
                                                />

                                                <span>
                                                    {getPaymentMethodLabel(
                                                        order.paymentMethod
                                                    )}
                                                </span>

                                            </div>

                                        </div>

                                        {/* PAYMENT STATUS */}

                                        <div className="my-order-detail">

                                            <span className="my-order-detail-label">
                                                PAYMENT
                                                STATUS
                                            </span>

                                            <span
                                                className={`my-order-payment-status my-order-payment-status-${getPaymentStatusClass(
                                                    order.paymentStatus
                                                )}`}
                                            >
                                                {getPaymentStatusLabel(
                                                    order.paymentStatus
                                                )}
                                            </span>

                                        </div>

                                    </div>

                                    {/* TRANSACTION */}

                                    {order.transactionId && (
                                        <div className="my-order-transaction">

                                            <div className="my-order-transaction-icon">
                                                <CircleDollarSign
                                                    size={
                                                        16
                                                    }
                                                />
                                            </div>

                                            <div>
                                                <span>
                                                    TRANSACTION
                                                    ID
                                                </span>

                                                <strong
                                                    title={
                                                        order.transactionId
                                                    }
                                                >
                                                    {
                                                        order.transactionId
                                                    }
                                                </strong>
                                            </div>

                                        </div>
                                    )}

                                    {/* BOTTOM */}

                                    <div className="my-order-card-footer">

                                        <div className="my-order-footer-info">

                                            {order.paymentStatus ===
                                                "Paid" && (
                                                    <span className="my-order-paid-message">
                                                        Payment
                                                        completed
                                                        successfully
                                                    </span>
                                                )}

                                            {order.paymentStatus !==
                                                "Paid" &&
                                                order.status ===
                                                "pending" && (
                                                    <span className="my-order-pending-message">
                                                        Order is
                                                        awaiting
                                                        confirmation
                                                    </span>
                                                )}

                                        </div>

                                        <div className="my-order-actions">

                                            {order.status ===
                                                "pending" && (
                                                    <button
                                                        type="button"
                                                        className="my-order-cancel-button"
                                                        onClick={() =>
                                                            handleCancelOrder(
                                                                order._id
                                                            )
                                                        }
                                                    >
                                                        Cancel
                                                    </button>
                                                )}

                                            <button
                                                type="button"
                                                className="my-order-view-button"
                                                onClick={() =>
                                                    navigate(
                                                        `/dashboard/orders/${order._id}`
                                                    )
                                                }
                                            >
                                                View Details

                                                <ChevronRight
                                                    size={
                                                        16
                                                    }
                                                />
                                            </button>

                                        </div>

                                    </div>

                                </article>
                            )
                        )}

                    </div>
                )}

            </div>
        </div>
    );
}

export default MyOrders;