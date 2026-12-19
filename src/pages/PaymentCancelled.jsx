import {
  ArrowLeft,
  CircleAlert,
  CreditCard,
  
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

function PaymentCancelled() {
  return (
    <div className="payment-result-page">
      <div className="container">

        <div className="payment-result-card payment-cancelled-card">

          <div className="payment-result-icon payment-result-icon-cancelled">
            <CircleAlert
              size={38}
            />
          </div>

          <span className="section-eyebrow">
            PAYMENT CANCELLED
          </span>

          <h1>
            Payment Was Cancelled
          </h1>

          <p>
            Your Stripe payment was not
            completed. Don't worry—your
            cart items are still available,
            so you can try again whenever
            you're ready.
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
              Return to Checkout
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

export default PaymentCancelled;