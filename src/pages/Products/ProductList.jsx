import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Package,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import DataTable from "../../components/Tables/DataTable";
import api from "../../services/api";
import useAuth from "../../context/useAuth";
import { formatCurrency } from "../../utils/formatCurrency";
import { normalizeRole } from "../../utils/roles";

const LOW_STOCK_THRESHOLD = 10;

function ProductList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search")?.trim() || "";
  const isStaff = normalizeRole(user?.role) === "staff";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    let active = true;

    api.get("/products", { params: urlSearch ? { search: urlSearch } : {} })
      .then((response) => {
        if (active) setProducts(response.data.products || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || "Unable to load products.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [urlSearch]);

  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((item) => Number(item.stock || 0) > LOW_STOCK_THRESHOLD).length;
    const lowOrOut = products.filter((item) => Number(item.stock || 0) <= LOW_STOCK_THRESHOLD).length;
    const rxRequired = products.filter((item) => Boolean(item.prescriptionRequired)).length;
    return { total, inStock, lowOrOut, rxRequired };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const stock = Number(product.stock || 0);
      if (statusFilter === "available") return stock > LOW_STOCK_THRESHOLD;
      if (statusFilter === "low") return stock > 0 && stock <= LOW_STOCK_THRESHOLD;
      if (statusFilter === "out") return stock <= 0;
      return true;
    });
  }, [products, statusFilter]);

  const columns = [
    {
      key: "name",
      title: "Product",
      render: (_, product) => (
        <div>
          <Link to={`/products/${product._id}`} className="purchase-ref-link">
            {product.name}
          </Link>
          {product.prescriptionRequired && (
            <span className="purchase-pill purchase-pill--info ms-2" style={{ fontSize: 10, minHeight: 20 }}>
              Rx
            </span>
          )}
        </div>
      ),
    },
    { key: "sku", title: "SKU", render: (value) => value || "—" },
    { key: "barcode", title: "Barcode", render: (value) => value || "—" },
    {
      key: "category",
      title: "Category",
      render: (value) => (
        <span className="purchase-pill purchase-pill--info">
          {value?.name || "Uncategorized"}
        </span>
      ),
    },
    {
      key: "price",
      title: "Price",
      align: "right",
      render: (value) => <strong>{formatCurrency(value)}</strong>,
    },
    {
      key: "stock",
      title: "Stock",
      align: "right",
      render: (value) => {
        const qty = Number(value || 0);
        const tone = qty <= 0
          ? "purchase-pill--danger"
          : qty <= LOW_STOCK_THRESHOLD
            ? "purchase-pill--warning"
            : "purchase-pill--success";
        return <span className={`purchase-pill ${tone}`}>{qty.toLocaleString()}</span>;
      },
    },
    {
      key: "actions",
      title: "Actions",
      align: "right",
      render: (_, product) => (
        <div className="d-inline-flex align-items-center gap-2">
          <Link
            to={`/products/${product._id}`}
            className="btn btn-sm btn-outline-secondary"
            aria-label={`View ${product.name}`}
            title="View details"
          >
            <Eye size={15} aria-hidden="true" />
          </Link>
          {!isStaff && (
            <Link
              to={`/products/${product._id}/edit`}
              className="btn btn-sm btn-outline-primary"
              aria-label={`Edit ${product.name}`}
              title="Edit product"
            >
              <Pencil size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      ),
    },
  ];

  const handleSearch = (event) => {
    event.preventDefault();
    const search = event.currentTarget.elements.search.value.trim();
    setLoading(true);
    setError("");
    navigate(search ? `/products?search=${encodeURIComponent(search)}` : "/products");
  };

  return (
    <section className="purchase-page">
      <div className="purchase-header">
        <div className="purchase-title">
          <span className="purchase-title-icon" aria-hidden="true">
            <Package size={20} />
          </span>
          <div>
            <span className="purchase-eyebrow">Catalog</span>
            <h1>Products</h1>
            <p className="purchase-subtitle">Manage your pharmacy product catalog.</p>
          </div>
        </div>
        {!isStaff && (
          <Link to="/products/new" className="purchase-btn-primary">
            <Plus size={17} aria-hidden="true" />
            Add product
          </Link>
        )}
      </div>

      <div className="purchase-stats-grid">
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--teal" aria-hidden="true">
            <Package size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Total Products</span>
            <strong className="purchase-stat-value">{stats.total.toLocaleString()}</strong>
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
            <strong className="purchase-stat-value">{stats.lowOrOut.toLocaleString()}</strong>
          </div>
        </article>
        <article className="purchase-stat-card">
          <span className="purchase-stat-icon purchase-stat-icon--blue" aria-hidden="true">
            <ShieldCheck size={19} />
          </span>
          <div>
            <span className="purchase-stat-label">Rx Required</span>
            <strong className="purchase-stat-value">{stats.rxRequired.toLocaleString()}</strong>
          </div>
        </article>
      </div>

      <div className="purchase-toolbar">
        <form className="d-flex align-items-center gap-2 flex-grow-1" style={{ minWidth: 0, maxWidth: 460 }} onSubmit={handleSearch}>
          <div className="purchase-search flex-grow-1" style={{ maxWidth: "none" }}>
            <Search size={16} aria-hidden="true" />
            <input
              key={urlSearch}
              name="search"
              type="search"
              aria-label="Search products"
              placeholder="Search by name, SKU, or barcode..."
              defaultValue={urlSearch}
            />
          </div>
          <button className="purchase-btn-outline flex-shrink-0" type="submit">
            Search
          </button>
        </form>
        <div className="purchase-filter-pills" role="group" aria-label="Filter products by stock status">
          {[
            { value: "all", label: "All" },
            { value: "available", label: "Available" },
            { value: "low", label: "Low stock" },
            { value: "out", label: "Out" },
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
        emptyText={urlSearch || statusFilter !== "all" ? "No matching products found." : "No products found."}
      />
    </section>
  );
}

export default ProductList;
