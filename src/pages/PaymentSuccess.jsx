import { useEffect, useRef, useState } from "react";

import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  Home,
  LoaderCircle,
  ShoppingBag,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { toast } from "sonner";

import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { verifyStripePayment } from "../services/paymentService";

function PaymentSuccess() {
  const [searchParams] =
    useSearchParams();
  const navigate = useNavigate();

  const sessionId =
    searchParams.get(
      "session_id"
    );

  const { token } = useAuth();
  const { clearCart } = useCart();

  const [
    isVerifying,
    setIsVerifying,
  ] = useState(true);

  const [
    paymentVerified,
    setPaymentVerified,
  ] = useState(false);

  const [
    transactionId,
    setTransactionId,
  ] = useState("");
  const verificationStartedRef = useRef(false);


  useEffect(() => {
    let cancelled = false;

    const verifyPayment =
      async () => {
        if (
          !sessionId ||
          !token
        ) {
          if (!cancelled) {
            setIsVerifying(false);
          }

          return;
        }
        verificationStartedRef.current = true;

        try {
          const response =
            await verifyStripePayment(
              sessionId,
              token
            );

          if (cancelled) {
            return;
          }

          if (response.success) {
            setPaymentVerified(
              true
            );

            setTransactionId(
              response.transactionId ||
              ""
            );

            clearCart();

            toast.success(
              "Payment verified successfully!"
            );
          } else {
            toast.error(
              "Payment could not be verified."
            );

            navigate(
              `/payment-failed?orderId=${response.orderId || ""}`
            );
          }
        } catch (error) {
          if (cancelled) {
            return;
          }

          console.error(
            "Payment verification error:",
            error.response?.data ||
            error
          );

          toast.error(
            error.response?.data
              ?.message ||
            "Failed to verify your payment."
          );
        } finally {
          if (!cancelled) {
            setIsVerifying(false);
          }
        }
      };

    verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [
    sessionId,
    token,
    clearCart,
  ]);

  // =========================================
  // VERIFYING
  // =========================================

  if (isVerifying) {
    return (
      <div className="payment-result-page">
        <div className="container">

          <div className="payment-result-card">

            <div className="payment-result-icon payment-result-icon-loading">
              <LoaderCircle
                size={34}
                className="payment-loading-icon"
              />
            </div>

            <span className="section-eyebrow">
              VERIFYING PAYMENT
            </span>

            <h1>
              Confirming Your Payment
            </h1>

            <p>
              We are securely confirming
              your Stripe payment. Please
              do not close or refresh this
              page.
            </p>

            <div className="payment-verification-note">
              <Clock3 size={15} />

              <span>
                This usually takes only a
                few seconds.
              </span>
            </div>

          </div>

        </div>
      </div>
    );
  }

  // =========================================
  // VERIFICATION FAILED
  // =========================================

  if (!paymentVerified) {
    return (
      <div className="payment-result-page">
        <div className="container">

          <div className="payment-result-card">

            <div className="payment-result-icon payment-result-icon-error">
              <CircleAlert
                size={34}
              />
            </div>

            <span className="section-eyebrow">
              PAYMENT VERIFICATION
            </span>

            <h1>
              Payment Could Not Be Verified
            </h1>

            <p>
              We could not confirm your
              payment at this time. Please
              check your order history before
              trying again.
            </p>

            <div className="payment-result-actions">

              <Link
                to="/dashboard/orders"
                className="payment-primary-button"
              >
                <ShoppingBag
                  size={16}
                />
                View My Orders
              </Link>

              <Link
                to="/"
                className="payment-secondary-button"
              >
                <Home
                  size={16}
                />
                Back to Home
              </Link>

            </div>

          </div>

        </div>
      </div>
    );
  }

  // =========================================
  // SUCCESS
  // =========================================

  return (
    <div className="payment-result-page">
      <div className="container">

        <div className="payment-result-card payment-success-card">

          <div className="payment-result-icon payment-result-icon-success">
            <CheckCircle2
              size={38}
            />
          </div>

          <span className="section-eyebrow">
            PAYMENT SUCCESSFUL
          </span>

          <h1>
            Your Order is Confirmed
          </h1>

          <p>
            Your Stripe payment has been
            successfully verified. Your order
            is now being prepared by the store.
          </p>

          {transactionId && (
            <div className="payment-transaction-box">

              <div className="payment-transaction-icon">
                <CreditCard
                  size={17}
                />
              </div>

              <div>
                <span>
                  TRANSACTION ID
                </span>

                <strong
                  title={
                    transactionId
                  }
                >
                  {transactionId}
                </strong>
              </div>

            </div>
          )}

          <div className="payment-success-message">
            <CheckCircle2
              size={15}
            />

            <span>
              Payment completed successfully
            </span>
          </div>

          <div className="payment-result-actions">

            <Link
              to="/dashboard/orders"
              className="payment-primary-button"
            >
              <ShoppingBag
                size={16}
              />
              View My Orders
            </Link>

            <Link
              to="/"
              className="payment-secondary-button"
            >
              <Home
                size={16}
              />
              Back to Home
            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}

export default PaymentSuccess;