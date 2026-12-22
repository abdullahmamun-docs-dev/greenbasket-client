import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  UserRound,
  LogOut,
  Menu,
  X,
  Leaf,
  Package,
  ClipboardList,
  Users,
  Store,
  Tags,
  CreditCard,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";


import { getAvatarUrl } from "../utils/avatar";

function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { user, logout } = useAuth();

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeSidebar();
  };

  const dashboardLinkClass = ({ isActive }) =>
    `dashboard-nav-link ${
      isActive ? "dashboard-nav-link-active" : ""
    }`;

  const role = user?.role || "Normal User";

  const isManager = role === "Store Manager";
  const isAdmin = role === "Admin";

  const getPanelName = () => {
    if (isAdmin) return "Admin Panel";
    if (isManager) return "Store Manager";
    return "Customer Panel";
  };

  const customerLinks = [
    {
      to: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/orders",
      label: "My Orders",
      icon: ShoppingBag,
    },
    {
      to: "/cart",
      label: "My Cart",
      icon: ShoppingCart,
    },
    {
      to: "/dashboard/profile",
      label: "My Profile",
      icon: UserRound,
    },
  ];

  const managerLinks = [
    {
      to: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/manager/products",
      label: "Products",
      icon: Package,
    },
    {
      to: "/dashboard/manager/orders",
      label: "Orders",
      icon: ClipboardList,
    },
    {
      to: "/dashboard/profile",
      label: "My Profile",
      icon: UserRound,
    },
  ];

  const adminLinks = [
    {
      to: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/dashboard/admin/users",
      label: "Users",
      icon: Users,
    },
    {
      to: "/dashboard/admin/stores",
      label: "Stores",
      icon: Store,
    },
    {
      to: "/dashboard/admin/categories",
      label: "Categories",
      icon: Tags,
    },
    {
      to: "/dashboard/admin/transactions",
      label: "Transactions",
      icon: CreditCard,
    },
    {
      to: "/dashboard/profile",
      label: "My Profile",
      icon: UserRound,
    },
  ];

  const navigationLinks = isAdmin
    ? adminLinks
    : isManager
      ? managerLinks
      : customerLinks;

  return (
    <div className="dashboard-layout">
      {isSidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close dashboard menu"
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          isSidebarOpen ? "dashboard-sidebar-open" : ""
        }`}
      >
        <div className="dashboard-sidebar-brand">
          <span className="dashboard-brand-mark">
            <Leaf size={18} strokeWidth={2.5} />
          </span>

          <div>
            <strong>GreenBasket</strong>
            <span>{getPanelName()}</span>
          </div>

          <button
            type="button"
            className="dashboard-sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="dashboard-user-card">
          <div className="dashboard-user-avatar">
            {user?.photoURL ? (
              <img
                src={getAvatarUrl(user?.photoURL, user?.name)}
                alt={user.name || "User"}
              />
            ) : (
              <UserRound size={19} />
            )}
          </div>

          <div className="dashboard-user-info">
            <strong>{user?.name || "User"}</strong>
            <span>{role}</span>
          </div>
        </div>

        <div className="dashboard-sidebar-section">
          <span className="dashboard-sidebar-label">
            {isAdmin
              ? "ADMINISTRATION"
              : isManager
                ? "STORE MANAGEMENT"
                : "MENU"}
          </span>

          <nav className="dashboard-sidebar-nav">
            {navigationLinks.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={dashboardLinkClass}
                  onClick={closeSidebar}
                >
                  <Icon size={18} />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-sidebar-divider" />

          <button
            type="button"
            className="dashboard-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-mobile-header">
          <button
            type="button"
            className="dashboard-mobile-menu-button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open dashboard menu"
          >
            <Menu size={21} />
          </button>

          <div className="dashboard-mobile-brand">
            <span className="dashboard-brand-mark">
              <Leaf size={16} strokeWidth={2.5} />
            </span>

            <div className="dashboard-mobile-brand-content">
              <strong>GreenBasket</strong>
              <span>{getPanelName()}</span>
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;