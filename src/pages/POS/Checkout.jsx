import { Link, useNavigate } from 'react-router-dom'
import Payment from './Payment'

function Checkout({ items, onSaleComplete }) {
  const navigate = useNavigate()
  const total = items.reduce((sum, item) => sum + item.price * item.quantity - Number(item.discount || 0), 0)

  const handleComplete = (sale) => {
    onSaleComplete()
    navigate(`/pos/invoice/${sale._id}`, { state: { sale } })
  }

  if (items.length === 0) {
    return (
      <section className="pos-checkout-page container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
        <h1 className="h3 fw-bold">Checkout</h1>
        <p className="text-muted">Your cart is empty.</p>
        <Link to="/pos" className="btn btn-outline-primary">Back to point of sale</Link>
      </section>
    )
  }

  return (
    <section className="pos-checkout-page container-fluid p-4 p-md-5" style={{ minHeight: "calc(100vh - 56px)", padding: "16px 20px", background: "#f5f7fa" }}>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Checkout</h1>
        <p className="text-muted mb-0">Review the sale and select a payment method.</p>
      </div>
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <article className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
            <div className="card-body">
              <h2 className="h5 fw-semibold mb-3">Order summary</h2>
              {items.map((item) => (
                <div className="d-flex justify-content-between gap-3 py-2 border-bottom" key={item.lineId}>
                  <span>
                    {item.name} Ã— {item.quantity}
                    {item.batchNumber && <small className="d-block text-muted">Batch: {item.batchNumber} Â· Expiry: {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'â€”'}</small>}
                  </span>
                  <span>
                    Rs. {(item.price * item.quantity - Number(item.discount || 0)).toFixed(2)}
                    {item.discount > 0 && <small className="d-block text-muted text-end">Discount: Rs. {Number(item.discount).toFixed(2)}</small>}
                  </span>
                </div>
              ))}
              <div className="d-flex justify-content-between fw-bold fs-5 pt-3">
                <span>Total</span><span>{total.toFixed(2)}</span>
              </div>
            </div>
          </article>
        </div>
        <div className="col-12 col-lg-5">
          <article className="card border-0 shadow-sm" style={{ border: "1px solid #edf0f2", borderRadius: 8, background: "#fff", boxShadow: "0 4px 16px rgba(30,55,75,.05)" }}>
            <div className="card-body"><Payment items={items} onComplete={handleComplete} /></div>
          </article>
        </div>
      </div>
    </section>
  )
}

export default Checkout


