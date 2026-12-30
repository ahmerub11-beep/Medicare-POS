import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Save, SlidersHorizontal } from "lucide-react";
import api from "../../services/api";

function StockAdjustment() {
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/products")
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products || []);
        if (data.products?.length) setProductId(data.products[0]._id);
      })
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load products."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    const product = products.find((item) => item._id === productId);
    const quantity = Number(adjustment);
    if (!product) return setError("Select a product.");
    if (!Number.isInteger(quantity) || quantity === 0) return setError("Enter a non-zero whole-number adjustment.");

    const nextStock = Number(product.stock || 0) + quantity;
    if (nextStock < 0) return setError("Adjustment cannot reduce stock below zero.");

    setSaving(true);
    try {
      await api.patch(`/inventory/${product._id}/stock`, {
        adjustment: quantity,
        reason: reason.trim(),
      });
      setProducts((items) => items.map((item) => item._id === product._id ? { ...item, stock: nextStock } : item));
      setMessage(`Stock adjusted to ${nextStock}${reason.trim() ? ` (${reason.trim()})` : ""}.`);
      setAdjustment("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to adjust stock.");
    } finally {
      setSaving(false);
    }
  };

  const selected = products.find((item) => item._id === productId);
  const currentStock = selected ? Number(selected.stock || 0) : 0;
  const delta = adjustment === "" ? 0 : Number(adjustment);
  const hasValidDelta = adjustment !== "" && Number.isFinite(delta);
  const previewStock = hasValidDelta ? currentStock + delta : currentStock;

  return (
    <section className="purchase-page">
      <Link to="/inventory" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to inventory
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <SlidersHorizontal size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Manual Update</span>
            <h1>Stock adjustment</h1>
            <p className="purchase-subtitle">Correct stock quantities with a reason note.</p>
          </div>
        </div>
      </div>

      {message && <div className="alert alert-success" role="status">{message}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <form className="purchase-panel" onSubmit={handleSubmit}>
        <div className="purchase-panel-body">
          <div className="purchase-section-heading">
            <h2>Adjustment details</h2>
          </div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="product">Product</label>
              <select id="product" className="form-select" value={productId} onChange={(event) => setProductId(event.target.value)} disabled={loading}>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name} ({product.stock} in stock)
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label" htmlFor="adjustment">Quantity adjustment</label>
              <input
                id="adjustment"
                type="number"
                step="1"
                className="form-control"
                value={adjustment}
                onChange={(event) => setAdjustment(event.target.value)}
                placeholder="Use negative values to reduce stock"
              />
            </div>
            <div className="col-12">
              <label className="form-label" htmlFor="reason">Reason</label>
              <input
                id="reason"
                className="form-control"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Damage, count correction, opening stock..."
              />
            </div>
          </div>

          <div className="inventory-stock-preview">
            <div>
              <span>Current Stock</span>
              <strong>{selected ? currentStock.toLocaleString() : "—"}</strong>
            </div>
            <div>
              <span>Adjustment</span>
              <strong style={{ color: !hasValidDelta || delta === 0 ? "#718692" : delta > 0 ? "#1f6e43" : "#b42318" }}>
                {hasValidDelta ? `${delta > 0 ? "+" : ""}${delta}` : "0"}
              </strong>
            </div>
            <div>
              <span>Projected Stock</span>
              <strong style={{ color: previewStock < 0 ? "#b42318" : "#176b73" }}>
                {selected ? previewStock.toLocaleString() : "—"}
              </strong>
            </div>
          </div>
        </div>

        <div className="purchase-summary-footer justify-content-end">
          <Link to="/inventory" className="btn btn-outline-secondary d-inline-flex align-items-center">
            Cancel
          </Link>
          <button className="purchase-btn-primary" type="submit" disabled={loading || saving || !products.length}>
            <Save size={16} aria-hidden="true" /> {saving ? "Saving..." : "Save adjustment"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default StockAdjustment;

