import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRightLeft,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Package,
  PackageMinus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";

const LOW_STOCK_THRESHOLD = 10;

function StockList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;
    api.get("/products")
      .then(({ data }) => active && setProducts(data.products || []))
      .catch((requestError) => active && setError(requestError.response?.data?.message || "Unable to load inventory."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalUnits = products.reduce((sum, item) => sum + Number(item.stock || 0), 0);
    const inStock = products.filter((item) => Number(item.stock || 0) > LOW_STOCK_THRESHOLD).length;
    const lowStock = products.filter((item) => Number(item.stock || 0) > 0 && Number(item.stock || 0) <= LOW_STOCK_THRESHOLD).length;
    const outOfStock = products.filter((item) => Number(item.stock || 0) <= 0).length;
    return { totalProducts, totalUnits, inStock, lowStock, outOfStock };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const stock = Number(product.stock || 0);
      const matchesStatus = statusFilter === "all"
        || (statusFilter === "available" && stock > LOW_STOCK_THRESHOLD)
        || (statusFilter === "low" && stock > 0 && stock <= LOW_STOCK_THRESHOLD)
        || (statusFilter === "out" && stock <= 0);
      const matchesQuery = !query
        || String(product.name || "").toLowerCase().includes(query)
        || String(product.sku || "").toLowerCase().includes(query)
        || String(product.category?.name || "").toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [products, search, statusFilter]);

  const columns = [
    { key: "name", title: "Product", render: (value) => <strong style={{ color: "#17364b" }}>{value}</strong> },
    { key: "sku", title: "SKU", render: (value) => value || "—" },
    { key: "category", title: "Category", render: (value) => value?.name || "Uncategorized" },
    { key: "stock", title: "Stock", align: "right", render: (value) => <strong>{Number(value || 0).toLocaleString()}</strong> },
    {
      key: "status",
      title: "Status",
      render: (_, product) => {
        const stock = Number(product.stock || 0);
        if (stock <= 0) {
          return <span className="purchase-pill purchase-pill--danger">Out of stock</span>;
        }
        if (stock <= LOW_STOCK_THRESHOLD) {
          return <span className="purchase-pill purchase-pill--warning">Low stock</span>;
        }
        return <span className="purchase-pill purchase-pill--success">Available</span>;
      },
    },
  ];

  return (
    <section className="purchase-page">
      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <ClipboardList size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Stock Control</span>
            <h1>Inventory</h1>
            <p className="purchase-subtitle">Monitor stock levels across the pharmacy.</p>
          </div>
        </div>
        <Link to="/inventory/adjust" className="purchase-btn-primary">
          <SlidersHorizontal size={17} aria-hidden="true" /> Adjust stock
        </Link>
      </div>

      <div className="purchase-stats-grid">
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--teal" aria-hidden="true">
            <Package size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Total Products</span>
            <strong className="purchase-stat-value">{stats.totalProducts.toLocaleString()}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--blue" aria-hidden="true">
            <Boxes size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Total Units</span>
            <strong className="purchase-stat-value">{stats.totalUnits.toLocaleString()}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--green" aria-hidden="true">
            <CheckCircle2 size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">In Stock</span>
            <strong className="purchase-stat-value">{stats.inStock.toLocaleString()}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--amber" aria-hidden="true">
            <AlertTriangle size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Low / Out of Stock</span>
            <strong className="purchase-stat-value">{(stats.lowStock + stats.outOfStock).toLocaleString()}</strong>
          </div>
        </article>
      </div>

      <div className="inventory-quick-links">
        <Link to="/inventory/movements" className="inventory-quick-link">
          <ArrowRightLeft size={15} aria-hidden="true" /> Movements
        </Link>
        <Link to="/inventory/low-stock" className="inventory-quick-link inventory-quick-link--warning">
          <AlertTriangle size={15} aria-hidden="true" /> Low stock ({stats.lowStock + stats.outOfStock})
        </Link>
        <Link to="/inventory/expired" className="inventory-quick-link inventory-quick-link--danger">
          <PackageMinus size={15} aria-hidden="true" /> Expired
        </Link>
        <Link to="/inventory/expiry-alerts" className="inventory-quick-link inventory-quick-link--warning">
          <CalendarClock size={15} aria-hidden="true" /> Expiry alerts
        </Link>
      </div>

      <div className="purchase-toolbar">
        <div className="purchase-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product, SKU, or category..."
            aria-label="Search inventory"
          />
        </div>
        <div className="purchase-filter-pills" role="group" aria-label="Filter inventory by stock status">
          {[
            { value: "all", label: `All (${stats.totalProducts})` },
            { value: "available", label: `Available (${stats.inStock})` },
            { value: "low", label: `Low stock (${stats.lowStock})` },
            { value: "out", label: `Out (${stats.outOfStock})` },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              className={`purchase-filter-pill${statusFilter === option.value ? " active" : ""}`}
              onClick={() => setStatusFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable
        columns={columns}
        data={filteredProducts}
        rowKey="_id"
        loading={loading}
        emptyText={search || statusFilter !== "all" ? "No matching inventory products found." : "No inventory products found."}
      />
    </section>
  );
}

export default StockList;

