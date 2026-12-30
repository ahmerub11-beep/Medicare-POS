import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import CustomerList from './CustomerList'
import AddCustomer from './AddCustomer'
import CustomerDetails from './CustomerDetails'
import CustomerLedger from './CustomerLedger'
import useAuth from '../../context/useAuth'
import { normalizeRole } from '../../utils/roles'

const Customers = () => {
  const { user } = useAuth()
  const isStaff = normalizeRole(user?.role) === 'staff'

  return (
    <MainLayout>
      <Routes>
        <Route index element={<CustomerList />} />
        <Route path="new" element={<AddCustomer />} />
        <Route path=":id" element={<CustomerDetails />} />
        {!isStaff && <Route path=":id/ledger" element={<CustomerLedger />} />}
        <Route path="*" element={<Navigate to="/customers" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Customers
