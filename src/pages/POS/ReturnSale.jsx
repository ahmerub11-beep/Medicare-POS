import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'
import useAuth from '../../context/useAuth'
import { normalizeRole } from '../../utils/roles'

function ReturnSale() {
  const { user } = useAuth()
  const isStaff = normalizeRole(user?.role) === 'staff'
  const { saleId } = useParams()
  const navigate = useNavigate()
  const [sale, setSale] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [reason, setReason] = useState('')

  useEffect(() => {
    let active = true
    api.get(`/sales/${saleId}`)
      .then(({ data }) => {
        if (active) setSale(data.sale)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load sale.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [saleId])

  const returnSale = async () => {
    setSubmitting(true)
    setError('')
    try {
      if (isStaff) {
        await api.post(`/sales/${saleId}/return-request`, { reason })
      } else {
        await api.post(`/sales/${saleId}/return`)
      }
      navigate('/pos/history')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to return sale.')
      setSubmitting(false)
    }
  }

  return (
    <section className="pos-return-page container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <h1 className="h3 fw-bold mb-4">Return sale</h1>
      {loading && <p role="status" className="text-muted">Loading saleâ€¦</p>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {sale && (
        <article className="pos-return-card card border-0 shadow-sm" style={{ maxWidth: 640, border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
          <div className="card-body">
            <h2 className="h5">{sale.invoiceNumber}</h2>
            <p className="text-muted">{new Date(sale.createdAt).toLocaleString()}</p>
            <ul className="list-group list-group-flush mb-3">
              {sale.items.map((item, index) => (
                <li className="pos-return-item list-group-item px-0 d-flex justify-content-between" key={`${item.product}-${index}`}>
                  <span>{item.name} Ã— {item.quantity}</span>
                  <span>{Number(item.subtotal).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="d-flex justify-content-between fw-bold mb-4"><span>Total</span><span>{Number(sale.total).toFixed(2)}</span></div>
            {sale.status === 'completed' ? (
              <div className="pos-return-actions d-flex gap-2">
                {isStaff && (
                  <div className="w-100 mb-3">
                    <label className="form-label" htmlFor="return-reason">Reason for return</label>
                    <textarea
                      id="return-reason"
                      className="form-control"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      placeholder="Describe the reason"
                    />
                  </div>
                )}
                <button type="button" className="btn btn-danger" onClick={returnSale} disabled={submitting}>
                  {submitting ? 'Submittingâ€¦' : isStaff ? 'Request return' : 'Confirm full return'}
                </button>
                <Link to="/pos/history" className="btn btn-outline-secondary">Cancel</Link>
              </div>
            ) : <div className="alert alert-info mb-0">This sale has already been returned.</div>}
          </div>
        </article>
      )}
    </section>
  )
}

export default ReturnSale


