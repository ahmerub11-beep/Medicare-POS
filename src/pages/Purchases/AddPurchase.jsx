import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PackagePlus, Plus, Trash2 } from "lucide-react";
import api from "../../services/api";
import { openDatePicker } from "../../utils/datePicker";
import { formatCurrency } from "../../utils/formatCurrency";
import { getPurchases, savePurchases } from "./purchaseStorage";

const blankLine = () => ({ productId: "", quantity: "1", cost: "0" });

function AddPurchase() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [supplier, setSupplier] = useState("");
  const [reference, setReference] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentStatus, setPaymentStatus] = useState("Paid");
  const [lines, setLines] = useState([blankLine()]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/products"), api.get("/suppliers")])
      .then(([productsResponse, suppliersResponse]) => {
        if (!active) return;
        setProducts(productsResponse.data.products || []);
        setSuppliers(suppliersResponse.data.suppliers || []);
      })
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load products."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const updateLine = (index, field, value) => {
    setLines((current) => current.map((line, lineIndex) => lineIndex === index ? { ...line, [field]: value } : line));
  };

  const total = lines.reduce((sum, line) => {
    return sum + (Number(line.quantity) || 0) * (Number(line.cost) || 0);
  }, 0);
  const totalQuantity = lines.reduce((sum, line) => sum + (Number(line.quantity) || 0), 0);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!supplier.trim()) return setError("Supplier is required.");
    if (lines.some((line) => !line.productId || !Number.isInteger(Number(line.quantity)) || Number(line.quantity) <= 0 || Number(line.cost) < 0)) {
      return setError("Each item requires a product, positive whole quantity, and non-negative cost.");
    }

    setSaving(true);
    try {
      const itemLines = lines.map((line) => {
        const product = products.find((item) => item._id === line.productId);
        return {
          productId: line.productId,
          productName: product?.name || "Unknown product",
          sku: product?.sku || "",
          quantity: Number(line.quantity),
          cost: Number(line.cost),
          lineTotal: Number(line.quantity) * Number(line.cost),
        };
      });

      for (const line of itemLines) {
        const product = products.find((item) => item._id === line.productId);
        if (!product) throw new Error("A selected product is no longer available.");
        await api.put(`/products/${line.productId}`, {
          name: product.name,
          sku: product.sku || "",
          barcode: product.barcode || "",
          categoryId: product.category?._id || "",
          price: product.price,
          stock: Number(product.stock || 0) + line.quantity,
        });
      }

      const purchase = {
        id: `${Date.now()}`,
        reference: reference.trim() || `PO-${Date.now().toString().slice(-8)}`,
        supplier: supplier.trim(),
        purchaseDate,
        paymentStatus,
        status: "Received",
        items: itemLines,
        total,
        createdAt: new Date().toISOString(),
      };
      savePurchases([purchase, ...getPurchases()]);
      navigate(`/purchases/${purchase.id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || "Unable to create purchase.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="purchase-page">
      <Link to="/purchases" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to purchases
      </Link>
      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <PackagePlus size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">New Order</span>
            <h1>Add purchase</h1>
            <p className="purchase-subtitle">Record incoming stock from a supplier.</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <form className="purchase-panel" onSubmit={handleSubmit}>
        <div className="purchase-panel-body">
          <div className="purchase-section-heading">
            <h2>Order information</h2>
          </div>
          <div className="row g-3 mb-4">
            <div className="col-md-6 col-xl-4">
              <label className="form-label" htmlFor="supplier">Supplier</label>
              <select
                id="supplier"
                className="form-select"
                value={supplier}
                onChange={(event) => setSupplier(event.target.value)}
                required
                disabled={loading}
              >
                <option value="">Select supplier</option>
                {suppliers.map((item) => (
                  <option key={item._id} value={item.name}>{item.name}</option>
                ))}
              </select>
              {suppliers.length === 0 && !loading && (
                <div className="form-text">
                  No suppliers yet. <Link to="/suppliers/new" className="purchase-ref-link">Add a supplier</Link>.
                </div>
              )}
            </div>
            <div className="col-sm-6 col-md-3 col-xl-3">
              <label className="form-label" htmlFor="reference">Reference</label>
              <input
                id="reference"
                className="form-control"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                placeholder="Auto-generated"
              />
            </div>
            <div className="col-sm-6 col-md-3 col-xl-3">
              <label className="form-label" htmlFor="purchaseDate">Purchase date</label>
              <input
                id="purchaseDate"
                type="date"
                className="form-control"
                value={purchaseDate}
                onClick={(event) => openDatePicker(event.currentTarget)}
                onChange={(event) => setPurchaseDate(event.target.value)}
                required
              />
            </div>
            <div className="col-md-4 col-xl-2">
              <label className="form-label" htmlFor="paymentStatus">Payment status</label>
              <select
                id="paymentStatus"
                className="form-select"
                value={paymentStatus}
                onChange={(event) => setPaymentStatus(event.target.value)}
              >
                <option>Paid</option>
                <option>Partially paid</option>
                <option>Unpaid</option>
              </select>
            </div>
          </div>

          <div className="purchase-section-heading">
            <h2>Purchase items</h2>
            <button
              type="button"
              className="purchase-btn-outline"
              onClick={() => setLines((current) => [...current, blankLine()])}
            >
              <Plus size={15} aria-hidden="true" /> Add item
            </button>
          </div>

          {lines.map((line, index) => {
            const lineTotal = (Number(line.quantity) || 0) * (Number(line.cost) || 0);
            return (
              <div className="purchase-item-row" key={index}>
                <div className="row g-2 align-items-end">
                  <div className="col-12 col-lg-5">
                    <label className="form-label" htmlFor={`product-${index}`}>Product</label>
                    <select
                      id={`product-${index}`}
                      className="form-select"
                      value={line.productId}
                      onChange={(event) => updateLine(index, "productId", event.target.value)}
                      disabled={loading}
                    >
                      <option value="">Select product</option>
                      {products.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.name} ({product.sku || "No SKU"})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-6 col-sm-4 col-lg-2">
                    <label className="form-label" htmlFor={`quantity-${index}`}>Quantity</label>
                    <input
                      id={`quantity-${index}`}
                      type="number"
                      min="1"
                      step="1"
                      className="form-control"
                      value={line.quantity}
                      onChange={(event) => updateLine(index, "quantity", event.target.value)}
                    />
                  </div>
                  <div className="col-6 col-sm-4 col-lg-2">
                    <label className="form-label" htmlFor={`cost-${index}`}>Unit cost</label>
                    <input
                      id={`cost-${index}`}
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control"
                      value={line.cost}
                      onChange={(event) => updateLine(index, "cost", event.target.value)}
                    />
                  </div>
                  <div className="col-9 col-sm-3 col-lg-2">
                    <label className="form-label">Subtotal</label>
                    <div className="purchase-line-total">{formatCurrency(lineTotal)}</div>
                  </div>
                  <div className="col-3 col-sm-1 col-lg-1">
                    <button
                      type="button"
                      className="btn btn-outline-danger w-100"
                      style={{ minHeight: 38 }}
                      disabled={lines.length === 1}
                      onClick={() => setLines((current) => current.filter((_, lineIndex) => lineIndex !== index))}
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="purchase-summary-footer">
          <div className="purchase-total-meta">
            <div>
              <span>Items</span>
              <strong>{lines.length}</strong>
            </div>
            <div>
              <span>Total Qty</span>
              <strong>{totalQuantity}</strong>
            </div>
            <div>
              <span>Order Total</span>
              <strong style={{ color: "#176b73" }}>{formatCurrency(total)}</strong>
            </div>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/purchases" className="btn btn-outline-secondary d-inline-flex align-items-center">
              Cancel
            </Link>
            <button type="submit" className="purchase-btn-primary" disabled={saving || loading}>
              {saving ? "Saving..." : "Create purchase"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

export default AddPurchase;


