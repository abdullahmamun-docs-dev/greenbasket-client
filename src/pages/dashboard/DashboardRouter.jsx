import { Navigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function DashboardRouter() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === "Admin") {
    return <Navigate to="/dashboard/admin" replace />;
  }

  if (user.role === "Store Manager") {
    return <Navigate to="/dashboard/manager" replace />;
  }

  return <Navigate to="/dashboard/customer" replace />;
}

export default DashboardRouter;