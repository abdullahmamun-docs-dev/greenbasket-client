
import { Route, Routes } from "react-router-dom";

import Home from "../pages/Home";
import Shop from "../pages/Shop";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Wishlist from "../pages/Wishlist";

import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import PaymentFailed from "../pages/PaymentFailed";

import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";

import ProtectedRoute from "./ProtectedRoute";
import CustomerDashboard from "../pages/dashboard/CustomerDashboard";
import MyOrders from "../pages/dashboard/MyOrders";
import DashboardLayout from "../layouts/DashboardLayout";

import DashboardRouter from "../pages/dashboard/DashboardRouter";

import OrderDetails from "../pages/dashboard/OrderDetails";

import MyProfile from "../pages/dashboard/MyProfile";
import ManagerDashboard from "../pages/dashboard/ManagerDashboard";
import ManagerProducts from "../pages/dashboard/ManagerProducts";
import ManagerOrders from "../pages/dashboard/ManagerOrders";
import AdminDashboard from "../pages/dashboard/AdminDashboard";

import PaymentSuccess from "../pages/PaymentSuccess";
import PaymentCancelled from "../pages/PaymentCancelled";
import AdminUsers from "../pages/dashboard/AdminUsers";
import AdminStores from "../pages/dashboard/AdminStores";
import AdminCategories from "../pages/dashboard/AdminCategories";
import AdminTransactions from "../pages/dashboard/AdminTransactions";
import ManagerOrderDetails from "../pages/dashboard/ManagerOrderDetails";

import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}

      <Route path="/" element={<Home />} />

      <Route path="/shop" element={<Shop />} />

      <Route
        path="/shop/:id"
        element={<ProductDetails />}
      />

      <Route path="/cart" element={<Cart />} />

      <Route
        path="/wishlist"
        element={<Wishlist />}
      />

      <Route path="/login" element={<Login />} />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password/:token"
        element={<ResetPassword />}
      />

      {/* Protected Routes */}

      <Route element={<ProtectedRoute />}>
        <Route
          path="/checkout"
          element={<Checkout />}
        />

        <Route element={<DashboardLayout />}>
          <Route
            path="/dashboard"
            element={<DashboardRouter />}
          />

          <Route
            path="/dashboard/manager"
            element={<ManagerDashboard />}
          />

          <Route
            path="/dashboard/manager/products"
            element={<ManagerProducts />}
          />

          <Route
            path="/dashboard/manager/orders"
            element={<ManagerOrders />}
          />

          <Route
            path="/dashboard/customer"
            element={<CustomerDashboard />}
          />

          <Route
            path="/dashboard/orders/:orderId"
            element={<OrderDetails />}
          />

          <Route
            path="/dashboard/profile"
            element={<MyProfile />}
          />

          <Route
            path="/dashboard/orders"
            element={<MyOrders />}
          />

          <Route
            path="/payment-success"
            element={<PaymentSuccess />}
          />

          <Route
            path="/dashboard/admin"
            element={<AdminDashboard />}
          />

          <Route
            path="/dashboard/admin/users"
            element={<AdminUsers />}
          />

          <Route
            path="/payment-cancelled"
            element={<PaymentCancelled />}
          />

          <Route
            path="/payment-failed"
            element={<PaymentFailed />}
          />

          <Route
            path="/dashboard/admin/stores"
            element={<AdminStores />}
          />

          <Route
            path="/dashboard/admin/transactions"
            element={<AdminTransactions />}
          />

          <Route
            path="/dashboard/admin/categories"
            element={<AdminCategories />}
          />

          <Route
            path="/dashboard/manager/orders/:orderId"
            element={<ManagerOrderDetails />}
          />
        </Route>
      </Route>

      {/* 404 / Page Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
