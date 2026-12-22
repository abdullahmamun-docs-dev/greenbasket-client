
import { Link, NavLink } from "react-router-dom";
import {
  ShoppingCart,
  Heart,
  Menu,
  X,
  ShoppingBasket,
  Leaf,
  User,
  ChevronDown,
  LayoutDashboard,
  Package,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, logout } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? "nav-link-active" : ""}`;

  const closeMobileMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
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
            <ShoppingBasket
              size={21}
              strokeWidth={2.2}
            />

            <span className="brand-leaf">
              <Leaf
                size={10}
                strokeWidth={2.7}
              />
            </span>
          </span>

          <span className="brand-content">
            <span className="brand-name">
              GreenBasket
            </span>

            <span className="brand-tagline">
              Fresh • Local • Delivered
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="desktop-nav"
          aria-label="Main navigation"
        >
          <NavLink
            to="/"
            className={navLinkClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            className={navLinkClass}
          >
            Shop
          </NavLink>

          {isAuthenticated && (
            <NavLink
              to="/dashboard"
              className={navLinkClass}
            >
              Dashboard
            </NavLink>
          )}
        </nav>

        {/* Right Actions */}
        <div className="navbar-actions">
          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="cart-button"
            aria-label="Wishlist"
          >
            <Heart
              size={19}
              strokeWidth={2}
            />

            {wishlistCount > 0 && (
              <span className="cart-count">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="cart-button"
            aria-label="Shopping cart"
          >
            <ShoppingCart
              size={19}
              strokeWidth={2}
            />

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Logged-in User */}
          {isAuthenticated && user ? (
            <div className="profile-wrapper">
              <button
                type="button"
                className="profile-button"
                onClick={() =>
                  setIsProfileOpen(
                    (previous) => !previous
                  )
                }
                aria-expanded={isProfileOpen}
              >
                <span className="profile-avatar">
                  {user.photoURL ? (
                    <>
                      <img
                        src={user.photoURL}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          event.currentTarget.style.display =
                            "none";

                          event.currentTarget.nextElementSibling.hidden =
                            false;
                        }}
                      />

                      <span
                        className="profile-avatar-fallback"
                        hidden
                      >
                        <User size={17} />
                      </span>
                    </>
                  ) : (
                    <User size={17} />
                  )}
                </span>

                <span className="profile-name">
                  {user.name}
                </span>

                <ChevronDown
                  size={15}
                  className={`profile-chevron ${
                    isProfileOpen
                      ? "profile-chevron-open"
                      : ""
                  }`}
                />
              </button>

              {isProfileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <span className="profile-dropdown-avatar">
                      {user.photoURL ? (
                        <>
                          <img
                            src={user.photoURL}
                            alt={user.name}
                            referrerPolicy="no-referrer"
                            onError={(event) => {
                              event.currentTarget.style.display =
                                "none";

                              event.currentTarget.nextElementSibling.hidden =
                                false;
                            }}
                          />

                          <span
                            className="profile-avatar-fallback"
                            hidden
                          >
                            <User size={18} />
                          </span>
                        </>
                      ) : (
                        <User size={18} />
                      )}
                    </span>

                    <div>
                      <strong>
                        {user.name}
                      </strong>

                      <span>
                        {user.email}
                      </span>
                    </div>
                  </div>

                  <div className="profile-dropdown-divider" />

                  <Link
                    to="/dashboard"
                    className="profile-dropdown-item"
                    onClick={() =>
                      setIsProfileOpen(false)
                    }
                  >
                    <LayoutDashboard size={17} />
                    <span>
                      Dashboard
                    </span>
                  </Link>

                  <Link
                    to="/dashboard/orders"
                    className="profile-dropdown-item"
                    onClick={() =>
                      setIsProfileOpen(false)
                    }
                  >
                    <Package size={17} />
                    <span>
                      My Orders
                    </span>
                  </Link>

                  <Link
                    to="/dashboard/profile"
                    className="profile-dropdown-item"
                    onClick={() =>
                      setIsProfileOpen(false)
                    }
                  >
                    <User size={17} />
                    <span>
                      My Profile
                    </span>
                  </Link>

                  <div className="profile-dropdown-divider" />

                  <button
                    type="button"
                    className="profile-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    <span>
                      Logout
                    </span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-actions">
              <Link
                to="/login"
                className="navbar-login"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="navbar-get-started"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu */}
          <button
            type="button"
            className="mobile-menu-button"
            onClick={() =>
              setIsMenuOpen(
                (previous) => !previous
              )
            }
            aria-label={
              isMenuOpen
                ? "Close navigation"
                : "Open navigation"
            }
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="mobile-nav-wrapper">
          <nav
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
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
              to="/wishlist"
              className={navLinkClass}
              onClick={closeMobileMenu}
            >
              <Heart size={17} />
              Wishlist
              {wishlistCount > 0 && (
                <span className="cart-count">
                  {wishlistCount}
                </span>
              )}
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/dashboard"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  Dashboard
                </NavLink>

                <NavLink
                  to="/dashboard/orders"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  My Orders
                </NavLink>

                <NavLink
                  to="/dashboard/profile"
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  My Profile
                </NavLink>

                <button
                  type="button"
                  className="mobile-logout-button"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <div className="mobile-auth-actions">
                <Link
                  to="/login"
                  className="mobile-login"
                  onClick={closeMobileMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="mobile-register"
                  onClick={closeMobileMenu}
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
