function CartItem({ item, onQuantityChange, onRemove, onDiscountChange }) {
  const lineTotal = item.price * item.quantity - Number(item.discount || 0)
  return (
    <div className="pos-cart-row" style={{ minWidth: 650, display: 'grid', gridTemplateColumns: 'minmax(120px,1.4fr) 90px 80px 78px 70px 70px 75px 28px', alignItems: 'center', gap: 6, minHeight: 50, borderBottom: '1px solid #f0f3f4', color: '#536270', fontSize: 10 }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ overflow: 'hidden', color: '#26384a', fontWeight: 800, textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
      </div>
      <span>{item.batchNumber || '—'}</span>
      <span>{item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('en-PK', { month: '2-digit', year: 'numeric' }) : '—'}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <button type="button" style={{ width: 24, height: 24, border: '1px solid #dde6e9', borderRadius: 5, background: '#fff', color: '#536270' }} onClick={() => onQuantityChange(item.lineId, item.quantity - 1)} aria-label={`Decrease ${item.name} quantity`}>−</button>
        <span style={{ minWidth: 20, textAlign: 'center', color: '#26384a', fontWeight: 800 }}>{item.quantity}</span>
        <button type="button" style={{ width: 24, height: 24, border: '1px solid #dde6e9', borderRadius: 5, background: '#fff', color: '#536270' }} onClick={() => onQuantityChange(item.lineId, item.quantity + 1)} disabled={item.quantity >= item.stock} aria-label={`Increase ${item.name} quantity`}>+</button>
      </div>
      <span>Rs. {Number(item.price).toFixed(2)}</span>
      <input
        type="number"
        min="0"
        step="0.01"
        aria-label={`Discount for ${item.name}`}
        value={item.discount || 0}
        onChange={(event) => onDiscountChange(item.lineId, event.target.value)}
        style={{ width: 62, height: 28, border: '1px solid #dde6e9', borderRadius: 5, padding: '0 5px' }}
      />
      <strong>Rs. {lineTotal.toFixed(2)}</strong>
      <button type="button" style={{ border: 0, background: 'transparent', color: '#d94a4a', fontSize: 16, lineHeight: 1 }} onClick={() => onRemove(item.lineId)} aria-label={`Remove ${item.name}`}>×</button>
    </div>
  )
}

export default CartItem
