
import {
  ArrowLeft,
  Home,
  ShoppingBasket,
} from "lucide-react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="not-found-page">
      <div className="container">
        <section className="not-found-card">
          <div className="not-found-glow not-found-glow-one" />
          <div className="not-found-glow not-found-glow-two" />

          <div className="not-found-visual">
            <div className="not-found-circle">
              <span>404</span>
            </div>

            <div className="not-found-basket">
              <ShoppingBasket size={25} />
            </div>
          </div>

          <div className="not-found-content">
            <span className="section-eyebrow">
              PAGE NOT FOUND
            </span>

            <h1>
              Looks like this page
              <span> went missing.</span>
            </h1>

            <p>
              Sorry, we couldn't find the page you're looking
              for. It may have been moved, deleted, or the URL
              might be incorrect.
            </p>

            <div className="not-found-actions">
              <Link
                to="/"
                className="not-found-primary-button"
              >
                <Home size={16} />
                Back to Home
              </Link>

              <Link
                to="/shop"
                className="not-found-secondary-button"
              >
                <ShoppingBasket size={16} />
                Explore Shop
              </Link>
            </div>

            <Link
              to="/"
              className="not-found-back-link"
            >
              <ArrowLeft size={14} />
              Return to GreenBasket
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default NotFound;
