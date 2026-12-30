import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import AddCategory from './AddCategory'
import CategoryList from './CategoryList'

const Categories = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<CategoryList />} />
        <Route path="new" element={<AddCategory />} />
        <Route path="categorylist" element={<CategoryList />} />
        <Route path="addcategory" element={<AddCategory />} />
        <Route path="*" element={<Navigate to="/categories" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Categories
