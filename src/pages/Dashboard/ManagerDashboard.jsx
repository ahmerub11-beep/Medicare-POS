import { useEffect, useState } from 'react'
import {
  ChevronDown,
  CircleAlert,
  CreditCard,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../../services/api'
import { formatCurrency } from '../../utils/formatCurrency'
import { getLocalDateInputValue, openDatePicker } from '../../utils/datePicker'

function ManagerDashboard({ user }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [shifts, setShifts] = useState([])
  const [salesPeriod, setSalesPeriod] = useState('monthly')
  const [shiftActionError, setShiftActionError] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateInputValue())

  useEffect(() => {
    api.get('/dashboard/summary', { params: { date: selectedDate } })
      .then((response) => setSummary(response.data.data))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Unable to load dashboard data')
      })
  }, [selectedDate])

  useEffect(() => {
    api.get('/shifts')
      .then((response) => setShifts(response.data.shifts || []))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load shift records'))
  }, [])

  const metrics = [
    { label: 'Daily Sales', value: formatCurrency(summary?.salesToday), Icon: ShoppingCart, tone: 'blue' },
    { label: 'Daily Orders', value: summary ? summary.ordersToday.toLocaleString() : '—', Icon: CreditCard, tone: 'green' },
    { label: 'Low Stock', value: summary ? summary.lowStock.toLocaleString() : '—', Icon: CircleAlert, tone: 'red', alert: true },
    { label: 'Active Products', value: summary ? summary.activeProducts.toLocaleString() : '—', Icon: Package, tone: 'violet' },
  ]

  const salesData = salesPeriod === 'daily'
    ? (summary?.dailySalesData || [])
    : salesPeriod === 'weekly'
      ? (summary?.weeklySalesData || [])
      : (summary?.salesData || [])
  const salesKey = salesPeriod === 'daily'
    ? 'day'
    : salesPeriod === 'weekly'
      ? 'week'
      : 'month'
  const stockItems = summary?.stockItems || []
  const openShifts = shifts.filter((shift) => shift.status === 'open')

  const verifyShift = async (shiftId, status) => {
    setShiftActionError('')
    try {
      const { data } = await api.patch(`/shifts/${shiftId}/verify`, { status })
      setShifts((current) => current.map((shift) => shift._id === shiftId ? data.shift : shift))
    } catch (requestError) {
      setShiftActionError(requestError.response?.data?.message || 'Unable to verify shift.')
    }
  }

  return (
    <section className="dashboard-page manager-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Manager Dashboard</h1>
          <span className="manager-welcome">Welcome back{user?.name ? `, ${user.name}` : ''}</span>
        </div>
        <label className="date-select">
          <span>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString()}</span>
          <ChevronDown size={12} aria-hidden="true" />
          <input
            type="date"
            value={selectedDate}
            aria-label="Select dashboard date"
            onClick={(event) => openDatePicker(event.currentTarget)}
            onChange={(event) => {
              setError('')
              setSelectedDate(event.target.value || getLocalDateInputValue())
            }}
          />
        </label>
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      {shiftActionError && <div className="alert alert-danger py-2" role="alert">{shiftActionError}</div>}

      <div className="metric-grid manager-metrics">
        {metrics.map(({ label, value, Icon, tone, alert }) => (
          <article className={`metric-card ${alert ? 'metric-alert' : ''}`} key={label}>
            <div className={`metric-icon metric-${tone}`}><Icon size={18} /></div>
            <div><span>{label}</span><strong>{value}</strong></div>
          </article>
        ))}
      </div>

      <div className="manager-grid">
        <article className="dashboard-card manager-sales">
          <div className="card-heading">
            <h2>Sales Overview</h2>
            <div className="sales-period-toggle">
              {['daily', 'weekly', 'monthly'].map((period) => (
                <button
                  type="button"
                  className={salesPeriod === period ? 'active' : ''}
                  key={period}
                  onClick={() => setSalesPeriod(period)}
                >
                  {period[0].toUpperCase() + period.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="manager-chart">
            {salesData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#edf1f4" vertical={false} />
                  <XAxis dataKey={salesKey} tick={{ fontSize: 8, fill: '#7d8a99' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 8, fill: '#7d8a99' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Line type="monotone" dataKey="sales" stroke="#2879d6" strokeWidth={2} dot={{ r: 3, fill: '#fff', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="manager-empty">No sales data available.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card manager-stock">
          <div className="card-heading"><h2>Low Stock Items</h2></div>
          <div className="manager-stock-list">
            {stockItems.map((item) => (
              <div className="manager-stock-row" key={item.name}>
                <span className="stock-product-icon"><Package size={13} /></span>
                <span>{item.name}</span>
                <strong>{item.stock} left</strong>
              </div>
            ))}
            {stockItems.length === 0 && <div className="manager-empty">No low stock items.</div>}
          </div>
        </article>

        <article className="dashboard-card manager-summary">
          <div className="card-heading"><h2>Operations Summary</h2></div>
          <div className="operations-list">
            <div><span><Users size={13} /> Total Customers</span><strong>{Number(summary?.totalCustomers || 0).toLocaleString()}</strong></div>
            <div><span><TrendingUp size={13} /> Net Profit</span><strong>{formatCurrency(summary?.netProfit)}</strong></div>
            <div><span><CreditCard size={13} /> Pending Payments</span><strong>{Number(summary?.pendingPayments || 0).toLocaleString()}</strong></div>
            <div><span><Users size={13} /> Active Shifts</span><strong>{openShifts.length}</strong></div>
          </div>
        </article>
      </div>

      <div className="manager-analytics-grid">
        <article className="dashboard-card">
          <div className="card-heading"><h2>Top-Selling Medicines</h2></div>
          <div className="analytics-list">
            {(summary?.topSellingMedicines || []).map((item) => (
              <div className="analytics-row" key={item.name}>
                <span>{item.name}</span><strong>{item.quantity} sold</strong><b>{formatCurrency(item.sales)}</b>
              </div>
            ))}
            {(!summary?.topSellingMedicines || summary.topSellingMedicines.length === 0) && <div className="manager-empty">No sales data available.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Recent Sales</h2></div>
          <div className="analytics-list">
            {(summary?.recentSales || []).map((item) => (
              <div className="analytics-row" key={item.id}>
                <span>{item.id}</span><strong>{item.date ? new Date(item.date).toLocaleDateString() : '—'}</strong><b>{formatCurrency(item.amount)}</b>
              </div>
            ))}
            {(!summary?.recentSales || summary.recentSales.length === 0) && <div className="manager-empty">No recent sales.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Recent Purchases</h2></div>
          <div className="analytics-list">
            {(summary?.recentPurchases || []).map((item) => (
              <div className="analytics-row" key={item.id}>
                <span>{item.id}</span><strong>{item.supplier}</strong><b>{formatCurrency(item.amount)}</b>
              </div>
            ))}
            {(!summary?.recentPurchases || summary.recentPurchases.length === 0) && <div className="manager-empty">No recent purchases.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Near-Expiry Medicines</h2></div>
          <div className="analytics-list">
            {(summary?.expiryRows || []).map((item) => (
              <div className="analytics-row" key={item.id}>
                <span>{item.name}</span><strong>{item.quantity} units</strong><b>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : '—'}</b>
              </div>
            ))}
            {(!summary?.expiryRows || summary.expiryRows.length === 0) && <div className="manager-empty">No near-expiry medicines.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Supplier Outstanding</h2></div>
          <div className="analytics-list">
            {(summary?.supplierOutstanding || []).map((item) => (
              <div className="analytics-row" key={item.name}><span>{item.name}</span><b>{formatCurrency(item.amount)}</b></div>
            ))}
            {(!summary?.supplierOutstanding || summary.supplierOutstanding.length === 0) && <div className="manager-empty">No supplier outstanding balance.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Customer Outstanding Credit</h2></div>
          <div className="analytics-list">
            {(summary?.customerOutstanding || []).map((item) => (
              <div className="analytics-row" key={item.name}><span>{item.name}</span><b>{formatCurrency(item.amount)}</b></div>
            ))}
            {(!summary?.customerOutstanding || summary.customerOutstanding.length === 0) && <div className="manager-empty">No customer credit outstanding.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Staff Performance</h2></div>
          <div className="analytics-list">
            {(summary?.staffPerformance || []).map((item) => (
              <div className="analytics-row" key={item.name}>
                <span>{item.name}</span><strong>{item.orders} orders</strong><b>{formatCurrency(item.sales)}</b>
              </div>
            ))}
            {(!summary?.staffPerformance || summary.staffPerformance.length === 0) && <div className="manager-empty">No staff sales activity.</div>}
          </div>
        </article>

        <article className="dashboard-card">
          <div className="card-heading"><h2>Recent Expenses</h2></div>
          <div className="analytics-list">
            {(summary?.recentExpenses || []).map((item) => (
              <div className="analytics-row" key={`${item.title}-${item.date}`}>
                <span>{item.title}</span><strong>{item.category}</strong><b>{formatCurrency(item.amount)}</b>
              </div>
            ))}
            {(!summary?.recentExpenses || summary.recentExpenses.length === 0) && <div className="manager-empty">No recent expenses.</div>}
          </div>
        </article>
      </div>

      <article className="dashboard-card manager-shifts">
        <div className="card-heading"><h2>Staff Shift Reports</h2></div>
        <div className="manager-table-wrap">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Staff</th><th>Status</th><th>Opening</th><th>Cash Sales</th>
                  <th>Refunds</th><th>Expected</th><th>Closing</th><th>Difference</th><th>Verification</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map((shift) => (
                  <tr key={shift._id}>
                    <td>{shift.staff?.name || '—'}<div className="small text-muted">{shift.staff?.email || ''}</div></td>
                    <td><span className={`badge ${shift.status === 'open' ? 'text-bg-success' : 'text-bg-secondary'}`}>{shift.status}</span></td>
                    <td>Rs. {Number(shift.openingCash || 0).toLocaleString()}</td>
                    <td>Rs. {Number(shift.cashSales || 0).toLocaleString()}</td>
                    <td>Rs. {Number(shift.cashRefunds || 0).toLocaleString()}</td>
                    <td>Rs. {Number(shift.expectedCash || 0).toLocaleString()}</td>
                    <td>{shift.closingCash == null ? '—' : `Rs. ${Number(shift.closingCash).toLocaleString()}`}</td>
                    <td>{shift.status === 'closed' ? `Rs. ${Number(shift.cashDifference || 0).toLocaleString()}` : '—'}</td>
                    <td>
                      {shift.status === 'closed' && shift.verificationStatus !== 'verified' ? (
                        <div className="d-flex gap-1">
                          <button type="button" className="btn btn-sm btn-success" onClick={() => verifyShift(shift._id, 'verified')}>Verify</button>
                          <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => verifyShift(shift._id, 'rejected')}>Reject</button>
                        </div>
                      ) : (
                        <span className="text-capitalize">{shift.verificationStatus || 'pending'}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {shifts.length === 0 && (
                  <tr><td colSpan="9" className="text-center text-muted py-4">No shift records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </article>
    </section>
  )
}

export default ManagerDashboard