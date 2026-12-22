import {
  ArrowLeft,
  CircleX,
  CreditCard,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

function PaymentFailed() {
  return (
    <div className="payment-result-page">
      <div className="container">

        <div className="payment-result-card payment-failed-card">

          <div className="payment-result-icon payment-result-icon-failed">
            <CircleX
              size={38}
            />
          </div>

          <span className="section-eyebrow">
            PAYMENT FAILED
          </span>

          <h1>
            Payment Failed
          </h1>

          <p>
            We couldn't complete your Stripe
            payment. Your order was not
            successfully paid, and you can
            try the payment again.
          </p>

          <div className="payment-cancelled-note">
            <CreditCard
              size={16}
            />

            <span>
              No successful payment was
              recorded for this attempt.
            </span>
          </div>

          <div className="payment-result-actions">

            <Link
              to="/checkout"
              className="payment-primary-button"
            >
              <RefreshCw
                size={16}
              />
              Try Payment Again
            </Link>

            <Link
              to="/cart"
              className="payment-secondary-button"
            >
              <ShoppingBag
                size={16}
              />
              View Cart
            </Link>

          </div>

          <Link
            to="/"
            className="payment-home-link"
          >
            <ArrowLeft
              size={14}
            />
            Back to Home
          </Link>

        </div>

      </div>
    </div>
  );
}

export default PaymentFailed;