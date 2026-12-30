import { Navigate, Route, Routes } from 'react-router-dom'
import Auth from './Auth'
import Dashboard from './Dashboard'
import Categories from './Categories'
import Customers from './Customers'
import Errors from './Errors'
import Expenses from './Expenses'
import Inventory from './Inventory'
import Payments from './Payments'
import POS from './POS'
import Products from './Products'
import Purchases from './Purchases'
import Reports from './Reports'
import Suppliers from './suppliers'
import Users from './Users'
import Settings from './Settings'
import MainLayout from '../components/Layout/MainLayout'
import { ProfitChart, SalesChart, StockChart } from '../components/Charts'
import NotFound from './Errors/NotFound'
import Notifications from './Notifications'

const index = () => (
    <Routes>
        <Route path="/auth/*" element={<Auth />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/categories/*" element={<Categories />} />
        <Route path="/customers/*" element={<Customers />} />
        <Route path="/errors/*" element={<Errors />} />
        <Route path="/expenses/*" element={<Expenses />} />
        <Route path="/inventory/*" element={<Inventory />} />
        <Route path="/payments/*" element={<Payments />} />
        <Route path="/pos/*" element={<POS />} />
        <Route path="/products/*" element={<Products />} />
        <Route path="/purchases/*" element={<Purchases />} />
        <Route path="/reports/*" element={<Reports />} />
        <Route path="/suppliers/*" element={<Suppliers />} />
        <Route path="/users/*" element={<Users />} />
        <Route path="/settings/*" element={<Settings />} />
        <Route path="/notifications" element={<MainLayout><Notifications /></MainLayout>} />
        <Route path="/charts" element={<Navigate to="/charts/sales" replace />} />
        <Route path="/charts/sales" element={<MainLayout><div className="container-fluid p-4"><SalesChart /></div></MainLayout>} />
        <Route path="/charts/profit" element={<MainLayout><div className="container-fluid p-4"><ProfitChart /></div></MainLayout>} />
        <Route path="/charts/stock" element={<MainLayout><div className="container-fluid p-4"><StockChart /></div></MainLayout>} />
        <Route path="*" element={<NotFound />} />
    </Routes>
)

export default index