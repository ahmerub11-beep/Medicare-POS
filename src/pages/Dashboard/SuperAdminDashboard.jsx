import { useEffect, useState } from 'react'
import {
  ChevronDown,
  CircleAlert,
  CreditCard,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
  WalletCards,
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

function SuperAdminDashboard() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateInputValue())

  useEffect(() => {
    api.get('/dashboard/summary', { params: { date: selectedDate } })
      .then((response) => setSummary(response.data.data))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Unable to load dashboard data')
      })
  }, [selectedDate])

  const formatAmount = (value) => formatCurrency(value)

  const stockSummary = summary?.stockSummary || {}
  const paymentSummary = summary?.paymentSummary || {}
  const salesPeriods = summary?.salesPeriods || {}
  const salesData = (summary?.salesData || []).map((item) => ({
    day: item.month,
    sales: Number(item.sales || 0),
  }))
  const stockTotal = Number(stockSummary.total || 0)
  const percent = (value) => stockTotal > 0 ? `${Math.round((Number(value || 0) / stockTotal) * 100)}%` : '0%'
  const recentTransactions = [
    ...(summary?.recentSales || []).map((item) => ({ ...item, source: 'sale' })),
    ...(summary?.recentPayments || []).map((item) => ({ ...item, source: 'payment' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5)

  const metricCards = [
    { label: 'Daily Sales', value: formatAmount(salesPeriods.daily), Icon: ShoppingCart, tone: 'blue' },
    { label: 'Weekly Sales', value: formatAmount(salesPeriods.weekly), Icon: TrendingUp, tone: 'blue' },
    { label: 'Monthly Sales', value: formatAmount(salesPeriods.monthly), Icon: WalletCards, tone: 'violet' },
    { label: 'Yearly Sales', value: formatAmount(salesPeriods.yearly), Icon: TrendingUp, tone: 'violet' },
    { label: 'Total Purchases', value: formatAmount(summary?.totalPurchases), Icon: Package, tone: 'green' },
    { label: 'Gross Profit', value: formatAmount(summary?.grossProfit), Icon: TrendingUp, tone: 'violet' },
    { label: 'Net Profit', value: formatAmount(summary?.netProfit), Icon: TrendingUp, tone: 'green' },
    { label: 'Total Expenses', value: formatAmount(summary?.totalExpenses), Icon: CreditCard, tone: 'orange' },
    { label: 'Inventory Valuation', value: formatAmount(summary?.inventoryValuation), Icon: Package, tone: 'blue' },
    { label: 'Low Stock Items', value: summary ? Number(summary.lowStock || 0).toLocaleString() : '—', Icon: CircleAlert, tone: 'red', alert: true },
    { label: 'Total Customers', value: summary ? Number(summary.totalCustomers || 0).toLocaleString() : '—', Icon: Users, tone: 'orange' },
  ]

  const stockItems = [
    ['In Stock', `${stockSummary.inStock || 0} (${percent(stockSummary.inStock)})`, '#3a9d68'],
    ['Low Stock', `${stockSummary.lowStock || 0} (${percent(stockSummary.lowStock)})`, '#ef9f2b'],
    ['Out of Stock', `${stockSummary.outOfStock || 0} (${percent(stockSummary.outOfStock)})`, '#ea5545'],
    ['Expired', `${stockSummary.expired || 0} (${percent(stockSummary.expired)})`, '#2c86bb'],
    ['Total Items', `${stockTotal} (100%)`, '#7d87a1'],
  ]

  const payments = [
    ['Total Received', formatAmount(paymentSummary.received), '#55a960'],
    ['Total Pending', formatAmount(paymentSummary.pending), '#f19b31'],
    ['Total Overdue', formatAmount(paymentSummary.overdue), '#ed4a56'],
  ]

  return (
    <section className="dashboard-page">
      <div className="dashboard-heading">
        <h1>Dashboard</h1>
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

      <div className="metric-grid">
        {metricCards.map(({ label, value, Icon, tone, alert }) => (
          <article className={`metric-card ${alert ? 'metric-alert' : ''}`} key={label}>
            <div className={`metric-icon metric-${tone}`}><Icon size={18} /></div>
            <div>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </article>
        ))}
      </div>

      <div className="dashboard-grid middle-grid">
        <article className="dashboard-card sales-card">
          <div className="card-heading">
            <h2>Sales Overview</h2>
            <button>This Month <ChevronDown size={11} /></button>
          </div>
          <div className="sales-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid stroke="#edf1f4" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 8, fill: '#7d8a99' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 8, fill: '#7d8a99' }} axisLine={false} tickLine={false} ticks={[0, 10000, 20000, 30000, 40000, 50000]} />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#2f78e8" strokeWidth={2} dot={{ r: 3, fill: '#fff', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="dashboard-card top-products">
          <div className="card-heading"><h2>Top Selling Medicines</h2></div>
          <div className="medicine-list">
            {(summary?.topSellingMedicines || []).map((medicine) => (
              <div className="medicine-row" key={medicine.name}>
                <span className="medicine-icon">{medicine.name.charAt(0)}</span>
                <span>{medicine.name}</span>
                <strong>{formatAmount(medicine.sales)}</strong>
              </div>
            ))}
            {(!summary?.topSellingMedicines || summary.topSellingMedicines.length === 0) && (
              <div className="text-muted px-2 pt-3">No sales data available.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card stock-card">
          <div className="card-heading"><h2>Stock Summary</h2></div>
          <div className="donut-layout">
            <div className="stock-donut">
              <div><strong>{stockTotal}</strong><span>Items</span></div>
            </div>
            <div className="legend">
              {stockItems.map(([label, value, color]) => (
                <div key={label}><span className="legend-dot" style={{ background: color }} /><span>{label}</span><strong>{value}</strong></div>
              ))}
            </div>
          </div>
        </article>
      </div>

      <div className="dashboard-grid lower-grid">
        <article className="dashboard-card expiry-card">
          <div className="card-heading"><h2>Expiry Alerts</h2><button>View All</button></div>
          <div className="dashboard-row-scroll">
            {(summary?.expiryRows || []).map((batch) => (
              <div className="alert-row" key={batch.id}>
                <CircleAlert size={12} />
                <strong>{batch.name}</strong>
                <span>{batch.batchNumber}</span>
                <span>{batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString() : '—'}</span>
                <em>{batch.quantity} Left</em>
              </div>
            ))}
            {(!summary?.expiryRows || summary.expiryRows.length === 0) && (
              <div className="text-muted px-3 pt-3">No expiry alerts.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card transactions-card">
          <div className="card-heading"><h2>Recent Transactions</h2><button>View All</button></div>
          <div className="dashboard-row-scroll">
            {recentTransactions.map(({ id, type, amount, date }) => (
              <div className="transaction-row" key={id}>
                <CreditCard size={13} />
                <strong>{id}</strong>
                <span>{type}</span>
                <b>{formatAmount(amount)}</b>
                <small>{date ? new Date(date).toLocaleDateString() : '—'}</small>
              </div>
            ))}
            {recentTransactions.length === 0 && (
              <div className="text-muted px-3 pt-3">No recent transactions.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card payment-card">
          <div className="card-heading"><h2>Payment Overview</h2><button>This Month <ChevronDown size={11} /></button></div>
          <div className="payment-layout">
            <div className="payment-donut"><div><strong>{formatAmount(paymentSummary.received)}</strong><span>Received</span></div></div>
            <div className="payment-legend">
              {payments.map(([label, value, color]) => (
                <div key={label}><span style={{ background: color }} /><span>{label}</span><strong>{value}</strong></div>
              ))}
            </div>
          </div>
        </article>
      </div>

      <div className="dashboard-grid admin-detail-grid">
        <article className="dashboard-card admin-detail-card">
          <div className="card-heading"><h2>Customer Outstanding Credit</h2></div>
          <div className="analytics-list">
            {(summary?.customerOutstanding || []).map((item) => (
              <div className="analytics-row" key={item.name}>
                <span>{item.name}</span><strong>{formatAmount(item.amount)}</strong>
              </div>
            ))}
            {(!summary?.customerOutstanding || summary.customerOutstanding.length === 0) && (
              <div className="text-muted px-2 pt-3">No outstanding customer credit.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card admin-detail-card">
          <div className="card-heading"><h2>Supplier Outstanding Payments</h2></div>
          <div className="analytics-list">
            {(summary?.supplierOutstanding || []).map((item) => (
              <div className="analytics-row" key={item.name}>
                <span>{item.name}</span><strong>{formatAmount(item.amount)}</strong>
              </div>
            ))}
            {(!summary?.supplierOutstanding || summary.supplierOutstanding.length === 0) && (
              <div className="text-muted px-2 pt-3">No outstanding supplier payments.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card admin-detail-card">
          <div className="card-heading"><h2>Manager &amp; Staff Performance</h2></div>
          <div className="analytics-list">
            {[...(summary?.managerPerformance || []), ...(summary?.cashiersPerformance || [])].map((item) => (
              <div className="analytics-row" key={item.name}>
                <span>{item.name}</span>
                <strong>{formatAmount(item.sales)}</strong>
                <small>{item.orders} orders</small>
              </div>
            ))}
            {(!summary?.managerPerformance?.length && !summary?.cashiersPerformance?.length) && (
              <div className="text-muted px-2 pt-3">No performance data available.</div>
            )}
          </div>
        </article>

        <article className="dashboard-card admin-detail-card">
          <div className="card-heading"><h2>Low Stock Medicines</h2></div>
          <div className="analytics-list">
            {(summary?.stockItems || []).map((item) => (
              <div className="analytics-row" key={item.name}>
                <span>{item.name}</span><strong>{item.stock} left</strong>
              </div>
            ))}
            {(!summary?.stockItems || summary.stockItems.length === 0) && (
              <div className="text-muted px-2 pt-3">No low-stock medicines.</div>
            )}
          </div>
        </article>
      </div>

      <article className="dashboard-card business-card">
        <div className="card-heading"><h2>Business Summary</h2></div>
        <div className="business-grid">
          {[
            ['Total Revenue', formatAmount(summary?.totalRevenue), '', '#2879d6', CreditCard],
            ['Total Purchases', formatAmount(summary?.totalPurchases), '', '#62a774', Package],
            ['Net Profit', formatAmount(summary?.netProfit), '', '#696fd8', TrendingUp],
            ['Gross Margin', `${Number(summary?.grossMargin || 0).toFixed(1)}%`, '', '#e19a32', WalletCards],
            ['Gross Transactions', Number(summary?.grossTransactions || 0).toLocaleString(), '', '#4a9c87', ShoppingCart],
          ].map(([label, value, change, color, Icon]) => (
            <div className="business-item" key={label}>
              <Icon size={17} style={{ color }} />
              <span>{label}</span>
              <strong>{value}</strong>
              {change && <small>{change}</small>}
            </div>
          ))}
        </div>
      </article>
    </section>
  )
}

export default SuperAdminDashboard
