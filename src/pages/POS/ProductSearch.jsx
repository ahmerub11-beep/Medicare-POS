import { useEffect, useState } from 'react'
import { Barcode, Search } from 'lucide-react'
import api from '../../services/api'

function ProductSearch({ onAdd }) {
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState([])
  const [categoryId, setCategoryId] = useState('')
  const [batches, setBatches] = useState([])

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/batches', { params: { available: 'true' } })])
      .then(([categoryResponse, batchResponse]) => {
        setCategories(categoryResponse.data.categories || [])
        setBatches(batchResponse.data.batches || [])
      })
      .catch(() => setError('Unable to load categories or batches'))
  }, [])

  useEffect(() => {
    let active = true

    api.get('/products', { params: { search: query } })
      .then(({ data }) => {
        if (active) setProducts(data.products)
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || 'Unable to load products.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [query])

  const filteredProducts = products.filter((product) =>
    !categoryId || String(product.category?._id) === String(categoryId)
  )

  return (
    <section className="pos-product-search-panel" style={{ height: '100%', border: '1px solid #e5ecef', borderRadius: 12, background: '#fff', boxShadow: '0 8px 24px rgba(35,67,82,.06)' }}>
      <div style={{ padding: 14 }}>
        <div className="pos-product-heading" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <span style={{ display: 'block', color: '#718692', fontSize: 10, fontWeight: 800, letterSpacing: '.11em', textTransform: 'uppercase' }}>Inventory</span>
            <h2 style={{ margin: '2px 0 0', color: '#17364b', fontSize: 17, fontWeight: 800 }}>Find medicines</h2>
          </div>
          <span style={{ minHeight: 26, display: 'inline-flex', alignItems: 'center', borderRadius: 999, background: '#edf5f5', color: '#176b73', padding: '0 9px', fontSize: 10, fontWeight: 800 }}>{filteredProducts.length} items</span>
        </div>
        <div className="pos-product-filters" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 170px', gap: 8, marginBottom: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={17} aria-hidden="true" style={{ position: 'absolute', left: 12, top: 11, color: '#718692' }} />
          <input
            id="pos-product-search"
            style={{ width: '100%', height: 40, border: '1px solid #dfe7ea', borderRadius: 8, background: '#fbfdfe', color: '#26384a', fontSize: 12, padding: '8px 12px 8px 38px', outline: 'none' }}
            type="search"
            value={query}
            onChange={(event) => {
              setLoading(true)
              setError('')
              setQuery(event.target.value)
            }}
            placeholder="Name, generic, brand, SKU or barcode"
          />
          </div>
          <select
            style={{ width: '100%', height: 40, border: '1px solid #dfe7ea', borderRadius: 8, background: '#fff', color: '#26384a', fontSize: 12, padding: '0 9px' }}
            aria-label="Filter by category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((category) => <option value={category._id} key={category._id}>{category.name}</option>)}
          </select>
        </div>

        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {loading ? (
          <p className="text-muted mb-0" role="status">Loading products…</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-muted mb-0">No matching products found.</p>
        ) : (
          <div className="pos-product-list" style={{ maxHeight: 'calc(100vh - 240px)', display: 'grid', gap: 7, overflow: 'auto', paddingRight: 2 }}>
            {filteredProducts.map((product) => {
              const productBatches = batches.filter((batch) => String(batch.product?._id || batch.product) === String(product._id))
              return (
              <div className="pos-product-row" style={{ display: 'grid', gridTemplateColumns: 'minmax(150px,1fr) 180px 70px', alignItems: 'center', gap: 9, minHeight: 62, padding: '8px 9px', border: '1px solid #edf1f2', borderRadius: 9, background: '#fff' }} key={product._id}>
                <div className="pos-product-info" style={{ minWidth: 0 }}>
                  <div style={{ overflow: 'hidden', color: '#26384a', fontSize: 12, fontWeight: 800, textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</div>
                  <div className="pos-product-meta" style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 5, color: '#718692', fontSize: 10 }}>
                    <Barcode size={12} />
                    <span>{product.genericName || product.brand || product.sku || product.barcode || 'No identifier'}</span>
                    <strong style={{ color: '#35826a' }}>{product.stock} in stock</strong>
                    <span style={{ marginLeft: 'auto', color: '#26384a', fontWeight: 800 }}>Rs. {Number(product.price).toFixed(2)}</span>
                  </div>
                </div>
                {productBatches.length > 0 ? (
                  <select
                    className="pos-batch-select"
                    style={{ width: '100%', height: 36, border: '1px solid #dfe7ea', borderRadius: 7, background: '#fff', color: '#536270', fontSize: 10 }}
                    aria-label={`Select batch for ${product.name}`}
                    id={`batch-${product._id}`}
                    defaultValue={productBatches[0]?._id || ''}
                  >
                    {productBatches.map((batch) => (
                      <option value={batch._id} key={batch._id}>
                        {batch.batchNumber} · {batch.quantity} left · {new Date(batch.expiryDate).toLocaleDateString()}
                      </option>
                    ))}
                  </select>
                ) : <span style={{ color: '#9a6a28', fontSize: 10 }}>No available batch</span>}
                <button
                  type="button"
                  className="pos-add-button"
                  style={{ height: 36, border: '1px solid #268f94', borderRadius: 7, background: product.stock > 0 ? '#fff' : '#f5f7f8', color: product.stock > 0 ? '#176b73' : '#9aa7af', fontSize: 11, fontWeight: 800 }}
                  onClick={() => {
                    const batchId = document.getElementById(`batch-${product._id}`)?.value
                    if (productBatches.length > 0 && !batchId) return
                    const selectedBatch = productBatches.find((batch) => batch._id === batchId)
                    onAdd({
                      ...product,
                      batchId: batchId || null,
                      batchNumber: selectedBatch?.batchNumber || '',
                      expiryDate: selectedBatch?.expiryDate || null,
                      batchStock: Number(selectedBatch?.quantity || product.stock),
                    })
                  }}
                  disabled={product.stock < 1}
                  aria-label={`Add ${product.name} to cart`}
                >
                  {product.stock > 0 ? 'Add' : 'Out of stock'}
                </button>
              </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default ProductSearch
