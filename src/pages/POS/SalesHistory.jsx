import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import useAuth from '../../context/useAuth'
import { normalizeRole } from '../../utils/roles'

function SalesHistory({ returnsOnly = false }) {
  const { user } = useAuth()
  const isStaff = normalizeRole(user?.role) === 'staff'
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [returnRequests, setReturnRequests] = useState([])
  const [processingId, setProcessingId] = useState('')
  const visibleSales = returnsOnly ? sales.filter((sale) => sale.status === 'returned') : sales

  const processReturn = async (requestId, action) => {
    setProcessingId(requestId)
    setError('')
    try {
      await api.post(`/sales/requests/${requestId}/${action}`)
      setReturnRequests((current) => current.filter((request) => request._id !== requestId))
    } catch (requestError) {
      setError(requestError.response?.data?.message || `Unable to ${action} return request.`)
    } finally {
      setProcessingId('')
    }
  }

  useEffect(() => {
    let active = true
    api.get('/sales')
      .then(({ data }) => {
        if (active) setSales(data.sales)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load sales history.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    if (returnsOnly && normalizeRole(user?.role) !== 'staff') {
      api.get('/sales/requests?status=pending')
        .then(({ data }) => {
          if (active) setReturnRequests(data.requests || [])
        })
        .catch((requestError) => {
          if (active) setError(requestError.response?.data?.message || 'Unable to load return requests.')
        })
    }

    return () => {
      active = false
    }
  }, [returnsOnly, user?.role])

  return (
    <section className="pos-sales-history-page container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <div className="pos-history-header d-flex align-items-center justify-content-between gap-3 mb-4">
        <div><h1 className="h3 fw-bold mb-1">{returnsOnly ? 'Sales returns' : 'Sales history'}</h1><p className="text-muted mb-0">{returnsOnly ? 'Returned sales and return requests.' : 'Recent completed and returned sales.'}</p></div>
        <Link to="/pos" className="btn btn-primary">New sale</Link>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {returnsOnly && !isStaff && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <h2 className="h5 fw-bold mb-3">Pending return approvals</h2>
            {returnRequests.length === 0 ? (
              <p className="text-muted mb-0">No pending return requests.</p>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead><tr><th>Return</th><th>Invoice</th><th>Requested by</th><th>Amount</th><th>Reason</th><th>Actions</th></tr></thead>
                  <tbody>
                    {returnRequests.map((request) => (
                      <tr key={request._id}>
                        <td>{request.returnNumber}</td>
                        <td>{request.sale?.invoiceNumber || 'â€”'}</td>
                        <td>{request.requestedBy?.name || 'â€”'}</td>
                        <td>{Number(request.total || 0).toFixed(2)}</td>
                        <td>{request.reason || 'â€”'}</td>
                        <td>
                          <div className="pos-return-actions d-flex gap-2">
                            <button type="button" className="btn btn-sm btn-success" disabled={processingId === request._id} onClick={() => processReturn(request._id, 'approve')}>Approve</button>
                            <button type="button" className="btn btn-sm btn-outline-danger" disabled={processingId === request._id} onClick={() => processReturn(request._id, 'reject')}>Reject</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {loading ? <p role="status" className="text-muted">Loading salesâ€¦</p> : (
        <div className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead><tr><th>Invoice</th><th>Date</th><th>Cashier</th><th>Payment</th><th>Status</th><th className="text-end">Total</th><th>Actions</th></tr></thead>
              <tbody>
                {visibleSales.map((sale) => (
                  <tr key={sale._id}>
                    <td>{sale.invoiceNumber}</td>
                    <td>{new Date(sale.createdAt).toLocaleString()}</td>
                    <td>{sale.cashier?.name || 'â€”'}</td>
                    <td className="text-capitalize">{sale.paymentMethod}</td>
                    <td className="text-capitalize">{sale.status}</td>
                    <td className="text-end">{Number(sale.total).toFixed(2)}</td>
                    <td className="text-end">
                      <div className="pos-sale-actions d-inline-flex gap-2">
                        <Link to={`/pos/invoice/${sale._id}`} className="btn btn-sm btn-outline-primary">View</Link>
                        {sale.status === 'completed' && (
                          <Link to={`/pos/return/${sale._id}`} className="btn btn-sm btn-outline-danger">
                            {isStaff ? 'Request return' : 'Return'}
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {visibleSales.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-4">{returnsOnly ? 'No sales returns recorded.' : 'No sales recorded.'}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}

export default SalesHistory


