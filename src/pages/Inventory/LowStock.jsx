import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";

const LOW_STOCK_THRESHOLD = 10;

function LowStock() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/products")
      .then(({ data }) => active && setProducts((data.products || []).filter((product) => Number(product.stock || 0) <= LOW_STOCK_THRESHOLD)))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load low-stock products."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const columns = [
    { key: "name", title: "Product", render: (value) => <strong style={{ color: "#17364b" }}>{value}</strong> },
    { key: "sku", title: "SKU", render: (value) => value || "—" },
    { key: "category", title: "Category", render: (value) => value?.name || "Uncategorized" },
    {
      key: "stock",
      title: "Stock",
      align: "right",
      render: (value) => {
        const qty = Number(value || 0);
        return (
          <span className={`purchase-pill ${qty <= 0 ? "purchase-pill--danger" : "purchase-pill--warning"}`}>
            {qty <= 0 ? "0 · Out of stock" : `${qty} left`}
          </span>
        );
      },
    },
  ];

  return (
    <section className="purchase-page">
      <Link to="/inventory" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to inventory
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon purchase-title-icon--warning" aria-hidden="true">
            <AlertTriangle size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Replenishment</span>
            <h1>Low stock</h1>
            <p className="purchase-subtitle">Products at or below {LOW_STOCK_THRESHOLD} units.</p>
          </div>
        </div>
        <Link to="/inventory/adjust" className="purchase-btn-primary">
          <SlidersHorizontal size={17} aria-hidden="true" /> Adjust stock
        </Link>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} data={products} rowKey="_id" loading={loading} emptyText="No low-stock products." />
    </section>
  );
}

export default LowStock;

