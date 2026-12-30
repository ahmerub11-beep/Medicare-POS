import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import ExpenseList from './ExpenseList'
import AddExpense from './AddExpense'
import ExpenseCategories from './ExpenseCategories'

const Expenses = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<ExpenseList />} />
        <Route path="new" element={<AddExpense />} />
        <Route path="categories" element={<ExpenseCategories />} />
        <Route path="*" element={<Navigate to="/expenses" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Expenses
