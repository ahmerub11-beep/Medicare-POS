import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  CircleAlert,
  ClipboardList,
  CreditCard,
  Package,
  ReceiptText,
  ShoppingCart,
  Users,
} from 'lucide-react'
import api from '../../services/api'
import { formatCurrency } from '../../utils/formatCurrency'
import { getLocalDateInputValue, openDatePicker } from '../../utils/datePicker'

function StaffDashboard({ user }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [shift, setShift] = useState(null)
  const [shiftTotals, setShiftTotals] = useState(null)
  const [openingCash, setOpeningCash] = useState('')
  const [closingCash, setClosingCash] = useState('')
  const [shiftLoading, setShiftLoading] = useState(false)
  const [shiftError, setShiftError] = useState('')
  const [shiftSummary, setShiftSummary] = useState(null)
  const [selectedDate, setSelectedDate] = useState(() => getLocalDateInputValue())

  useEffect(() => {
    api.get('/dashboard/summary', { params: { date: selectedDate } })
      .then((response) => setSummary(response.data.data))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Unable to load dashboard data')
      })
    api.get('/shifts/current', { params: { date: selectedDate } })
      .then((response) => {
        setShift(response.data.shift)
        setShiftTotals(response.data.totals)
      })
      .catch((requestError) => {
        setShiftError(requestError.response?.data?.message || 'Unable to load shift')
      })
  }, [selectedDate])

  const startShift = async (event) => {
    event.preventDefault()
    setShiftLoading(true)
    setShiftError('')
    try {
      const response = await api.post('/shifts/start', { openingCash: Number(openingCash) })
      setShift(response.data.shift)
      setShiftTotals(response.data.totals)
      setOpeningCash('')
    } catch (requestError) {
      setShiftError(requestError.response?.data?.message || 'Unable to start shift')
    } finally {
      setShiftLoading(false)
    }
  }

  const endShift = async (event) => {
    event.preventDefault()
    setShiftLoading(true)
    setShiftError('')
    try {
      const response = await api.post('/shifts/end', { closingCash: Number(closingCash) })
      setShift(response.data.shift)
      setShiftTotals(response.data.totals)
      setShiftSummary(response.data.totals)
      setClosingCash('')
      setShift(null)
    } catch (requestError) {
      setShiftError(requestError.response?.data?.message || 'Unable to end shift')
    } finally {
      setShiftLoading(false)
    }
  }

  const metrics = [
    { label: 'Selected Date Sales', value: formatCurrency(summary?.salesToday), Icon: ShoppingCart, tone: 'blue' },
    { label: 'Selected Date Collection', value: formatCurrency(summary?.todayCollection), Icon: ReceiptText, tone: 'green' },
    { label: 'Pending Payments', value: summary ? summary.pendingPayments.toLocaleString() : '—', Icon: ClipboardList, tone: 'orange' },
    { label: 'Low Stock Alerts', value: summary ? summary.lowStock.toLocaleString() : '—', Icon: CircleAlert, tone: 'red', alert: true },
  ]

  const shiftRows = [
    ['Opening Cash', shift?.openingCash],
    ["Today's Cash Sales", shiftTotals?.cashSales],
    ['Card / Online Payments', shiftTotals?.cardOnlineSales],
    ['Credit Sales', shiftTotals?.creditSales],
    ['Cash Refunds', shiftTotals?.cashRefunds],
    ['Expected Cash', shiftTotals?.expectedCash],
  ]
  const isSelectedToday = selectedDate === getLocalDateInputValue()
  const isShiftOpen = shift?.status === 'open'

  return (
    <section className="dashboard-page staff-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Good day{user?.name ? `, ${user.name}` : ''}</h1>
          <span className="manager-welcome">Here is your selected date activity</span>
        </div>
        <label className="date-select">
          <span>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString()}</span>
          <ChevronDown size={12} aria-hidden="true" />
          <input
            type="date"
            value={selectedDate}
            max={getLocalDateInputValue()}
            aria-label="Select dashboard date"
            onClick={(event) => openDatePicker(event.currentTarget)}
            onChange={(event) => setSelectedDate(event.target.value || getLocalDateInputValue())}
          />
        </label>
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

      <div className="metric-grid staff-metrics">
        {metrics.map(({ label, value, Icon, tone, alert }) => (
          <article className={`metric-card ${alert ? 'metric-alert' : ''}`} key={label}>
            <div className={`metric-icon metric-${tone}`}><Icon size={18} /></div>
            <div><span>{label}</span><strong>{value}</strong></div>
          </article>
        ))}
      </div>

      <div className="staff-grid">
        <article className="dashboard-card staff-shift-card">
          <div className="card-heading">
            <h2>Staff Shift Management</h2>
            <span className={isShiftOpen ? 'shift-status open' : 'shift-status'}>
              {isShiftOpen ? 'Shift open' : shift ? 'Shift closed' : 'No shift'}
            </span>
          </div>

          {shiftError && <div className="alert alert-danger mx-3 py-2" role="alert">{shiftError}</div>}

          {shiftSummary && !shift && (
            <div className="shift-summary-alert">
              <strong>Shift ended.</strong>{' '}
              Closing cash: {formatCurrency(shiftSummary.closingCash)} ·{' '}
              Difference: {formatCurrency(shiftSummary.cashDifference)}
            </div>
          )}

          {!shift && isSelectedToday ? (
            <form className="shift-form" onSubmit={startShift}>
              <div>
                <label htmlFor="opening-cash">Opening Cash</label>
                <input
                  id="opening-cash"
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingCash}
                  onChange={(event) => setOpeningCash(event.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              <button type="submit" disabled={shiftLoading}>
                {shiftLoading ? 'Starting...' : 'Start Shift'}
              </button>
            </form>
          ) : shift ? (
            <div className="shift-active">
              <p>
                {isShiftOpen ? 'Shift active since' : 'Shift started'}{' '}
                {new Date(shift.startedAt).toLocaleString()}
              </p>
              <div className="shift-totals">
                {shiftRows.map(([label, amount]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{formatCurrency(amount)}</strong>
                  </div>
                ))}
              </div>
              {isShiftOpen && isSelectedToday && (
                <form className="shift-form end-shift" onSubmit={endShift}>
                  <div>
                    <label htmlFor="closing-cash">Closing Cash</label>
                    <input
                      id="closing-cash"
                      type="number"
                      min="0"
                      step="0.01"
                      value={closingCash}
                      onChange={(event) => setClosingCash(event.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <button type="submit" className="end-button" disabled={shiftLoading}>
                    {shiftLoading ? 'Ending...' : 'End Shift'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="manager-empty">No shift found for this date.</div>
          )}
        </article>

        <article className="dashboard-card staff-actions-card">
          <div className="card-heading"><h2>Quick Actions</h2></div>
          <div className="staff-actions">
            <Link to="/pos"><ShoppingCart size={15} /><span>Start a sale</span></Link>
            <Link to="/products"><Package size={15} /><span>Check products</span></Link>
            <Link to="/customers"><Users size={15} /><span>View customers</span></Link>
            <Link to="/payments"><CreditCard size={15} /><span>Payment history</span></Link>
          </div>
        </article>
      </div>

      <div className="staff-bottom-grid">
        <article className="dashboard-card staff-payment-card">
          <div className="card-heading"><h2>Pending Payments</h2></div>
          <div className="staff-payment-content">
            <div className="payment-ring">
              <strong>{summary?.pendingPayments || 0}</strong>
              <span>Pending</span>
            </div>
            <div>
              <span>Credit / unpaid invoices</span>
              <strong>{formatCurrency(summary?.pendingPaymentAmount)}</strong>
            </div>
          </div>
        </article>

        <article className="dashboard-card staff-stock-card">
          <div className="card-heading"><h2>Low Stock Items</h2></div>
          <div className="manager-stock-list">
            {(summary?.stockItems || []).map((item) => (
              <div className="manager-stock-row" key={item.name}>
                <span className="stock-product-icon"><Package size={13} /></span>
                <span>{item.name}</span>
                <strong>{item.stock} left</strong>
              </div>
            ))}
            {(!summary?.stockItems || summary.stockItems.length === 0) && (
              <div className="manager-empty">No low stock items.</div>
            )}
          </div>
        </article>
      </div>
    </section>
  )
}

export default StaffDashboard
