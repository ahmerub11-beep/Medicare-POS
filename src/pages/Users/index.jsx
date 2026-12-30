import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import UserList from './UserList'
import AddUser from './AddUser'
import EditUser from './EditUser'
import UserDetails from './UserDetails'

const Users = () => {
  return (
    <MainLayout>
      <Routes>
        <Route index element={<UserList />} />
        <Route path="new" element={<AddUser />} />
        <Route path=":id/edit" element={<EditUser />} />
        <Route path=":id" element={<UserDetails />} />
        <Route path="*" element={<Navigate to="/users" replace />} />
      </Routes>
    </MainLayout>
  )
}

export default Users
