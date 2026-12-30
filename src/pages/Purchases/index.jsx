import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import PurchaseList from './PurchaseList'
import AddPurchase from './AddPurchase'
import PurchaseDetails from './PurchaseDetails'
import PurchaseReturn from './PurchaseReturn'

const Purchases = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<PurchaseList />} />
        <Route path="new" element={<AddPurchase />} />
        <Route path=":id" element={<PurchaseDetails />} />
        <Route path=":id/return" element={<PurchaseReturn />} />
        <Route path="*" element={<Navigate to="/purchases" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Purchases
