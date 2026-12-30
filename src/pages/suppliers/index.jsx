import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import SupplierList from './SupplierList'
import AddSupplier from './AddSupplier'
import EditSupplier from './EditSupplier'

const Suppliers = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<SupplierList />} />
        <Route path="new" element={<AddSupplier />} />
        <Route path=":id/edit" element={<EditSupplier />} />
        <Route path="*" element={<Navigate to="/suppliers" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Suppliers
