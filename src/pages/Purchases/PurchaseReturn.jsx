import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, RotateCcw } from "lucide-react";
import api from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";
import { getPurchases, savePurchases } from "./purchaseStorage";

function PurchaseReturn() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [purchase, setPurchase] = useState(() => getPurchases().find((item) => item.id === id));
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!purchase) {
    return (
      <section className="purchase-page">
        <div className="purchase-panel">
          <div className="purchase-panel-body text-center py-5">
            <div className="alert alert-danger d-inline-block mb-3">Purchase not found.</div>
            <div>
              <Link to="/purchases" className="purchase-btn-outline">
                <ArrowLeft size={15} aria-hidden="true" /> Back to purchases
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (purchase.status === "Returned") {
    return (
      <section className="purchase-page">
        <div className="purchase-panel">
          <div className="purchase-panel-body text-center py-5">
            <div className="alert alert-warning d-inline-block mb-3">This purchase has already been returned.</div>
            <div>
              <Link to="/purchases" className="purchase-btn-outline">
                <ArrowLeft size={15} aria-hidden="true" /> Back to purchases
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      for (const item of purchase.items || []) {
        const { data } = await api.get(`/products/${item.productId}`);
        const product = data.product;
        await api.put(`/products/${item.productId}`, {
          name: product.name,
          sku: product.sku || "",
          barcode: product.barcode || "",
          categoryId: product.category?._id || "",
          price: product.price,
          stock: Math.max(0, Number(product.stock || 0) - item.quantity),
        });
      }
      const updated = { ...purchase, status: "Returned", returnReason: reason.trim(), returnedAt: new Date().toISOString() };
      savePurchases(getPurchases().map((item) => item.id === id ? updated : item));
      setPurchase(updated);
      navigate(`/purchases/${id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to process purchase return.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="purchase-page">
      <Link to={`/purchases/${id}`} className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to purchase
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon purchase-title-icon--warning" aria-hidden="true">
            <RotateCcw size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Stock Reversal</span>
            <h1>Return purchase</h1>
            <p className="purchase-subtitle">{purchase.reference} — stock quantities will be reversed.</p>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <form className="purchase-panel" onSubmit={handleSubmit}>
        <div className="purchase-panel-body">
          <div className="purchase-return-banner">
            <div>
              <span>Supplier</span>
              <strong>{purchase.supplier || "—"}</strong>
            </div>
            <div>
              <span>Items to Reverse</span>
              <strong>{(purchase.items || []).length} lines</strong>
            </div>
            <div>
              <span>Order Total</span>
              <strong>{formatCurrency(purchase.total)}</strong>
            </div>
          </div>

          <label className="form-label" htmlFor="reason">Return reason</label>
          <textarea
            id="reason"
            className="form-control"
            rows="4"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Damaged goods, wrong item, supplier recall..."
          />
        </div>
        <div className="purchase-summary-footer justify-content-end">
          <Link to={`/purchases/${id}`} className="btn btn-outline-secondary d-inline-flex align-items-center">
            Cancel
          </Link>
          <button type="submit" className="btn btn-warning fw-bold d-inline-flex align-items-center gap-2" disabled={saving}>
            <RotateCcw size={16} aria-hidden="true" /> {saving ? "Processing..." : "Confirm return"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default PurchaseReturn;

