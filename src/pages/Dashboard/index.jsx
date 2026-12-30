import { Navigate, Route, Routes } from 'react-router-dom'
import SuperAdminLayout from '../../layouts/SuperAdminLayout'
import ManagerLayout from '../../layouts/ManagerLayout'
import StaffLayout from '../../layouts/StaffLayout'
import SuperAdminDashboard from './SuperAdminDashboard'
import ManagerDashboard from './ManagerDashboard'
import StaffDashboard from './StaffDashboard'
import useAuth from '../../context/useAuth'
import { normalizeRole } from '../../utils/roles'

const DashboardHome = () => {
  const { isAuthenticated, user, isAuthReady } = useAuth()

  if (!isAuthReady) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100">
        <div className="spinner-border text-primary" role="status" aria-label="Loading dashboard" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />
  }

  const role = normalizeRole(user.role)

  if (role === 'superadmin') {
    return <SuperAdminLayout><SuperAdminDashboard user={user} /></SuperAdminLayout>
  }

  if (role === 'manager') {
    return <ManagerLayout><ManagerDashboard user={user} /></ManagerLayout>
  }

  if (role === 'staff') {
    return <StaffLayout><StaffDashboard user={user} /></StaffLayout>
  }

  return <Navigate to="/errors/unauthorized" replace />
}

const Dashboard = () => (
  <Routes>
    <Route index element={<DashboardHome />} />
    <Route path="*" element={<Navigate to="." replace />} />
  </Routes>
)

export default Dashboard
