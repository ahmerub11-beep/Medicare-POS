import { Link } from 'react-router-dom'
import { History, ShoppingBag } from 'lucide-react'
import ProductSearch from './ProductSearch'
import Cart from './Cart'

function POS({ items, onAdd, onQuantityChange, onRemove, onDiscountChange, onHoldSale, onRestoreSale }) {
  const heldSales = JSON.parse(localStorage.getItem('posHeldSales') || '[]')
  return (
    <section className="pos-page" style={{ minHeight: 'calc(100vh - 56px)', padding: '18px 20px 24px', background: '#f4f7f9' }}>
      <div className="pos-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 14 }}>
        <div className="pos-title" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 12, color: '#fff', background: 'linear-gradient(135deg, #176b73, #268d92)', boxShadow: '0 8px 18px rgba(23,107,115,.18)' }}><ShoppingBag size={20} /></span>
          <div>
            <div style={{ color: '#718692', fontSize: 10, fontWeight: 800, letterSpacing: '.11em', textTransform: 'uppercase' }}>Sales terminal</div>
            <h1 style={{ margin: '2px 0 0', color: '#17364b', fontSize: 24, fontWeight: 800, letterSpacing: '-.02em' }}>Point of sale</h1>
          </div>
        </div>
        <Link className="pos-history-link" to="/pos/history" style={{ height: 40, display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0 13px', border: '1px solid #dce6eb', borderRadius: 8, color: '#176b73', background: '#fff', fontWeight: 700, textDecoration: 'none' }}>
          <History size={16} /> Sales history
        </Link>
      </div>
      {heldSales.length > 0 && (
        <div className="pos-held-sales" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, overflowX: 'auto', color: '#718692', fontSize: 11 }}>
          <strong>Held sales</strong>
          {heldSales.map((hold) => (
            <button
              type="button"
              key={hold.id}
              onClick={() => onRestoreSale(hold)}
              style={{ height: 30, flex: '0 0 auto', border: '1px solid #dce6eb', borderRadius: 999, background: '#fff', color: '#536270', padding: '0 11px', fontSize: 11 }}
            >
              #{hold.id.replace('HOLD-', '').slice(-6)} · {hold.items.length} items
            </button>
          ))}
        </div>
      )}
      <div className="pos-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 430px), 1fr))', gap: 14, alignItems: 'start' }}>
        <div className="pos-product-column" style={{ minWidth: 0 }}>
          <ProductSearch onAdd={onAdd} />
        </div>
        <div className="pos-cart-column" style={{ minWidth: 0 }}>
          <Cart
            items={items}
            onQuantityChange={onQuantityChange}
            onRemove={onRemove}
            onDiscountChange={onDiscountChange}
            onHoldSale={onHoldSale}
          />
        </div>
      </div>
    </section>
  )
}

export default POS
