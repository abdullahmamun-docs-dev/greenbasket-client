
import { Link, NavLink } from "react-router-dom";
import {
  ShoppingCart,
  Menu,
  X,
  ShoppingBasket,
  Leaf,
} from "lucide-react";
import { useState } from "react";
import { useCart } from "../hooks/useCart";
function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { cartCount } = useCart();

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? "nav-link-active" : ""}`;

  const closeMobileMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <Link
          to="/"
          className="navbar-brand"
          onClick={closeMobileMenu}
          aria-label="GreenBasket home"
        >
          <span className="brand-mark">
            <ShoppingBasket size={22} strokeWidth={2} />
            <span className="brand-leaf">
              <Leaf size={11} strokeWidth={2.5} />
            </span>
          </span>

          <span className="brand-content">
            <span className="brand-name">GreenBasket</span>
            <span className="brand-tagline">
              Fresh • Local • Delivered
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>

          <NavLink to="/login" className={navLinkClass}>
            Login
          </NavLink>

          <NavLink to="/register" className="nav-register">
            Get Started
          </NavLink>
        </nav>

        {/* Actions */}
        <div className="navbar-actions">
          <Link
            to="/cart"
            className="cart-button"
            aria-label="Shopping cart"
          >
            <ShoppingCart size={20} strokeWidth={2} />
            {/* <span className="cart-count">0</span> */}
            <span className="cart-count">{cartCount}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <NavLink
            to="/"
            className={navLinkClass}
            onClick={closeMobileMenu}
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            className={navLinkClass}
            onClick={closeMobileMenu}
          >
            Shop
          </NavLink>

          <NavLink
            to="/login"
            className={navLinkClass}
            onClick={closeMobileMenu}
          >
            Login
          </NavLink>

          <NavLink
            to="/register"
            className="mobile-register"
            onClick={closeMobileMenu}
          >
            Get Started
          </NavLink>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
