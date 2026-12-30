import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import PaymentList from './PaymentList'
import PaymentHistory from './PaymentHistory'

const Payments = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<PaymentList />} />
        <Route path="history" element={<PaymentHistory />} />
        <Route path="*" element={<Navigate to="/payments" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Payments
