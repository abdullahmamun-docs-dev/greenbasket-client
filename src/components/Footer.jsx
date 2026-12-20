function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-main">
        {/* Brand */}
        <div className="footer-brand-section">
          <div className="footer-brand">
            <span className="brand-mark">G</span>

            <div>
              <span className="brand-name">GreenBasket</span>
              <span className="footer-brand-tagline">
                Smart Grocery Marketplace
              </span>
            </div>
          </div>

          <p className="footer-description">
            Fresh groceries, trusted stores, secure payments, and convenient
            home delivery—all in one place.
          </p>
        </div>

        {/* Explore */}
        <div className="footer-column">
          <h3 className="footer-title">Explore</h3>

          <div className="footer-links">
            <a href="/">Home</a>
            <a href="/shop">Shop</a>
            <a href="/register">Create Account</a>
          </div>
        </div>

        {/* Account */}
        <div className="footer-column">
          <h3 className="footer-title">Account</h3>

          <div className="footer-links">
            <a href="/login">Login</a>
            <a href="/dashboard">Dashboard</a>
            <a href="/cart">Shopping Cart</a>
          </div>
        </div>

        {/* Trust */}
        <div className="footer-column">
          <h3 className="footer-title">Why GreenBasket?</h3>

          <div className="footer-trust">
            <span>✓ Fresh Products</span>
            <span>✓ Secure Checkout</span>
            <span>✓ Fast Delivery</span>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 GreenBasket. All rights reserved.</p>
        <h3>ABDULLAH  AL  MAMUN </h3>

        <p>Smart Grocery Marketplace & Delivery System</p>
      </div>
    </footer>
  );
}

export default Footer;