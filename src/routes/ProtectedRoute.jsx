
import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../context/useAuth";
import { normalizeRole } from "../utils/roles";

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  const role = normalizeRole(user.role);
  if (allowedRoles && !allowedRoles.map(normalizeRole).includes(role)) {
    return <Navigate to="/errors/unauthorized" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
