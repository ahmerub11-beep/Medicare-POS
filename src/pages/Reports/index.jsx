import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import SalesReport from './SalesReport'
import PurchaseReport from './PurchaseReport'
import ProfitLossReport from './ProfitLossReport'
import StockReport from './StockReport'
import ExpiryReport from './ExpiryReport'
import ExpenseReport from './ExpenseReport'
import CreditReport from './CreditReport'

const Reports = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<SalesReport />} />
        <Route path="sales" element={<SalesReport />} />
        <Route path="purchases" element={<PurchaseReport />} />
        <Route path="profit-loss" element={<ProfitLossReport />} />
        <Route path="stock" element={<StockReport />} />
        <Route path="expiry" element={<ExpiryReport />} />
        <Route path="expenses" element={<ExpenseReport />} />
        <Route path="credit" element={<CreditReport />} />
        <Route path="*" element={<Navigate to="/reports" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Reports
