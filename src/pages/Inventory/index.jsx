import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import StockList from './StockList'
import StockAdjustment from './StockAdjustment'
import StockMovement from './StockMovement'
import LowStock from './LowStock'
import ExpiredProducts from './ExpiredProducts'
import ExpiryAlerts from './ExpiryAlerts'

const Inventory = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<StockList />} />
        <Route path="stock" element={<StockList />} />
        <Route path="adjust" element={<StockAdjustment />} />
        <Route path="movements" element={<StockMovement />} />
        <Route path="low-stock" element={<LowStock />} />
        <Route path="expired" element={<ExpiredProducts />} />
        <Route path="expiry-alerts" element={<ExpiryAlerts />} />
        <Route path="*" element={<Navigate to="/inventory" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Inventory
