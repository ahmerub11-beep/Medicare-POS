import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import api from '../../services/api'

function Invoice() {
  const { saleId } = useParams()
  const { state } = useLocation()
  const [sale, setSale] = useState(state?.sale || null)
  const [loading, setLoading] = useState(!state?.sale)
  const [error, setError] = useState('')

  useEffect(() => {
    if (sale) return

    let active = true
    api.get(`/sales/${saleId}`)
      .then(({ data }) => {
        if (active) setSale(data.sale)
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || 'Unable to load invoice.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [sale, saleId])

  return (
    <section className="pos-invoice-page" style={{ padding: '16px 20px', background: '#f6f8fa', minHeight: 'calc(100vh - 56px)' }}>
      <div className="pos-invoice-header d-flex justify-content-between align-items-center gap-3 mb-4">
        <h1 className="h3 fw-bold mb-0">Invoice</h1>
        <button type="button" className="btn btn-outline-secondary" onClick={() => window.print()} disabled={!sale}>
          Print invoice
        </button>
      </div>
      {loading && <p role="status" className="text-muted">Loading invoice…</p>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {sale && (
        <article className="pos-invoice-card" style={{ maxWidth: 480, margin: '0 auto', background: '#fff', border: '1px solid #edf0f2', borderRadius: 6, boxShadow: '0 4px 16px rgba(30,55,75,.05)' }}>
          <div className="pos-invoice-content" style={{ padding: 18, fontFamily: 'monospace', fontSize: 12 }}>
            <div className="d-flex flex-column flex-sm-row justify-content-between gap-3 mb-4">
              <div><h2 className="h4 fw-bold">Sale receipt</h2><p className="text-muted mb-0">{sale.invoiceNumber}</p></div>
              <div className="text-sm-end text-muted">
                {new Date(sale.createdAt).toLocaleString()}<br />
                Cashier: {sale.cashier?.name || '—'}
              </div>
            </div>
            <div className="table-responsive">
              <table className="table align-middle">
                <thead><tr><th>Product</th><th>Qty</th><th>Unit price</th><th className="text-end">Subtotal</th></tr></thead>
                <tbody>
                  {sale.items.map((item, index) => (
                    <tr key={`${item.product}-${index}`}>
                      <td>{item.name}</td><td>{item.quantity}</td>
                      <td>{Number(item.unitPrice).toFixed(2)}</td>
                      <td className="text-end">{Number(item.subtotal).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot><tr><th colSpan="3">Total</th><th className="text-end">{Number(sale.total).toFixed(2)}</th></tr></tfoot>
              </table>
            </div>
            {(sale.discountAmount > 0 || sale.discountPercent > 0) && (
              <p style={{ textAlign: 'right', margin: '8px 0' }}>Discount: {Number(sale.discountAmount || 0).toFixed(2)}</p>
            )}
            {sale.prescription && <p style={{ margin: '8px 0' }}>Prescription: {sale.prescription}</p>}
            <p style={{ margin: '8px 0' }}>Paid by {sale.paymentMethod} · Status: {sale.status}</p>
            <Link to="/pos" className="btn btn-primary">New sale</Link>
          </div>
        </article>
      )}
    </section>
  )
}

export default Invoice
