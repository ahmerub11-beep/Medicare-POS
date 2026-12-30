import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import AddProduct from './AddProduct'
import EditProduct from './EditProduct'
import ProductDetails from './ProductDetails'
import ProductList from './ProductList'
import useAuth from '../../context/useAuth'
import { normalizeRole } from '../../utils/roles'

const Products = () => {
  const { user } = useAuth()
  const isStaff = normalizeRole(user?.role) === 'staff'

  return (
    <MainLayout>
      <Routes>
        <Route index element={<ProductList />} />
        {!isStaff && <Route path="new" element={<AddProduct />} />}
        {!isStaff && <Route path=":id/edit" element={<EditProduct />} />}
        <Route path=":id" element={<ProductDetails />} />
        <Route path="*" element={<Navigate to="/products" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Products
