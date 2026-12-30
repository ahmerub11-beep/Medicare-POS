import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRightLeft, Search } from "lucide-react";
import { Link } from "react-router-dom";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";

function StockMovement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/products")
      .then(({ data }) => active && setProducts(data.products || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load stock movements."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      String(product.name || "").toLowerCase().includes(query)
      || String(product.sku || "").toLowerCase().includes(query)
    );
  }, [products, search]);

  const columns = [
    { key: "name", title: "Product", render: (value) => <strong style={{ color: "#17364b" }}>{value}</strong> },
    { key: "sku", title: "SKU", render: (value) => value || "—" },
    {
      key: "stock",
      title: "Current stock",
      align: "right",
      render: (value) => <span className="purchase-pill purchase-pill--info">{Number(value || 0).toLocaleString()}</span>,
    },
    {
      key: "updatedAt",
      title: "Last updated",
      render: (value) => (value ? new Date(value).toLocaleString() : "—"),
    },
  ];

  return (
    <section className="purchase-page">
      <Link to="/inventory" className="purchase-back-link">
        <ArrowLeft size={15} aria-hidden="true" /> Back to inventory
      </Link>

      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <ArrowRightLeft size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Audit Trail</span>
            <h1>Stock movements</h1>
            <p className="purchase-subtitle">Current product stock positions and recent update times.</p>
          </div>
        </div>
      </div>

      <div className="purchase-toolbar">
        <div className="purchase-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product or SKU..."
            aria-label="Search stock movements"
          />
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable
        columns={columns}
        data={filteredProducts}
        rowKey="_id"
        loading={loading}
        emptyText={search ? "No matching stock movements found." : "No stock movements found."}
      />
    </section>
  );
}

export default StockMovement;

