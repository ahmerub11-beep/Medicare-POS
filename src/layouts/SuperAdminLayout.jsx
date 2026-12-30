import { Navigate } from "react-router-dom";
import MainLayout from "../components/Layout/MainLayout";
import useAuth from "../context/useAuth";
import { normalizeRole } from "../utils/roles";

function SuperAdminLayout({ children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;
  if (normalizeRole(user?.role) !== "superadmin") return <Navigate to="/errors/unauthorized" replace />;

  return <MainLayout>{children}</MainLayout>;
}

export default SuperAdminLayout;
