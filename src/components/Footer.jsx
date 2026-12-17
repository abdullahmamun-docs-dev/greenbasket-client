function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">
            <span className="brand-mark">G</span>
            <span className="brand-name">GreenBasket</span>
          </div>

          <p className="footer-description">
            Fresh groceries, trusted stores, and convenient delivery—all in
            one place.
          </p>
        </div>

        <div>
          <h3 className="footer-title">Quick Links</h3>

          <div className="footer-links">
            <a href="/">Home</a>
            <a href="/shop">Shop</a>
            <a href="/login">Login</a>
          </div>
        </div>

        <div>
          <h3 className="footer-title">GreenBasket</h3>

          <div className="footer-links">
            <a href="/register">Create Account</a>
            <a href="/shop">Browse Products</a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 GreenBasket. All rights reserved.</p>

        <p>Smart Grocery Marketplace & Delivery System</p>
      </div>
    </footer>
  );
}

export default Footer;