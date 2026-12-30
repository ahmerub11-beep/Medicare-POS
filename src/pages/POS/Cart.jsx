import { Pause, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import CartItem from './CartItem'

function Cart({ items, onQuantityChange, onRemove, onDiscountChange, onHoldSale }) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity - Number(item.discount || 0), 0)

  return (
    <section className="pos-cart-panel" style={{ height: '100%', border: '1px solid #e5ecef', borderRadius: 12, background: '#fff', boxShadow: '0 8px 24px rgba(35,67,82,.06)' }}>
      <div style={{ padding: 14 }}>
        <div className="pos-cart-heading" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <span style={{ display: 'block', color: '#718692', fontSize: 10, fontWeight: 800, letterSpacing: '.11em', textTransform: 'uppercase' }}>Checkout</span>
            <h2 style={{ margin: '2px 0 0', color: '#17364b', fontSize: 17, fontWeight: 800 }}>Current sale</h2>
          </div>
          {items.length > 0 && <span style={{ minHeight: 26, display: 'inline-flex', alignItems: 'center', borderRadius: 999, background: '#edf5f5', color: '#176b73', padding: '0 9px', fontSize: 10, fontWeight: 800 }}>{items.length} lines</span>}
        </div>
        {items.length === 0 ? (
          <div style={{ minHeight: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px dashed #dbe5e8', borderRadius: 10, background: '#fbfdfe', textAlign: 'center' }}>
            <span style={{ width: 48, height: 48, display: 'grid', placeItems: 'center', marginBottom: 10, borderRadius: '50%', background: '#edf5f5', color: '#268d92' }}><ShoppingCart size={24} /></span>
            <strong style={{ color: '#26384a' }}>Your cart is empty</strong>
            <p style={{ margin: '4px 0 0', color: '#718692', fontSize: 11 }}>Search and add medicines to start a sale.</p>
          </div>
        ) : (
          <>
            <div className="pos-cart-scroll" style={{ overflowX: 'auto' }}>
              <div className="pos-cart-table-header" style={{ minWidth: 650, display: 'grid', gridTemplateColumns: 'minmax(120px,1.4fr) 90px 80px 78px 70px 70px 75px 28px', alignItems: 'center', gap: 6, padding: '7px 0', borderBottom: '1px solid #e8edef', color: '#718692', fontSize: 9, fontWeight: 800, textTransform: 'uppercase' }}>
                <span>Medicine</span>
                <span>Batch No</span>
                <span>Expiry</span>
                <span>Quantity</span>
                <span>Price</span>
                <span>Discount</span>
                <span>Total</span>
                <span />
              </div>
              <div>
              {items.map((item) => (
                <CartItem
                  key={item.lineId}
                  item={item}
                  onQuantityChange={onQuantityChange}
                  onRemove={onRemove}
                  onDiscountChange={onDiscountChange}
                />
              ))}
              </div>
            </div>
            <div className="pos-cart-footer" style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', margin: '12px 0', padding: '12px 14px', borderRadius: 9, background: '#f2f7f7' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ color: '#718692', fontSize: 10 }}>Sale total</span>
                <strong style={{ color: '#17364b', fontSize: 20 }}>Rs. {total.toFixed(2)}</strong>
              </div>
              <small style={{ color: '#718692' }}>All discounts included</small>
            </div>
            <div className="pos-cart-actions" style={{ display: 'grid', gridTemplateColumns: '.8fr 1.2fr', gap: 8 }}>
              <button type="button" onClick={onHoldSale} style={{ height: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, border: '1px solid #d7e2e5', borderRadius: 8, background: '#fff', color: '#536270', fontSize: 12, fontWeight: 800 }}><Pause size={15} /> Hold sale</button>
              <Link to="/pos/checkout" style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 8, background: '#176b73', color: '#fff', padding: '0 14px', textDecoration: 'none', fontSize: 12, fontWeight: 800 }}>Checkout <span style={{ color: '#bfe1df' }}>Rs. {total.toFixed(2)}</span></Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default Cart
