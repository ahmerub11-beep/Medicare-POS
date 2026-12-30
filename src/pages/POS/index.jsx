import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../../components/Layout/MainLayout'
import Checkout from './Checkout'
import Invoice from './Invoice'
import POSPage from './POS'
import ReturnSale from './ReturnSale'
import SalesHistory from './SalesHistory'

function Pos() {
  const [items, setItems] = useState([])

  const holdSale = () => {
    if (items.length === 0) return
    const holds = JSON.parse(localStorage.getItem('posHeldSales') || '[]')
    holds.unshift({
      id: `HOLD-${Date.now()}`,
      createdAt: new Date().toISOString(),
      items,
    })
    localStorage.setItem('posHeldSales', JSON.stringify(holds.slice(0, 20)))
    setItems([])
  }

  const addProduct = (product) => {
    setItems((currentItems) => {
      const lineId = `${product._id}:${product.batchId || 'no-batch'}`
      const existing = currentItems.find((item) => item.lineId === lineId)
      if (existing) {
        return currentItems.map((item) =>
          item.lineId === lineId
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        )
      }

      return [
        ...currentItems,
        {
          lineId,
          productId: product._id,
          name: product.name,
          price: Number(product.price),
          stock: Math.min(Number(product.stock), Number(product.batchStock || product.stock)),
          batchId: product.batchId || null,
          batchNumber: product.batchNumber || '',
          expiryDate: product.expiryDate || null,
          discount: 0,
          prescriptionRequired: product.prescriptionRequired,
          quantity: 1,
        },
      ]
    })
  }

  const changeQuantity = (lineId, quantity) => {
    setItems((currentItems) => currentItems
      .map((item) => item.lineId === lineId
        ? { ...item, quantity: Math.min(quantity, item.stock) }
        : item)
      .filter((item) => item.quantity > 0))
  }

  const changeDiscount = (lineId, discount) => {
    setItems((currentItems) => currentItems.map((item) => {
      if (item.lineId !== lineId) return item
      const lineTotal = item.price * item.quantity
      return { ...item, discount: Math.max(0, Math.min(Number(discount || 0), lineTotal)) }
    }))
  }

  const removeProduct = (lineId) => {
    setItems((currentItems) => currentItems.filter((item) => item.lineId !== lineId))
  }

  const clearCart = () => setItems([])
  const restoreHeldSale = (hold) => {
    setItems(hold.items)
    const remaining = JSON.parse(localStorage.getItem('posHeldSales') || '[]')
      .filter((entry) => entry.id !== hold.id)
    localStorage.setItem('posHeldSales', JSON.stringify(remaining))
  }

  return (
    <Routes>
      <Route
        index
        element={
          <MainLayout>
            <POSPage
              items={items}
              onAdd={addProduct}
              onQuantityChange={changeQuantity}
              onRemove={removeProduct}
              onDiscountChange={changeDiscount}
              onHoldSale={holdSale}
              onRestoreSale={restoreHeldSale}
            />
          </MainLayout>
        }
      />
      <Route path="checkout" element={<MainLayout><Checkout items={items} onSaleComplete={clearCart} /></MainLayout>} />
      <Route path="history" element={<MainLayout><SalesHistory /></MainLayout>} />
      <Route path="returns" element={<MainLayout><SalesHistory returnsOnly /></MainLayout>} />
      <Route path="invoice/:saleId" element={<MainLayout><Invoice /></MainLayout>} />
      <Route path="return/:saleId" element={<MainLayout><ReturnSale /></MainLayout>} />
      <Route path="*" element={<Navigate to="." replace />} />
    </Routes>
  )
}

export default Pos
