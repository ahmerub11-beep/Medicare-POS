import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText, RotateCcw } from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import { formatCurrency } from "../../utils/formatCurrency";
import { getPurchases } from "./purchaseStorage";

const PAYMENT_PILL = {
  Paid: "purchase-pill--success",
  "Partially paid": "purchase-pill--warning",
  Unpaid: "purchase-pill--danger",
};

function PurchaseDetails() {
  const { id } = useParams();
  const [purchase] = useState(() => getPurchases().find((item) => item.id === id));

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

  const isReturned = purchase.status === "Returned";
  const paymentLabel = purchase.paymentStatus || "Paid";

  const columns = [
    { key: "productName", title: "Product" },
    { key: "sku", title: "SKU", render: (value) => value || "—" },
    { key: "quantity", title: "Quantity", align: "right" },
    { key: "cost", title: "Unit cost", align: "right", render: (value) => formatCurrency(value) },
    { key: "lineTotal", title: "Line total", align: "right", render: (value) => <strong>{formatCurrency(value)}</strong> },
  ];

  return (
    <section className="purchase-page">
      <Link to="/purchases" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to purchases
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <FileText size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Purchase Order</span>
            <h1>{purchase.reference}</h1>
            <p className="purchase-subtitle">Order details and received line items.</p>
          </div>
        </div>
        {!isReturned && (
          <Link to={`/purchases/${purchase.id}/return`} className="purchase-btn-return">
            <RotateCcw size={16} aria-hidden="true" /> Return purchase
          </Link>
        )}
      </div>

      <div className="purchase-meta-grid">
        <article className="purchase-meta-card">
          <span>Supplier</span>
          <strong>{purchase.supplier || "—"}</strong>
        </article>
        <article className="purchase-meta-card">
          <span>Purchase Date</span>
          <strong>{purchase.purchaseDate ? new Date(`${purchase.purchaseDate}T00:00:00`).toLocaleDateString() : "—"}</strong>
        </article>
        <article className="purchase-meta-card">
          <span>Payment Status</span>
          <div>
            <span className={`purchase-pill ${PAYMENT_PILL[paymentLabel] || "purchase-pill--info"}`}>
              {paymentLabel}
            </span>
          </div>
        </article>
        <article className="purchase-meta-card">
          <span>Order Status</span>
          <div>
            <span className={`purchase-pill ${isReturned ? "purchase-pill--warning" : "purchase-pill--success"}`}>
              {purchase.status || "Received"}
            </span>
          </div>
        </article>
      </div>

      {isReturned && purchase.returnReason && (
        <div className="alert alert-warning mb-3" role="status">
          <strong>Return reason:</strong> {purchase.returnReason}
        </div>
      )}

      <DataTable columns={columns} data={purchase.items || []} rowKey="productId" emptyText="No items in this purchase." />

      <div className="purchase-total-bar">
        <span>Total Purchase Amount</span>
        <strong>{formatCurrency(purchase.total)}</strong>
      </div>
    </section>
  );
}

export default PurchaseDetails;

