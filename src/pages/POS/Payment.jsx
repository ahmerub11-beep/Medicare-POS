import { useEffect, useState } from 'react'
import api from '../../services/api'

function Payment({ items, onComplete }) {
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [newCustomerName, setNewCustomerName] = useState('')
  const [newCustomerPhone, setNewCustomerPhone] = useState('')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [prescription, setPrescription] = useState('')

  useEffect(() => {
    api.get('/customers').then(({ data }) => setCustomers(data.customers || [])).catch(() => {})
  }, [])

  const createCustomer = async () => {
    if (!newCustomerName.trim()) {
      setError('Enter a customer name.')
      return null
    }
    const { data } = await api.post('/customers', { name: newCustomerName.trim(), phone: newCustomerPhone.trim() })
    setCustomers((current) => [...current, data.customer])
    setCustomerId(data.customer._id)
    return data.customer._id
  }

  const submitSale = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      let selectedCustomerId = customerId
      if (paymentMethod === 'credit' && !selectedCustomerId) selectedCustomerId = await createCustomer()
      if (paymentMethod === 'credit' && !selectedCustomerId) return
      if (items.some((item) => item.prescriptionRequired) && !prescription.trim()) {
        setError('Prescription is required for one or more selected medicines.')
        setLoading(false)
        return
      }
      const { data } = await api.post('/sales', {
        paymentMethod,
        customerId: selectedCustomerId || undefined,
        discountPercent: Number(discountPercent || 0),
        discountAmount: Number(discountAmount || 0),
        prescription: prescription.trim(),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          batchId: item.batchId,
          discountAmount: Number(item.discount || 0),
        })),
      })
      onComplete(data.sale)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to complete sale.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submitSale}>
      <h2 className="h6 fw-semibold mb-3">Payment method</h2>
      <div className="pos-payment-methods" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 8, marginBottom: 12 }}>
        {[
          { value: 'cash', label: 'Cash' },
          { value: 'card', label: 'Card' },
          { value: 'transfer', label: 'Bank transfer' },
          { value: 'mobile', label: 'JazzCash / EasyPaisa' },
          { value: 'credit', label: 'Credit sale' },
        ].map((method) => (
          <label style={{ border: '1px solid #e1e7eb', borderRadius: 6, padding: '9px 10px', cursor: 'pointer', background: paymentMethod === method.value ? '#edf5ff' : '#fff' }} key={method.value}>
            <input
              className="form-check-input me-2"
              type="radio"
              name="paymentMethod"
              value={method.value}
              checked={paymentMethod === method.value}
              onChange={(event) => setPaymentMethod(event.target.value)}
            />
            {method.label}
          </label>
        ))}
      </div>
      <div className="pos-payment-discounts" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
        <label style={{ fontSize: 12, color: '#667788' }}>Discount %
          <input type="number" min="0" max="100" step="0.01" value={discountPercent} onChange={(event) => setDiscountPercent(event.target.value)} style={{ width: '100%', height: 36, marginTop: 5, border: '1px solid #dde4e9', borderRadius: 5, padding: '0 8px' }} />
        </label>
        <label style={{ fontSize: 12, color: '#667788' }}>Discount amount
          <input type="number" min="0" step="0.01" value={discountAmount} onChange={(event) => setDiscountAmount(event.target.value)} style={{ width: '100%', height: 36, marginTop: 5, border: '1px solid #dde4e9', borderRadius: 5, padding: '0 8px' }} />
        </label>
      </div>
      {paymentMethod === 'credit' && (
        <div style={{ border: '1px solid #edf0f2', borderRadius: 6, padding: 10, marginBottom: 12 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#667788', marginBottom: 8 }}>
            Existing customer
            <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} style={{ width: '100%', height: 36, marginTop: 5, border: '1px solid #dde4e9', borderRadius: 5 }}>
              <option value="">Select customer</option>
              {customers.map((customer) => <option value={customer._id} key={customer._id}>{customer.name} · {customer.phone || 'No phone'}</option>)}
            </select>
          </label>
          <div className="pos-customer-fields" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px', gap: 6 }}>
            <input aria-label="New customer name" value={newCustomerName} onChange={(event) => setNewCustomerName(event.target.value)} placeholder="New customer name" style={{ height: 36, border: '1px solid #dde4e9', borderRadius: 5, padding: '0 8px' }} />
            <input aria-label="New customer phone" value={newCustomerPhone} onChange={(event) => setNewCustomerPhone(event.target.value)} placeholder="Phone" style={{ height: 36, border: '1px solid #dde4e9', borderRadius: 5, padding: '0 8px' }} />
            <button type="button" onClick={createCustomer} style={{ height: 36, border: '1px solid #45a66c', borderRadius: 5, background: '#fff', color: '#45a66c', fontWeight: 700 }}>Create</button>
          </div>
        </div>
      )}
      {items.some((item) => item.prescriptionRequired) && (
        <label style={{ display: 'block', fontSize: 12, color: '#667788', marginBottom: 12 }}>
          Prescription / doctor reference (required)
          <input value={prescription} onChange={(event) => setPrescription(event.target.value)} placeholder="Prescription number or details" style={{ width: '100%', height: 36, marginTop: 5, border: '1px solid #dde4e9', borderRadius: 5, padding: '0 8px' }} />
        </label>
      )}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <button className="btn btn-primary w-100" type="submit" disabled={loading || items.length === 0}>
        {loading ? 'Processing…' : 'Complete sale'}
      </button>
    </form>
  )
}

export default Payment
